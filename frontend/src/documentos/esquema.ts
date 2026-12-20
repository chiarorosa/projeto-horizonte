import { z } from "zod";
import { ORIGENS } from "./rotulos";

// Regras do formulário de cadastro (Issue #49, a confirmar com a #30):
// título obrigatório com até 200 caracteres; descrição obrigatória com até 1000;
// origem obrigatória e dentro de ORIGENS. Mensagens em português, no estilo da tela de acesso
// (ex.: "Informe o título.", "Título longo demais.").
export const esquemaDocumento = z.object({
  titulo: z.string().trim().min(1, "Informe o título.").max(200, "Título longo demais."),
  descricao: z.string().trim().min(1, "Informe a descrição.").max(1000, "Descrição longa demais."),
  // Vale para qualquer valor fora de ORIGENS, inclusive vazio ou undefined (select sem escolha).
  origem: z.enum(ORIGENS, { error: "Escolha a origem." }),
});

// Dados do formulário: tem o mesmo formato de NovoDocumento (src/api/documentos.ts).
export type DadosDocumento = z.infer<typeof esquemaDocumento>;