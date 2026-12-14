import { consultar, type RespostaConsulta } from "./assistente";
import { ErroApi } from "./cliente";

// fetch falso que devolve `corpo` com o `status` dado (JSON, como o backend).
function fetchFalso(status: number, corpo: unknown) {
  const fetch = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } }),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

const RESPOSTA_DO_BACKEND: RespostaConsulta = {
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
  uso: { modelo: "modelo-teste", tokens_entrada: 812, tokens_saida: 64, latencia_ms: 1430, custo_usd: 0.0004 },
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("consulta ao assistente", () => {
  it("no modo simulado, devolve a resposta fixa com a fonte", async () => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");
    vi.useFakeTimers();
    const fetch = fetchFalso(200, {}); // não deve ser chamado

    const promessa = consultar("Qual é o prazo para trocar a senha?");
    await vi.runAllTimersAsync();
    const resultado = await promessa;

    expect(resultado.resposta).toContain("[1]");
    expect(resultado.fontes.length).toBeGreaterThan(0);
    expect(resultado.fontes[0].titulo).toBe("Política de Senhas");
    expect(resultado.fontes[0].trecho).not.toBe("");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("no modo real, envia POST /api/assistente/consultas com a pergunta", async () => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "false");
    const fetch = fetchFalso(200, RESPOSTA_DO_BACKEND);

    await consultar("Qual é o prazo para trocar a senha?");

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, opcoes] = fetch.mock.calls[0];
    expect(url).toBe("/api/assistente/consultas");
    expect(opcoes.method).toBe("POST");
    expect(JSON.parse(opcoes.body)).toEqual({ pergunta: "Qual é o prazo para trocar a senha?" });
  });

  it("no modo real, devolve a resposta e as fontes do backend", async () => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "false");
    fetchFalso(200, RESPOSTA_DO_BACKEND);

    await expect(consultar("Qual é o prazo para trocar a senha?")).resolves.toEqual(RESPOSTA_DO_BACKEND);
  });

  it.each([
    [404, "DOCUMENTO_NAO_INDEXADO", "Nenhum dos documentos autorizados está indexado."],
    [429, "LIMITE_DO_PROVEDOR", "Limite do provedor atingido."],
  ])("no modo real, erro %i %s rejeita com ErroApi (status e código)", async (status, codigo, mensagem) => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "false");
    fetchFalso(status, { erro: { codigo, mensagem } });

    const erro = await consultar("Qual é o prazo para trocar a senha?").catch((e) => e);

    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ status, codigo, message: mensagem });
  });
});
