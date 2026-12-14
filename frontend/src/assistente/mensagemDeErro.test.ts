import { ErroApi } from "../api/cliente";
import { mensagemDeErro } from "./mensagemDeErro";

// A mensagem genérica é a que sai para um erro qualquer (assim não precisamos exportar a constante).
const GENERICA = mensagemDeErro(new Error("qualquer coisa"));

const FALHAS_CONHECIDAS: [number, string][] = [
  [404, "DOCUMENTO_NAO_INDEXADO"],
  [429, "LIMITE_DO_PROVEDOR"],
  [502, "FALHA_PROVEDOR"],
  [504, "TEMPO_ESGOTADO_PROVEDOR"],
  [401, "NAO_AUTENTICADO"],
  [0, "SEM_CONEXAO"],
];

describe("mensagem de erro do assistente", () => {
  it.each(FALHAS_CONHECIDAS)("cada falha conhecida tem a sua mensagem (%i %s)", (status, codigo) => {
    const mensagem = mensagemDeErro(new ErroApi(status, codigo, "mensagem do backend"));

    expect(mensagem).not.toBe("");
    expect(mensagem).not.toBe(GENERICA);
  });

  it("404 e 429 têm mensagens diferentes", () => {
    const de404 = mensagemDeErro(new ErroApi(404, "DOCUMENTO_NAO_INDEXADO", "x"));
    const de429 = mensagemDeErro(new ErroApi(429, "LIMITE_DO_PROVEDOR", "x"));

    expect(de404).not.toBe(de429);
  });

  it("erro desconhecido devolve a mensagem genérica", () => {
    expect(GENERICA).not.toBe("");
    expect(mensagemDeErro(new Error("falhou"))).toBe(GENERICA);
    expect(mensagemDeErro(new ErroApi(500, "ERRO_INTERNO", "falhou"))).toBe(GENERICA);
  });

  it.each(FALHAS_CONHECIDAS)("não mostra códigos técnicos ao usuário (%i %s)", (status, codigo) => {
    const mensagemDoBackend = "Detalhe técnico vindo do backend";
    const mensagem = mensagemDeErro(new ErroApi(status, codigo, mensagemDoBackend));

    expect(mensagem).not.toContain(codigo);
    expect(mensagem).not.toContain(mensagemDoBackend);
  });
});