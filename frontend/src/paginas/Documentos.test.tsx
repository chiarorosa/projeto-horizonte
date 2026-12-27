import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { reiniciarDocumentosSimulados } from "../api/documentos";
import { Documentos } from "./Documentos";

beforeEach(() => {
  reiniciarDocumentosSimulados();
  vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

// Modo real com um fetch falso. Cada chamada ganha uma Response nova, porque o corpo
// de uma Response só pode ser lido uma vez.
function apiResponde(corpo: unknown, status = 200) {
  vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "false");
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify(corpo), { status }))),
  );
}

// Cartão (<li>) do documento com o título dado.
async function cartaoDo(titulo: string) {
  const cabecalho = await screen.findByRole("heading", { name: titulo });
  return within(cabecalho.closest("li")!);
}

describe("página de documentos", () => {
  it("mostra 'Carregando documentos...' e depois o doc-politica-senhas (título, origem e status)", async () => {
    render(<Documentos />);

    expect(screen.getByRole("status")).toHaveTextContent("Carregando documentos...");

    const cartao = await cartaoDo("Política de Senhas");
    expect(cartao.getByText("Origem: Sintético")).toBeInTheDocument();
    expect(cartao.getByText("Status: Indexado")).toBeInTheDocument();
    expect(screen.queryByText("Carregando documentos...")).not.toBeInTheDocument();
  });

  it("depois de cadastrar, o documento novo aparece na lista com 'Status: Pendente'", async () => {
    render(<Documentos />);
    await cartaoDo("Política de Senhas");

    await userEvent.type(screen.getByLabelText("Título"), "Código de Conduta");
    await userEvent.type(screen.getByLabelText("Descrição"), "Regras de convivência.");
    await userEvent.selectOptions(screen.getByLabelText("Origem"), "AUTORIZADO");
    await userEvent.click(screen.getByRole("button", { name: "Cadastrar documento" }));

    const cartao = await cartaoDo("Código de Conduta");
    expect(cartao.getByText("Origem: Autorizado")).toBeInTheDocument();
    expect(cartao.getByText("Status: Pendente")).toBeInTheDocument();
    // O novo entra depois do que já estava.
    const titulos = screen.getAllByRole("listitem").map((item) => within(item).getByRole("heading").textContent);
    expect(titulos).toEqual(["Política de Senhas", "Código de Conduta"]);
  });

  it("lista vazia mostra 'Nenhum documento cadastrado ainda.'", async () => {
    apiResponde([]);

    render(<Documentos />);

    expect(await screen.findByText("Nenhum documento cadastrado ainda.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("falha ao listar mostra a mensagem de erro em português", async () => {
    apiResponde({ erro: { codigo: "ERRO_INTERNO", mensagem: "Falha na conexão com o banco." } }, 500);

    render(<Documentos />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível carregar os documentos agora. Tente novamente em instantes.",
    );
    expect(screen.queryByText(/ERRO_INTERNO|banco/)).not.toBeInTheDocument();
    expect(screen.queryByText("Carregando documentos...")).not.toBeInTheDocument();
  });
});