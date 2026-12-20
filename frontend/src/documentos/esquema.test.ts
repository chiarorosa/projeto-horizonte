import { esquemaDocumento } from "./esquema";

const VALIDO = { titulo: "Código de Conduta", descricao: "Regras de convivência.", origem: "AUTORIZADO" };

// Mensagens de erro de uma validação (lista vazia quando passa).
function mensagens(dados: unknown): string[] {
  const resultado = esquemaDocumento.safeParse(dados);
  return resultado.success ? [] : resultado.error.issues.map((issue) => issue.message);
}

describe("esquema do documento", () => {
  it("aceita título, descrição e origem válidos", () => {
    const resultado = esquemaDocumento.safeParse(VALIDO);

    expect(resultado.success).toBe(true);
    expect(resultado.data).toEqual(VALIDO);
  });

  it("tira os espaços do começo e do fim do título e da descrição", () => {
    const resultado = esquemaDocumento.safeParse({
      ...VALIDO,
      titulo: "  Código de Conduta  ",
      descricao: "\tRegras de convivência.\n",
    });

    expect(resultado.data?.titulo).toBe("Código de Conduta");
    expect(resultado.data?.descricao).toBe("Regras de convivência.");
  });

  it("rejeita título vazio (ou só com espaços) com a mensagem 'Informe o título.'", () => {
    expect(mensagens({ ...VALIDO, titulo: "" })).toEqual(["Informe o título."]);
    expect(mensagens({ ...VALIDO, titulo: "   " })).toEqual(["Informe o título."]);
  });

  it("aceita título com 200 caracteres e rejeita com 201", () => {
    expect(mensagens({ ...VALIDO, titulo: "a".repeat(200) })).toEqual([]);
    expect(mensagens({ ...VALIDO, titulo: "a".repeat(201) })).toEqual(["Título longo demais."]);
  });

  it("rejeita descrição vazia e descrição com mais de 1000 caracteres", () => {
    expect(mensagens({ ...VALIDO, descricao: "" })).toEqual(["Informe a descrição."]);
    expect(mensagens({ ...VALIDO, descricao: "a".repeat(1000) })).toEqual([]);
    expect(mensagens({ ...VALIDO, descricao: "a".repeat(1001) })).toEqual(["Descrição longa demais."]);
  });

  it("rejeita origem fora de AUTORIZADO, SINTETICO e ANONIMIZADO", () => {
    expect(mensagens({ ...VALIDO, origem: "PUBLICO" })).toEqual(["Escolha a origem."]);
    expect(mensagens({ ...VALIDO, origem: "" })).toEqual(["Escolha a origem."]);
    expect(mensagens({ ...VALIDO, origem: undefined })).toEqual(["Escolha a origem."]);
  });
});