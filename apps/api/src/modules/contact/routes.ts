import type { FastifyInstance } from "fastify";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  message: z.string().min(10)
});

export async function contactRoutes(app: FastifyInstance) {
  app.post("/", async (request, reply) => {
    const payload = contactSchema.parse(request.body);

    return reply.code(202).send({
      ok: true,
      message: "Solicitud recibida.",
      data: {
        name: payload.name,
        email: payload.email
      }
    });
  });
}
