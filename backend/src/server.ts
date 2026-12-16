import type { SignOptions } from "jsonwebtoken";
import { createApp } from "./app.js";
import { config } from "./config.js";
import { prisma } from "./db.js";

const usuarios = {
  buscarPorEmail: (email: string) => prisma.usuario.findUnique({ where: { email } }),
  buscarPorId: (id: string) => prisma.usuario.findUnique({ where: { id } }),
};

createApp({
  auth: {
    usuarios,
    jwtSecret: config.JWT_SECRET,
    // O formato já foi validado no config.ts; o cast só informa isso ao TypeScript.
    jwtExpiresIn: config.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  },
}).listen(config.BACKEND_PORT, () => {
  console.log(`Backend em http://localhost:${config.BACKEND_PORT}`);
});
