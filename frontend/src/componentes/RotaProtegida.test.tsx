import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { Rotas } from "../App";
import { useSessao, type Usuario } from "../sessao/sessao";

const USUARIO: Usuario = { id: "7", nome: "Ana Souza", email: "ana@exemplo.com", perfil: "COLABORADOR" };

function abrirEm(caminho: string) {
  render(
    <MemoryRouter initialEntries={[caminho]}>
      <Rotas />
    </MemoryRouter>,
  );
}

// Entra como o usuário de teste e marca o aviso de privacidade como visto (senão o modal abre).
function entrarComoUsuario() {
  useSessao.setState({ token: "abc", usuario: USUARIO });
  localStorage.setItem("privacidade-vista:7", "1");
}

beforeEach(() => {
  vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");
  localStorage.clear();
  useSessao.setState({ token: null, usuario: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
  useSessao.setState({ token: null, usuario: null });
});

describe("rotas protegidas", () => {
  it("sem sessão, abrir /assistente leva à tela de acesso", async () => {
    abrirEm("/assistente");

    expect(await screen.findByRole("heading", { level: 1, name: "Acesse sua jornada." })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1, name: "O que você quer entender hoje?" })).not.toBeInTheDocument();
  });

  it("com sessão, abrir /assistente mostra a página", async () => {
    entrarComoUsuario();
    abrirEm("/assistente");

    expect(await screen.findByRole("heading", { level: 1, name: "O que você quer entender hoje?" })).toBeInTheDocument();
  });

  it("com sessão, abrir /acesso leva à página inicial", async () => {
    entrarComoUsuario();
    abrirEm("/acesso");

    expect(await screen.findByText("API no ar (dados simulados)")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1, name: "Acesse sua jornada." })).not.toBeInTheDocument();
  });

  it("Sair volta para a tela de acesso e limpa a sessão", async () => {
    entrarComoUsuario();
    abrirEm("/");

    await userEvent.click(await screen.findByRole("button", { name: "Sair" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Acesse sua jornada." })).toBeInTheDocument();
    expect(useSessao.getState().token).toBeNull();
  });

  it("o menu mostra o nome, o perfil e as iniciais do usuário da sessão", async () => {
    entrarComoUsuario();
    abrirEm("/");

    expect(await screen.findByText("Ana Souza")).toBeInTheDocument();
    expect(screen.getByText("Colaborador")).toBeInTheDocument();
    // As iniciais aparecem no menu lateral e na barra superior.
    expect(screen.getAllByText("AS")).toHaveLength(2);
  });
});