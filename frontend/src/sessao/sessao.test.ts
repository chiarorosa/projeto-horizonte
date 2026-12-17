import { useSessao, type Usuario } from "./sessao";

const USUARIO: Usuario = { id: "1", nome: "Lucas Silva", email: "lucas@exemplo.com", perfil: "COLABORADOR" };

// O store é global: volta ao estado vazio antes de cada teste para um não afetar o outro.
beforeEach(() => {
  useSessao.setState({ token: null, usuario: null });
});

describe("sessão", () => {
  it("começa sem token e sem usuário", () => {
    const { token, usuario } = useSessao.getState();

    expect(token).toBeNull();
    expect(usuario).toBeNull();
  });

  // Dica: chame useSessao.getState().entrar("abc", USUARIO) e leia o estado de novo.
  it("entrar() guarda o token e o usuário", () => {
    useSessao.getState().entrar("abc", USUARIO);

    const { token, usuario } = useSessao.getState();
    expect(token).toBe("abc");
    expect(usuario).toEqual(USUARIO);
  });

  // Dica: entre primeiro, depois chame sair() e confira que os dois voltaram a null.
  it("sair() zera o token e o usuário", () => {
    useSessao.getState().entrar("abc", USUARIO);

    useSessao.getState().sair();

    const { token, usuario } = useSessao.getState();
    expect(token).toBeNull();
    expect(usuario).toBeNull();
  });

  it("expirar() zera a sessão e marca o aviso; entrar() e sair() desmarcam", () => {
    useSessao.getState().entrar("abc", USUARIO);

    useSessao.getState().expirar();
    expect(useSessao.getState()).toMatchObject({ token: null, usuario: null, sessaoExpirada: true });

    useSessao.getState().entrar("abc", USUARIO);
    expect(useSessao.getState().sessaoExpirada).toBe(false);

    useSessao.getState().expirar();
    useSessao.getState().sair();
    expect(useSessao.getState().sessaoExpirada).toBe(false);
  });
});
