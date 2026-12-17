import { requisitar, usarDadosSimulados } from "./cliente";

// Formato de POST /assistente/consultas (Issue #48; o contrato oficial vem com a #47 do backend,
// que repassa a resposta de POST /consultas da IA, ver ai/README.md).
export type Fonte = {
  documento_id: string;
  titulo: string;
  trecho: string;
  pagina: number | null;
  score: number;
};

export type RespostaConsulta = {
  resposta: string;
  fontes: Fonte[];
  uso: unknown; // Não aparece na tela (serve à pesquisa); por isso não detalhamos o tipo.
};

const RESPOSTA_SIMULADA: RespostaConsulta = {
  resposta: "A senha deve ser trocada a cada 90 dias [1].",
  fontes: [
    {
      documento_id: "doc-politica-senhas",
      titulo: "Política de Senhas",
      trecho: "As senhas devem ser alteradas a cada 90 dias.",
      pagina: 2,
      score: 0.87,
    },
  ],
  uso: null,
};

const ESPERA_SIMULADA_MS = 800;

export async function consultar(pergunta: string): Promise<RespostaConsulta> {
  if (usarDadosSimulados()) {
    await new Promise((resolver) => setTimeout(resolver, ESPERA_SIMULADA_MS));
    return RESPOSTA_SIMULADA;
  }

  return requisitar<RespostaConsulta>("/assistente/consultas", {
    method: "POST",
    body: JSON.stringify({ pergunta }),
  });
}
