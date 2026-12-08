import { entrar } from "./auth";

const USUARIO = { id: "7", nome: "Ana Souza", email: "ana@exemplo.com", perfil: "colaborador" };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("login", () => {
  it("no modo simulado, qualquer e-mail e senha entram como colaborador", async () => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");

    const { token, usuario } = await entrar("ana@exemplo.com", "qualquer");

    expect(token).toEqual(expect.any(String));
    expect(token).not.toBe("");
    expect(usuario.perfil).toBe("colaborador");
    expect(usuario.email).toBe("ana@exemplo.com");
  });

  it("no modo real, envia POST /api/auth/login com e-mail e senha", async () => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "false");
    const fetchFalso = vi.fn().mockResolvedValue(new Response(JSON.stringify({ token: "abc", usuario: USUARIO })));
    vi.stubGlobal("fetch", fetchFalso);

    const resposta = await entrar("ana@exemplo.com", "segredo");

    const [url, opcoes] = fetchFalso.mock.calls[0];
    expect(url).toBe("/api/auth/login");
    expect(opcoes.method).toBe("POST");
    expect(JSON.parse(opcoes.body)).toEqual({ email: "ana@exemplo.com", senha: "segredo" });
    expect(resposta).toEqual({ token: "abc", usuario: USUARIO });
  });

  it("no modo real, senha errada rejeita com CREDENCIAIS_INVALIDAS", async () => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "false");
    const corpoErro = { erro: { codigo: "CREDENCIAIS_INVALIDAS", mensagem: "E-mail ou senha inválidos." } };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(corpoErro), { status: 401 })));

    await expect(entrar("ana@exemplo.com", "errada")).rejects.toMatchObject({
      status: 401,
      codigo: "CREDENCIAIS_INVALIDAS",
    });
  });
});