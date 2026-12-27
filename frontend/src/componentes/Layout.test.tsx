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

// Responsividade (a gaveta só aparece abaixo de `lg`) se confere no navegador; aqui só o comportamento.
describe("menu recolhível", () => {
  const botaoAbrir = () => screen.getByRole("button", { name: "Abrir menu" });

  beforeEach(() => {
    localStorage.setItem(CHAVE, "1"); // sem o modal de privacidade no caminho
  });

  it("começa fechado e abre pelo botão, levando o foco para o ✕", async () => {
    abrirPagina();
    expect(botaoAbrir()).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(botaoAbrir());

    expect(botaoAbrir()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Fechar menu" })).toHaveFocus();
  });

  it("fecha com o ✕ e devolve o foco ao botão que abriu", async () => {
    abrirPagina();
    await userEvent.click(botaoAbrir());

    await userEvent.click(screen.getByRole("button", { name: "Fechar menu" }));

    expect(botaoAbrir()).toHaveAttribute("aria-expanded", "false");
    expect(botaoAbrir()).toHaveFocus();
  });

  it("fecha com Esc", async () => {
    abrirPagina();
    await userEvent.click(botaoAbrir());

    await userEvent.keyboard("{Escape}");

    expect(botaoAbrir()).toHaveAttribute("aria-expanded", "false");
  });

  it("fecha ao escolher um item do menu e vai para a página", async () => {
    abrirPagina();
    await userEvent.click(botaoAbrir());

    await userEvent.click(screen.getByRole("link", { name: "Assistente IA" }));

    expect(botaoAbrir()).toHaveAttribute("aria-expanded", "false");
    expect(await screen.findByRole("heading", { level: 1, name: "O que você quer entender hoje?" })).toBeInTheDocument();
  });

  it("abre o aviso de privacidade e fecha a gaveta", async () => {
    abrirPagina();
    await userEvent.click(botaoAbrir());

    await userEvent.click(screen.getByRole("button", { name: "Privacidade" }));

    expect(botaoAbrir()).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("dialog", { name: "Privacidade na sua integração" })).toBeInTheDocument();
  });
});

describe("menu por perfil", () => {
  function abrirComo(perfil: Usuario["perfil"]) {
    useSessao.setState({ token: "abc", usuario: { ...USUARIO, perfil } });
    localStorage.setItem(CHAVE, "1"); // sem o modal de privacidade no caminho
    abrirPagina();
  }

  it("COLABORADOR não vê o item Documentos", () => {
    abrirComo("COLABORADOR");

    expect(screen.queryByRole("link", { name: "Documentos" })).not.toBeInTheDocument();
  });

  it("GESTOR vê o item Documentos, e ele leva para /documentos", async () => {
    abrirComo("GESTOR");

    const link = screen.getByRole("link", { name: "Documentos" });
    expect(link).toHaveAttribute("href", "/documentos");

    await userEvent.click(link);

    expect(await screen.findByRole("heading", { level: 1, name: "Documentos" })).toBeInTheDocument();
  });

  it("ADMIN vê o item Documentos", () => {
    abrirComo("ADMIN");

    expect(screen.getByRole("link", { name: "Documentos" })).toBeInTheDocument();
  });

  it.each(["COLABORADOR", "GESTOR", "ADMIN"] as const)(
    "os demais itens (Visão geral, Minha trilha, Assistente IA...) aparecem para %s",
    (perfil) => {
      abrirComo(perfil);

      for (const rotulo of ["Visão geral", "Minha trilha", "Assistente IA", "Conquistas", "Central de ajuda"]) {
        expect(screen.getByRole("link", { name: rotulo })).toBeInTheDocument();
      }
    },
  );
});
