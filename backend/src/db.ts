import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";
import { config } from "./config.js";

const adapter = new PrismaPg({ connectionString: config.DATABASE_URL });

// Uma única instância para o app inteiro: cada `new PrismaClient()` abre
// o seu próprio pool de conexões, e o banco compartilhado tem limite.
export const prisma = new PrismaClient({ adapter });