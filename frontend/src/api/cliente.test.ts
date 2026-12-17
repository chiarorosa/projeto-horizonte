import { useSessao, type Usuario } from "../sessao/sessao";
import { requisitar } from "./cliente";

const USUARIO: Usuario = { id: "1", nome: "Lucas Silva", email: "lucas@exemplo.com", perfil: "COLABORADOR" };

// fetch falso: devolve {} com 200 e guarda os argumentos de cada chamada.
const fetchFalso = vi.fn();

beforeEach(() => {
  fetchFalso.mockReset();
  fetchFalso.mockResolvedValue(new Response(JSON.stringify({})));
  vi.stubGlobal("fetch", fetchFalso);
  useSessao.setState({ token: null, usuario: null });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// Cabeçalhos da primeira chamada ao fetch: fetchFalso.mock.calls[0][1].headers
function cabecalhosEnviados() {
  return fetchFalso.mock.calls[0][1].headers as Record<string, string>;
}

describe("cliente da API", () => {
  it("não envia Authorization sem token", async () => {
    await requisitar("/health");

    expect(cabecalhosEnviados().Authorization).toBeUndefined();
  });

  // Dica: useSessao.getState().entrar("abc", USUARIO), chame requisitar() e
  // confira que o cabeçalho Authorization é "Bearer abc".
  it("envia Authorization: Bearer <token> quando há sessão", async () => {
    useSessao.getState().entrar("abc", USUARIO);

    await requisitar("/health");

    expect(cabecalhosEnviados().Authorization).toBe("Bearer abc");
  });

  // Dica: passe { headers: { Authorization: "Bearer outro" } } como segundo argumento
  // de requisitar() e confira que ele vence o token da sessão.
  it("deixa o cabeçalho passado na chamada vencer o da sessão", async () => {
    useSessao.getState().entrar("abc", USUARIO);

    await requisitar("/health", { headers: { Authorization: "Bearer outro" } });

    expect(cabecalhosEnviados().Authorization).toBe("Bearer outro");
  });
  it("encerra a sessão quando a API responde 401 com token", async () => {
    useSessao.getState().entrar("abc", USUARIO);
    fetchFalso.mockResolvedValue(new Response(JSON.stringify({ erro: { codigo: "NAO_AUTENTICADO", mensagem: "x" } }), { status: 401 }));

    await expect(requisitar("/assistente/consultas")).rejects.toMatchObject({ status: 401 });

    expect(useSessao.getState().token).toBeNull();
    expect(useSessao.getState().usuario).toBeNull();
    expect(useSessao.getState().sessaoExpirada).toBe(true);
  });

  it("não mexe na sessão em outros erros", async () => {
    useSessao.getState().entrar("abc", USUARIO);
    fetchFalso.mockResolvedValue(new Response(JSON.stringify({ erro: { codigo: "FALHA_PROVEDOR", mensagem: "x" } }), { status: 502 }));

    await expect(requisitar("/assistente/consultas")).rejects.toMatchObject({ status: 502 });

    expect(useSessao.getState().token).toBe("abc");
    expect(useSessao.getState().sessaoExpirada).toBe(false);
  });
});