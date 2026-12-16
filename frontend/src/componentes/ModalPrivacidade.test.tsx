import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ModalPrivacidade } from "./ModalPrivacidade";

describe("modal de privacidade", () => {
  it("não aparece quando está fechado", () => {
    render(<ModalPrivacidade aberto={false} aoFechar={() => {}} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("abre como diálogo com título e foco no botão principal", () => {
    render(<ModalPrivacidade aberto aoFechar={() => {}} />);

    expect(screen.getByRole("dialog", { name: "Privacidade na sua integração" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entendi, continuar" })).toHaveFocus();
  });

  it("fecha com Esc, com o ✕ e com o botão principal", async () => {
    const aoFechar = vi.fn();
    render(<ModalPrivacidade aberto aoFechar={aoFechar} />);

    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Fechar aviso" }));
    await userEvent.click(screen.getByRole("button", { name: "Entendi, continuar" }));

    expect(aoFechar).toHaveBeenCalledTimes(3);
  });

  it("mantém o Tab dentro do modal", async () => {
    render(<ModalPrivacidade aberto aoFechar={() => {}} />);

    // O foco começa no último botão ("Entendi, continuar"): o Tab volta ao primeiro (✕).
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Fechar aviso" })).toHaveFocus();

    // O Shift+Tab no primeiro vai para o último.
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Entendi, continuar" })).toHaveFocus();
  });
});
