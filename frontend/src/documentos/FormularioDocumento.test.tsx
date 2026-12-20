import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { reiniciarDocumentosSimulados } from "../api/documentos";
import { FormularioDocumento } from "./FormularioDocumento";

beforeEach(() => {
  reiniciarDocumentosSimulados();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function abrirFormulario() {
  const aoCadastrar = vi.fn();
  render(<FormularioDocumento aoCadastrar={aoCadastrar} />);
  return aoCadastrar;
}

async function preencherEEnviar() {
  await userEvent.type(screen.getByLabelText("Título"), "Código de Conduta");
  await userEvent.type(screen.getByLabelText("Descrição"), "Regras de convivência.");
  await userEvent.selectOptions(screen.getByLabelText("Origem"), "AUTORIZADO");
  await userEvent.click(screen.getByRole("button", { name: "Cadastrar documento" }));
}

// fetch falso que responde com o formato de erro comum do backend.
function apiRespondeErro(status: number, codigo: string, mensagem: string) {
  vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "false");
  const corpo = { erro: { codigo, mensagem } };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(corpo), { status })));
}

describe("formulário de documento", () => {
  it("envio válido chama aoCadastrar com o documento PENDENTE e limpa o formulário", async () => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");
    const aoCadastrar = abrirFormulario();

    await preencherEEnviar();

    expect(aoCadastrar).toHaveBeenCalledTimes(1);
    expect(aoCadastrar).toHaveBeenCalledWith(
      expect.objectContaining({
        titulo: "Código de Conduta",
        descricao: "Regras de convivência.",
        origem: "AUTORIZADO",
        status: "PENDENTE",
      }),
    );
    expect(screen.getByLabelText("Título")).toHaveValue("");
    expect(screen.getByLabelText("Descrição")).toHaveValue("");
    expect(screen.getByLabelText("Origem")).toHaveValue("");
  });

  it("envio inválido mostra os erros dos campos e não chama aoCadastrar", async () => {
    vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");
    const aoCadastrar = abrirFormulario();

    await userEvent.click(screen.getByRole("button", { name: "Cadastrar documento" }));

    expect(await screen.findByText("Informe o título.")).toBeInTheDocument();
    expect(screen.getByText("Informe a descrição.")).toBeInTheDocument();
    expect(screen.getByText("Escolha a origem.")).toBeInTheDocument();
    expect(aoCadastrar).not.toHaveBeenCalled();
  });

  it("403 mostra a mensagem de permissão, sem o código técnico", async () => {
    apiRespondeErro(403, "SEM_PERMISSAO", "Perfil COLABORADOR não pode criar documentos.");
    const aoCadastrar = abrirFormulario();

    await preencherEEnviar();

    expect(
      await screen.findByText("Seu perfil não tem permissão para cadastrar documentos."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/SEM_PERMISSAO/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Perfil COLABORADOR/)).not.toBeInTheDocument();
    expect(aoCadastrar).not.toHaveBeenCalled();
    // Na falha o formulário não é limpo: a pessoa pode corrigir e reenviar.
    expect(screen.getByLabelText("Título")).toHaveValue("Código de Conduta");
  });

  it("400 mostra 'Confira os campos e tente novamente.'", async () => {
    apiRespondeErro(400, "REQUISICAO_INVALIDA", "Campo titulo inválido.");
    const aoCadastrar = abrirFormulario();

    await preencherEEnviar();

    expect(await screen.findByText("Confira os campos e tente novamente.")).toBeInTheDocument();
    expect(screen.queryByText(/REQUISICAO_INVALIDA/)).not.toBeInTheDocument();
    expect(aoCadastrar).not.toHaveBeenCalled();
  });
});