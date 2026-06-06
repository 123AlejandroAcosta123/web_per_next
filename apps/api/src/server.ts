import cors from "@fastify/cors";
import Fastify from "fastify";
import { env } from "./config/env";
import { bannerRoutes } from "./modules/banner/routes";
import { contactRoutes } from "./modules/contact/routes";

const app = Fastify({
  logger: true
});

await app.register(cors, {
  origin: env.WEB_ORIGIN
});

app.get("/health", async () => ({
  ok: true,
  service: "portafolio-api"
}));

await app.register(contactRoutes, {
  prefix: "/contact"
});

await app.register(bannerRoutes, {
  prefix: "/banner"
});

await app.listen({
  port: env.PORT,
  host: "0.0.0.0"
});
