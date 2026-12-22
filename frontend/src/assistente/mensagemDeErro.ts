import { ErroApi } from "../api/cliente";

// Mensagem clara, em português, para cada falha da consulta ao assistente (Issue #48).
// Códigos do backend (#47) e da IA (ai/README.md): 404 DOCUMENTO_NAO_INDEXADO, 429 LIMITE_DO_PROVEDOR,
// 502 FALHA_PROVEDOR, 504 TEMPO_ESGOTADO_PROVEDOR, além de 401 NAO_AUTENTICADO e falha de rede (status 0, SEM_CONEXAO).
// Não mostre o `message` do backend nem detalhes técnicos ao usuário.

// Usada para qualquer falha que não está na tabela abaixo (inclusive um erro que não é ErroApi).
const MENSAGEM_GENERICA = "Não foi possível consultar o assistente agora. Tente novamente mais tarde.";

// A escolha é só pelo status: nenhum caso precisa do `codigo` para decidir.
// O 502 cobre FALHA_PROVEDOR e RESPOSTA_VAZIA_DO_LLM com o mesmo texto.
const MENSAGENS_POR_STATUS: Record<number, string> = {
  0: "Sem conexão com o servidor. Verifique sua internet e tente novamente.",
  401: "Sua sessão expirou. Entre novamente para continuar.",
  404: "Ainda não há documentos disponíveis para consulta.",
  429: "Muitas consultas neste momento. Aguarde alguns instantes e tente de novo.",
  502: "O assistente não conseguiu gerar uma resposta. Tente novamente.",
  504: "O assistente demorou demais para responder. Tente novamente.",
};

export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ErroApi) {
    return MENSAGENS_POR_STATUS[erro.status] ?? MENSAGEM_GENERICA;
  }
  return MENSAGEM_GENERICA;
}