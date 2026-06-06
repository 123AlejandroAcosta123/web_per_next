import type { FastifyInstance } from "fastify";

export async function bannerRoutes(app: FastifyInstance) {
  app.get("/animation", async () => ({
    ok: true,
    data: {
      engine: "gsap",
      easing: "power3.out",
      introDuration: 1,
      floatingDuration: 4,
      floatingDistance: 12,
      accentColor: "#7a1730"
    }
  }));
}
