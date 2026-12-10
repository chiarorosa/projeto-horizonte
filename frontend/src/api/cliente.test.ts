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
});