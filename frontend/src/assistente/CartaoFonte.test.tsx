import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Fonte } from "../api/assistente";
import { CartaoFonte } from "./CartaoFonte";

const FONTE: Fonte = {
  documento_id: "doc-politica-senhas",
  titulo: "Política de Senhas",
  trecho: "As senhas devem ser alteradas a cada 90 dias.",
  pagina: 2,
  score: 0.87,
};

describe("cartão da fonte", () => {
  it("mostra o título e a página, com o trecho escondido", () => {
    render(<CartaoFonte fonte={FONTE} />);

    expect(screen.getByText("Política de Senhas")).toBeInTheDocument();
    expect(screen.getByText("Página 2")).toBeInTheDocument();
    expect(screen.queryByText(FONTE.trecho)).not.toBeInTheDocument();
  });

  it("Ver fonte mostra e oculta o trecho", async () => {
    const usuario = userEvent.setup();
    render(<CartaoFonte fonte={FONTE} />);

    const botao = screen.getByRole("button", { name: "Ver fonte" });
    expect(botao).toHaveAttribute("aria-expanded", "false");

    await usuario.click(botao);
    expect(screen.getByText(FONTE.trecho)).toBeInTheDocument();
    expect(botao).toHaveAccessibleName("Ocultar fonte");
    expect(botao).toHaveAttribute("aria-expanded", "true");
    // O botão aponta para o parágrafo do trecho.
    expect(screen.getByText(FONTE.trecho)).toHaveAttribute("id", botao.getAttribute("aria-controls"));

    await usuario.click(botao);
    expect(screen.queryByText(FONTE.trecho)).not.toBeInTheDocument();
    expect(botao).toHaveAccessibleName("Ver fonte");
    expect(botao).toHaveAttribute("aria-expanded", "false");
  });

  it("sem página, não mostra a linha da página", () => {
    render(<CartaoFonte fonte={{ ...FONTE, pagina: null }} />);

    expect(screen.getByText("Política de Senhas")).toBeInTheDocument();
    expect(screen.queryByText(/Página/)).not.toBeInTheDocument();
  });

  it("mostra o número da fonte quando informado", () => {
    render(<CartaoFonte fonte={FONTE} numero={1} />);

    expect(screen.getByText("1. Política de Senhas")).toBeInTheDocument();
  });
});