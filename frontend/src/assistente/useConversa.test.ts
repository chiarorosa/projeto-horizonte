import { act, renderHook } from "@testing-library/react";
import { consultar, type RespostaConsulta } from "../api/assistente";
import { ErroApi } from "../api/cliente";
import { useConversa } from "./useConversa";

// Troca o consultar() real por um falso, para controlar quando e como a resposta chega.
vi.mock("../api/assistente", () => ({ consultar: vi.fn() }));
const consultarFalso = vi.mocked(consultar);

const RESPOSTA: RespostaConsulta = {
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

// Promessa que só resolve quando o teste mandar, para ver o estado "carregando".
function promessaControlada() {
  let resolver!: (resposta: RespostaConsulta) => void;
  const promessa = new Promise<RespostaConsulta>((r) => {
    resolver = r;
  });
  return { promessa, resolver };
}

// Com chaves: se a arrow devolvesse o mock, o Vitest o chamaria como limpeza depois do teste.
beforeEach(() => {
  consultarFalso.mockReset();
});

describe("conversa com o assistente", () => {
  it("começa vazia", () => {
    const { result } = renderHook(() => useConversa());

    expect(result.current.trocas).toEqual([]);
    expect(result.current.carregando).toBe(false);
  });

  it("guarda a resposta da pergunta", async () => {
    consultarFalso.mockResolvedValue(RESPOSTA);
    const { result } = renderHook(() => useConversa());

    await act(() => result.current.enviar("Qual é o prazo para trocar a senha?"));

    expect(result.current.trocas).toEqual([
      { id: expect.any(Number), pergunta: "Qual é o prazo para trocar a senha?", resposta: RESPOSTA },
    ]);
    expect(result.current.trocas[0].erro).toBeUndefined();
    expect(result.current.carregando).toBe(false);
  });

  it("mostra a pergunta e o carregamento enquanto a IA responde", async () => {
    const { promessa, resolver } = promessaControlada();
    consultarFalso.mockReturnValue(promessa);
    const { result } = renderHook(() => useConversa());

    let envio!: Promise<void>;
    act(() => {
      envio = result.current.enviar("Qual é o prazo para trocar a senha?");
    });

    expect(result.current.carregando).toBe(true);
    expect(result.current.trocas).toEqual([{ id: expect.any(Number), pergunta: "Qual é o prazo para trocar a senha?" }]);

    await act(async () => {
      resolver(RESPOSTA);
      await envio;
    });
    expect(result.current.carregando).toBe(false);
  });

  it("falha da IA vira mensagem de erro na troca, sem quebrar", async () => {
    consultarFalso.mockRejectedValue(new ErroApi(429, "LIMITE_DO_PROVEDOR", "Rate limit exceeded"));
    const { result } = renderHook(() => useConversa());

    await act(() => result.current.enviar("Qual é o prazo para trocar a senha?"));

    const [troca] = result.current.trocas;
    expect(troca.pergunta).toBe("Qual é o prazo para trocar a senha?");
    expect(troca.erro).toBeTruthy();
    expect(troca.erro).not.toContain("LIMITE_DO_PROVEDOR");
    expect(troca.erro).not.toContain("Rate limit exceeded");
    expect(troca.resposta).toBeUndefined();
    expect(result.current.carregando).toBe(false);
  });

  it("ignora pergunta vazia", async () => {
    const { result } = renderHook(() => useConversa());

    await act(() => result.current.enviar("   "));

    expect(consultarFalso).not.toHaveBeenCalled();
    expect(result.current.trocas).toEqual([]);
  });

  it("não envia duas perguntas ao mesmo tempo", async () => {
    const { promessa, resolver } = promessaControlada();
    consultarFalso.mockReturnValue(promessa);
    const { result } = renderHook(() => useConversa());

    let envio!: Promise<void>;
    act(() => {
      envio = result.current.enviar("Primeira pergunta");
    });
    await act(() => result.current.enviar("Segunda pergunta"));

    expect(consultarFalso).toHaveBeenCalledTimes(1);
    expect(result.current.trocas).toHaveLength(1);

    await act(async () => {
      resolver(RESPOSTA);
      await envio;
    });
  });

  it("envia a pergunta sem espaços nas pontas", async () => {
    consultarFalso.mockResolvedValue(RESPOSTA);
    const { result } = renderHook(() => useConversa());

    await act(() => result.current.enviar("   Qual é o prazo para trocar a senha?  "));

    expect(consultarFalso).toHaveBeenCalledWith("Qual é o prazo para trocar a senha?");
  });
});