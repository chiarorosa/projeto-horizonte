import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { Rotas } from "./App";
import { useSessao } from "./sessao/sessao";

const usuario = { id: "u1", nome: "Lucas Silva", email: "lucas@empresa.com", perfil: "ADMIN" } as const;

afterEach(() => {
  useSessao.getState().sair();
  localStorage.clear();
  vi.unstubAllEnvs();
});

// Teste de fumaça: a aplicação abre com o menu do Figma, usa os dados simulados e navega.
it("abre a visão geral e navega pelo menu", async () => {
  vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");
  useSessao.getState().entrar("abc", usuario);
  localStorage.setItem(`privacidade-vista:${usuario.id}`, "1");
  render(
    <MemoryRouter>
      <Rotas />
    </MemoryRouter>,
  );

  expect(await screen.findByText("API no ar (dados simulados)")).toBeInTheDocument();

  await userEvent.click(screen.getByRole("link", { name: "Assistente IA" }));

  expect(screen.getByRole("heading", { level: 1, name: "O que você quer entender hoje?" })).toBeInTheDocument();
});
