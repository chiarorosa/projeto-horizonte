import { requisitar, usarDadosSimulados } from "./cliente";

// Formato dos documentos institucionais (Issue #30 do backend; modelo Documento da #40).
// A tela só usa id, título, descrição, origem e status; os outros campos (criadoPor, criadoEm)
// não são lidos aqui.
export type Origem = "AUTORIZADO" | "SINTETICO" | "ANONIMIZADO";
export type StatusDocumento = "PENDENTE" | "INDEXADO" | "ERRO";

export type Documento = {
  id: string;
  titulo: string;
  descricao: string;
  origem: Origem;
  status: StatusDocumento;
};

// Corpo de POST /documentos.
export type NovoDocumento = { titulo: string; descricao: string; origem: Origem };

// Lista do modo simulado: fica em memória (some ao recarregar a página) e começa com o
// documento da política de senhas, o mesmo que o seed do backend (#41) vai criar.
const DOCUMENTO_INICIAL: Documento = {
  id: "doc-politica-senhas",
  titulo: "Política de Senhas",
  descricao: "Regras de criação e troca de senhas da empresa.",
  origem: "SINTETICO",
  status: "INDEXADO",
};

let simulados: Documento[] = [DOCUMENTO_INICIAL];

// Só para os testes: o estado acima é do módulo e passaria de um teste para o outro.
export function reiniciarDocumentosSimulados() {
  simulados = [DOCUMENTO_INICIAL];
}

// GET /documentos: qualquer perfil autenticado.
export async function listar(): Promise<Documento[]> {
  if (usarDadosSimulados()) {
    // Copia a lista e cada documento: quem chama pode alterar o resultado sem mexer em `simulados`.
    return simulados.map((documento) => ({ ...documento }));
  }

  return requisitar<Documento[]>("/documentos");
}

// POST /documentos: gestor ou admin. A resposta é o documento criado, com status "PENDENTE".
export async function cadastrar(dados: NovoDocumento): Promise<Documento> {
  if (usarDadosSimulados()) {
    // O id sai do tamanho da lista, então reiniciarDocumentosSimulados() já zera a contagem.
    const novo: Documento = { id: `doc-simulado-${simulados.length}`, ...dados, status: "PENDENTE" };
    simulados = [...simulados, novo];
    return { ...novo };
  }

  return requisitar<Documento>("/documentos", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}
