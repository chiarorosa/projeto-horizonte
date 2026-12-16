import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { Rotas } from "../App";
import { useSessao, type Usuario } from "../sessao/sessao";

const USUARIO: Usuario = { id: "7", nome: "Ana Souza", email: "ana@exemplo.com", perfil: "COLABORADOR" };
const CHAVE = "privacidade-vista:7";

function abrirPagina() {
  render(
    <MemoryRouter>
      <Rotas />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");
  localStorage.clear();
  useSessao.setState({ token: "abc", usuario: USUARIO });
});

afterEach(() => {
  vi.unstubAllEnvs();
  useSessao.setState({ token: null, usuario: null });
});

describe("aviso de privacidade no Layout", () => {
  it("abre no primeiro acesso e grava o visto, só com o id do usuário, ao fechar", async () => {
    abrirPagina();

    expect(screen.getByRole("dialog", { name: "Privacidade na sua integração" })).toBeInTheDocument();
    expect(localStorage.getItem(CHAVE)).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Entendi, continuar" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(localStorage.getItem(CHAVE)).toBe("1");
    // A chave não carrega nome nem e-mail.
    expect(Object.keys(localStorage)).toEqual([CHAVE]);
  });

  it("não abre sozinho se o usuário já viu", () => {
    localStorage.setItem(CHAVE, "1");

    abrirPagina();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("não abre sem sessão", () => {
    useSessao.setState({ token: null, usuario: null });

    abrirPagina();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("abre de novo pelo botão Privacidade do menu", async () => {
    localStorage.setItem(CHAVE, "1");
    abrirPagina();

    await userEvent.click(screen.getByRole("button", { name: "Privacidade" }));

    expect(screen.getByRole("dialog", { name: "Privacidade na sua integração" })).toBeInTheDocument();
  });
});
