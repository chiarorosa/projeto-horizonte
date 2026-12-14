import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { consultar, type RespostaConsulta } from "../api/assistente";
import { SUGESTOES } from "../assistente/Sugestoes";
import { Assistente } from "./Assistente";

// Troca o consultar() real por um falso: a tela não deve falar com a rede nos testes.
vi.mock("../api/assistente", () => ({ consultar: vi.fn() }));
const consultarFalso = vi.mocked(consultar);

const RESPOSTA: RespostaConsulta = {
  resposta: "A senha deve ser trocada a cada 90 dias [1].",
  fontes: [
    {
      documento_id: "doc-politica-senhas",
      titulo: "Política de Senhas",
      trecho: "As senhas devem ser alteradas a cada 90 dias.",
      pagina: 2,
      score: 0.87,
    },
  ],
  uso: null,
};

const campo = () => screen.getByLabelText("Sua pergunta");
const botaoEnviar = () => screen.getByRole("button", { name: "Enviar" });

beforeEach(() => {
  consultarFalso.mockReset();
});

// Responsividade (histórico escondido em janelas estreitas, colunas das sugestões) não dá para testar no jsdom:
// ela se confere no navegador, em 1440, 1250 e 1000 px de largura.
describe("tela inicial do assistente", () => {
  it("mostra o convite, o campo de pergunta e as três sugestões", () => {
    render(<Assistente />);

    expect(screen.getByRole("heading", { level: 1, name: "O que você quer entender hoje?" })).toBeInTheDocument();
    expect(campo()).toBeInTheDocument();
    // O nome do botão é a pergunta + o apoio; por isso a busca é por "começa com a pergunta".
    for (const { pergunta } of SUGESTOES) {
      expect(screen.getByRole("button", { name: new RegExp(pergunta.replace("?", "\\?")) })).toBeInTheDocument();
    }
  });

  it("Enviar só habilita com uma pergunta escrita", async () => {
    const usuario = userEvent.setup();
    render(<Assistente />);

    expect(botaoEnviar()).toBeDisabled();

    await usuario.type(campo(), "   ");
    expect(botaoEnviar()).toBeDisabled();

    await usuario.type(campo(), "Qual é o prazo?");
    expect(botaoEnviar()).toBeEnabled();
  });

  it("clicar numa sugestão só preenche o campo e leva o foco para ele", async () => {
    const usuario = userEvent.setup();
    render(<Assistente />);

    await usuario.click(screen.getByRole("button", { name: /Quem pode me ajudar\?/ }));

    expect(campo()).toHaveValue("Quem pode me ajudar?");
    expect(campo()).toHaveFocus();
    expect(consultarFalso).not.toHaveBeenCalled();
  });

  it("enviar chama o assistente e limpa o campo", async () => {
    consultarFalso.mockResolvedValue(RESPOSTA);
    const usuario = userEvent.setup();
    render(<Assistente />);

    await usuario.type(campo(), "Qual é o prazo para trocar a senha?");
    await usuario.click(botaoEnviar());

    expect(consultarFalso).toHaveBeenCalledWith("Qual é o prazo para trocar a senha?");
    expect(campo()).toHaveValue("");
  });

  it("Enter envia e Shift+Enter quebra a linha", async () => {
    consultarFalso.mockResolvedValue(RESPOSTA);
    const usuario = userEvent.setup();
    render(<Assistente />);

    await usuario.type(campo(), "Primeira linha");
    await usuario.keyboard("{Shift>}{Enter}{/Shift}");
    expect(consultarFalso).not.toHaveBeenCalled();
    expect(campo()).toHaveValue("Primeira linha\n");

    await usuario.type(campo(), "segunda linha{Enter}");
    expect(consultarFalso).toHaveBeenCalledWith("Primeira linha\nsegunda linha");
  });

  it("Enviar fica desabilitado enquanto a IA responde", async () => {
    consultarFalso.mockReturnValue(new Promise(() => {})); // nunca resolve
    const usuario = userEvent.setup();
    render(<Assistente />);

    await usuario.type(campo(), "Qual é o prazo para trocar a senha?");
    await usuario.click(botaoEnviar());

    // O campo foi limpo ao enviar; escreve outra pergunta para o botão não ficar desabilitado só por estar vazio.
    await usuario.type(campo(), "Outra pergunta");
    expect(botaoEnviar()).toBeDisabled();
  });
});