import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { Acesso } from "./Acesso";

beforeEach(() => {
  localStorage.clear();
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
});
