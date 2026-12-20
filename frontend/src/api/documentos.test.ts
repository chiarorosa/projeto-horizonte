import { cadastrar, listar, reiniciarDocumentosSimulados } from "./documentos";

beforeEach(() => {
  reiniciarDocumentosSimulados();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const NOVO = { titulo: "Código de Conduta", descricao: "Regras de convivência.", origem: "AUTORIZADO" } as const;

describe("documentos (modo simulado)", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");
  });

  it("a lista começa só com o doc-politica-senhas", async () => {
    const lista = await listar();

    expect(lista).toHaveLength(1);
    expect(lista[0].id).toBe("doc-politica-senhas");
  });

  it("cadastrar() devolve o documento com status PENDENTE e o id novo", async () => {
    const criado = await cadastrar(NOVO);

    expect(criado).toMatchObject({ ...NOVO, status: "PENDENTE" });
    expect(criado.id).toEqual(expect.any(String));
    expect(criado.id).not.toBe("doc-politica-senhas");
  });

  it("o documento cadastrado aparece na lista, depois do doc-politica-senhas", async () => {
    const criado = await cadastrar(NOVO);

    const lista = await listar();

    expect(lista.map((documento) => documento.id)).toEqual(["doc-politica-senhas", criado.id]);
    expect(lista[1]).toEqual(criado);
  });

  it("listar() devolve uma cópia: alterar o resultado não altera a lista guardada", async () => {
    const primeira = await listar();
    primeira[0].titulo = "Alterado";
    primeira.push({ ...primeira[0], id: "intruso" });

    const segunda = await listar();

    expect(segunda).toHaveLength(1);
    expect(segunda[0].titulo).toBe("Política de Senhas");
  });
});

describe("documentos (modo real)", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "false");
  });

  it("listar() envia GET /api/documentos e devolve a lista da API", async () => {
    const daApi = [{ id: "42", ...NOVO, status: "INDEXADO" }];
    const fetchFalso = vi.fn().mockResolvedValue(new Response(JSON.stringify(daApi)));
    vi.stubGlobal("fetch", fetchFalso);

    const lista = await listar();

    const [url, opcoes] = fetchFalso.mock.calls[0];
    expect(url).toBe("/api/documentos");
    expect(opcoes.method ?? "GET").toBe("GET");
    expect(lista).toEqual(daApi);
  });

  it("cadastrar() envia POST /api/documentos com título, descrição e origem no corpo", async () => {
    const criadoNaApi = { id: "43", ...NOVO, status: "PENDENTE" };
    const fetchFalso = vi.fn().mockResolvedValue(new Response(JSON.stringify(criadoNaApi), { status: 201 }));
    vi.stubGlobal("fetch", fetchFalso);

    const criado = await cadastrar(NOVO);

    const [url, opcoes] = fetchFalso.mock.calls[0];
    expect(url).toBe("/api/documentos");
    expect(opcoes.method).toBe("POST");
    expect(JSON.parse(opcoes.body)).toEqual(NOVO);
    expect(criado).toEqual(criadoNaApi);
  });

  it("cadastrar() rejeita com status 403 e código SEM_PERMISSAO quando o perfil não pode", async () => {
    const corpoErro = { erro: { codigo: "SEM_PERMISSAO", mensagem: "Seu perfil não pode cadastrar documentos." } };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(corpoErro), { status: 403 })));

    await expect(cadastrar(NOVO)).rejects.toMatchObject({ status: 403, codigo: "SEM_PERMISSAO" });
  });
});