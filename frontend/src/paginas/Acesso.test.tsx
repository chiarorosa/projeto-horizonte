import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { useSessao } from "../sessao/sessao";
import { Acesso } from "./Acesso";

beforeEach(() => {
  localStorage.clear();
  useSessao.setState({ token: null, usuario: null, sessaoExpirada: false });
});

describe("tela de acesso", () => {
  it("abre e fecha o aviso de privacidade sem gravar nada no navegador", async () => {
    render(
      <MemoryRouter>
        <Acesso />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Privacidade e uso de dados" }));
    expect(screen.getByRole("dialog", { name: "Privacidade na sua integração" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Entendi, continuar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(localStorage.length).toBe(0);
  });

  it("avisa que a sessão expirou só depois de um 401", () => {
    const { unmount } = render(
      <MemoryRouter>
        <Acesso />
      </MemoryRouter>,
    );
    expect(screen.queryByText(/Sua sessão expirou/)).not.toBeInTheDocument();
    unmount();

    useSessao.getState().expirar();
    render(
      <MemoryRouter>
        <Acesso />
      </MemoryRouter>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Sua sessão expirou. Entre novamente para continuar.");
  });
});
