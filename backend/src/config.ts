import { z } from "zod";

// Variáveis de ambiente validadas na inicialização: se faltar ou estiver
// errada, o servidor não sobe e a mensagem diz qual variável corrigir.
const esquema = z.object({
  BACKEND_PORT: z.coerce.number().int().positive().default(8000),
  JWT_SECRET: z.string().min(32, "JWT_SECRET deve ter pelo menos 32 caracteres"),
  JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, "JWT_EXPIRES_IN deve ser como 30m, 8h ou 7d").default("8h"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL é obrigatória (conexão da branch dev-banco do Neon)"),
});

export const config = esquema.parse(process.env);
