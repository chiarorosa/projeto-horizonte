import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Perfil, TipoAtividade } from "../src/generated/prisma/client.js";

// Lê uma variável obrigatória; sem ela o seed para antes de tocar no banco.
function obrigatoria(nome: string): string {
  const valor = process.env[nome];
  if (!valor) throw new Error(`Variável ${nome} ausente no .env (veja o .env.example).`);
  return valor;
}

const senhaPadrao = obrigatoria("SEED_SENHA_PADRAO");
const emailAdmin = obrigatoria("SEED_EMAIL_ADMIN");
const emailGestor = obrigatoria("SEED_EMAIL_GESTOR");
const emailColaborador = obrigatoria("SEED_EMAIL_COLABORADOR");

const adapter = new PrismaPg({ connectionString: obrigatoria("DATABASE_URL") });
const prisma = new PrismaClient({ adapter });
// Hash em vez da senha: o banco nunca guarda a senha em texto. Custo 10, o mesmo do login.
const senhaHash = await bcrypt.hash(senhaPadrao, 10);

// Idempotente: o e-mail é único, então rodar de novo atualiza em vez de duplicar.
async function usuario(nome: string, email: string, perfil: Perfil) {
  return prisma.usuario.upsert({
    where: { email },
    update: { nome, senhaHash, perfil },
    create: { nome, email, senhaHash, perfil },
  });
}

const admin = await usuario("Administrador Exemplo", emailAdmin, Perfil.ADMIN);
const gestor = await usuario("Gestor Exemplo", emailGestor, Perfil.GESTOR);
const colaborador = await usuario("Colaborador Exemplo", emailColaborador, Perfil.COLABORADOR);

console.log("Usuários:", [admin, gestor, colaborador].map((u) => `${u.perfil} ${u.email}`).join(", "));

// O mesmo documento já indexado no serviço de IA (python -m app.indexar --id doc-politica-senhas).
await prisma.documento.upsert({
  where: { id: "doc-politica-senhas" },
  update: { titulo: "Política de Senhas", origem: "SINTETICO", status: "INDEXADO", criadoPorId: admin.id },
  create: {
    id: "doc-politica-senhas",
    titulo: "Política de Senhas",
    origem: "SINTETICO",
    status: "INDEXADO",
    criadoPorId: admin.id,
  },
});

// UUID v4 fixo: a Trilha não tem outro campo único, e o id fixo é o que impede duplicar ao rodar de novo.
const trilhaId = "1df310b2-9e78-48b9-ab15-a09ff40ba5b8";

await prisma.trilha.upsert({
  where: { id: trilhaId },
  update: {
    titulo: "Senhas seguras",
    objetivo: "Aprender as regras de criação, troca, guarda e incidentes com senhas da Empresa Exemplo.",
    status: "PUBLICADA",
    criadoPorId: admin.id,
    validadaPorId: gestor.id,
    validadaEm: new Date(),
  },
  create: {
    id: trilhaId,
    titulo: "Senhas seguras",
    objetivo: "Aprender as regras de criação, troca, guarda e incidentes com senhas da Empresa Exemplo.",
    status: "PUBLICADA",
    criadoPorId: admin.id,
    validadaPorId: gestor.id,
    validadaEm: new Date(),
  },
});

const DOCUMENTO = "doc-politica-senhas";

// Fonte no formato do ai/README.md; pagina é null porque o documento é .md. O trecho é literal do documento.
const fonte = (trecho: string) => [{ documento_id: DOCUMENTO, titulo: "Política de Senhas", trecho, pagina: null }];

// A chave única composta (trilhaId, ordem) é o que o upsert usa para não duplicar.
function milestone(ordem: number, titulo: string) {
  return prisma.milestone.upsert({
    where: { trilhaId_ordem: { trilhaId, ordem } },
    update: { titulo },
    create: { trilhaId, ordem, titulo },
  });
}

function atividade(milestoneId: string, ordem: number, tipo: TipoAtividade, descricao: string, xp: number, trecho: string) {
  const dados = { tipo, descricao, xp, fontes: fonte(trecho) };
  return prisma.atividade.upsert({
    where: { milestoneId_ordem: { milestoneId, ordem } },
    update: dados,
    create: { milestoneId, ordem, ...dados },
  });
}

const criando = await milestone(1, "Criando e trocando senhas");
await atividade(criando.id, 1, TipoAtividade.LEITURA, "Leia as regras de criação de senhas da Política de Senhas.", 10,
  "As senhas devem ter no mínimo 12 caracteres, combinando letras maiúsculas, letras minúsculas, números e símbolos.");
await atividade(criando.id, 2, TipoAtividade.QUIZ, "Responda ao quiz: a cada quantos dias a senha deve ser trocada?", 20,
  "As senhas devem ser alteradas a cada 90 dias.");

const uso = await milestone(2, "Uso seguro e incidentes");
await atividade(uso.id, 1, TipoAtividade.LEITURA, "Leia as regras de uso e guarda da senha.", 10,
  "A senha é pessoal e intransferível.");
await atividade(uso.id, 2, TipoAtividade.REFLEXAO, "Reflita: o que você faria se suspeitasse que sua senha vazou?", 20,
  "Suspeitas de senha vazada devem ser comunicadas imediatamente à equipe de Segurança da Informação pelo canal interno de incidentes, e a senha deve ser trocada no mesmo dia.");

await prisma.$disconnect();