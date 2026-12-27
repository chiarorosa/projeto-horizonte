import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Rotas } from "../App";
import { useSessao, type Perfil } from "../sessao/sessao";

beforeEach(() => {
  vi.stubEnv("VITE_USAR_DADOS_SIMULADOS", "true");
  localStorage.clear();
  useSessao.setState({ token: null, usuario: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
  useSessao.setState({ token: null, usuario: null });
});

// Entra com o perfil pedido e marca o aviso de privacidade como visto (mesmo id do usuário).
function entrarComo(perfil: Perfil) {
  useSessao.setState({
    token: "abc",
    usuario: { id: "7", nome: "Ana Souza", email: "ana@exemplo.com", perfil },
  });
  localStorage.setItem("privacidade-vista:7", "1");
}

function abrirDocumentos() {
  render(
    <MemoryRouter initialEntries={["/documentos"]}>
      <Rotas />
    </MemoryRouter>,
  );
}

// A página chama listar() ao abrir; esperar o documento simulado faz a atualização
// terminar dentro do teste (sem o aviso de act(...)).
async function esperarTelaDeDocumentos() {
  expect(screen.getByRole("heading", { level: 1, name: "Documentos" })).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "Política de Senhas" })).toBeInTheDocument();
}

describe("rota por perfil (/documentos)", () => {
  it("COLABORADOR vê 'Página não encontrada' e não a tela de documentos", () => {
    entrarComo("COLABORADOR");

    abrirDocumentos();

    expect(screen.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1, name: "Documentos" })).not.toBeInTheDocument();
  });

  it("GESTOR abre a tela de documentos", async () => {
    entrarComo("GESTOR");

    abrirDocumentos();

    await esperarTelaDeDocumentos();
  });

  it("ADMIN abre a tela de documentos", async () => {
    entrarComo("ADMIN");

    abrirDocumentos();

    await esperarTelaDeDocumentos();
  });
});