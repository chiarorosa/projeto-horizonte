import type { Origem, StatusDocumento } from "../api/documentos";

// Textos em português dos valores do backend, só para exibir. O `Record` faz o TypeScript
// avisar se um valor novo aparecer na API e faltar o rótulo aqui.
export const ROTULO_ORIGEM: Record<Origem, string> = {
  AUTORIZADO: "Autorizado",
  SINTETICO: "Sintético",
  ANONIMIZADO: "Anonimizado",
};

export const ROTULO_STATUS: Record<StatusDocumento, string> = {
  PENDENTE: "Pendente",
  INDEXADO: "Indexado",
  ERRO: "Erro",
};

// Ordem das opções do seletor de origem no formulário.
export const ORIGENS = ["AUTORIZADO", "SINTETICO", "ANONIMIZADO"] as const satisfies readonly Origem[];
