import { NextResponse } from "next/server";
import { createClient } from "../../../../lib/supabase/server";

export const dynamic = "force-dynamic";

const adminRoles = new Set(["admin", "administracion", "administrador"]);
const maxAttempts = 5;
const windowMs = 15 * 60 * 1000;
const safeLoginMessage =
  "No pudimos iniciar sesion. Revisa tus credenciales o intenta mas tarde.";

type LoginRateLimitBucket = {
  blockedUntil: number;
  count: number;
  resetAt: number;
};

const globalRateLimit = globalThis as typeof globalThis & {
  adminLoginRateLimit?: Map<string, LoginRateLimitBucket>;
};

const loginRateLimitStore =
  globalRateLimit.adminLoginRateLimit ?? new Map<string, LoginRateLimitBucket>();

globalRateLimit.adminLoginRateLimit = loginRateLimitStore;

function normalizeRole(role: unknown) {
  return String(role ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function hasAdminRole(role: unknown) {
  return adminRoles.has(normalizeRole(role));
}

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

function normalizeEmail(value: unknown) {
  return String(value ?? "").trim().toLowerCase();
}

function getRateLimitKeys(ip: string, email: string) {
  return [`ip:${ip}`, `email:${email}`, `combo:${ip}:${email}`];
}

function readBucket(key: string, now: number) {
  const bucket = loginRateLimitStore.get(key);

  if (!bucket) {
    return null;
  }

  if (bucket.resetAt <= now && bucket.blockedUntil <= now) {
    loginRateLimitStore.delete(key);
    return null;
  }

  return bucket;
}

function getBlockedUntil(keys: string[], now: number) {
  return keys.reduce((blockedUntil, key) => {
    const bucket = readBucket(key, now);

    if (!bucket || bucket.blockedUntil <= now) {
      return blockedUntil;
    }

    return Math.max(blockedUntil, bucket.blockedUntil);
  }, 0);
}

function registerFailedAttempt(keys: string[], now: number) {
  keys.forEach((key) => {
    const existing = readBucket(key, now);
    const bucket: LoginRateLimitBucket = existing ?? {
      blockedUntil: 0,
      count: 0,
      resetAt: now + windowMs
    };

    bucket.count += 1;

    if (bucket.count >= maxAttempts) {
      bucket.blockedUntil = now + windowMs;
    }

    loginRateLimitStore.set(key, bucket);
  });
}

function clearAttempts(keys: string[]) {
  keys.forEach((key) => loginRateLimitStore.delete(key));
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
    password?: unknown;
  } | null;
  const email = normalizeEmail(body?.email);
  const password = String(body?.password ?? "");
  const now = Date.now();
  const ip = getClientIp(request);
  const rateLimitKeys = getRateLimitKeys(ip, email || "empty");
  const blockedUntil = getBlockedUntil(rateLimitKeys, now);

  if (blockedUntil > now) {
    return NextResponse.json(
      {
        error: safeLoginMessage,
        retryAfter: Math.ceil((blockedUntil - now) / 1000)
      },
      { status: 429 }
    );
  }

  if (!email || !password) {
    registerFailedAttempt(rateLimitKeys, now);

    return NextResponse.json({ error: safeLoginMessage }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error || !data.user) {
    registerFailedAttempt(rateLimitKeys, now);

    return NextResponse.json({ error: safeLoginMessage }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError || !hasAdminRole(profile?.role)) {
    await supabase.auth.signOut();
    registerFailedAttempt(rateLimitKeys, now);

    return NextResponse.json({ error: safeLoginMessage }, { status: 401 });
  }

  clearAttempts(rateLimitKeys);

  return NextResponse.json({ ok: true });
}
