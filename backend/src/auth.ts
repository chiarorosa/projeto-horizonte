import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { AppError } from "./erros.js";

export type UsuarioComSenha = {
  id: string;
  nome: string;
  email: string;
  senhaHash: string;
  perfil: "COLABORADOR" | "GESTOR" | "ADMIN";
  ativo: boolean;
};

// O que a rota precisa do banco. Em produção é o Prisma; nos testes, um objeto falso.
export type RepositorioUsuarios = {
  buscarPorEmail(email: string): Promise<UsuarioComSenha | null>;
  buscarPorId(id: string): Promise<UsuarioComSenha | null>;
};

export type OpcoesAuth = {
  usuarios: RepositorioUsuarios;
  jwtSecret: string;
  jwtExpiresIn: NonNullable<jwt.SignOptions["expiresIn"]>;
};

const corpoLogin = z.object({
  email: z.email(),
  senha: z.string().min(1),
});

// Hash de uma senha qualquer, usado quando o e-mail não existe: o bcrypt.compare
// roda de qualquer jeito, e o tempo de resposta não revela se o e-mail está cadastrado.
const HASH_FALSO = bcrypt.hashSync("senha-qualquer", 10);

export function criarRotasAuth(opcoes: OpcoesAuth) {
  const rotas = Router();

  rotas.post("/login", async (req, res) => {
    const { email, senha } = corpoLogin.parse(req.body);

    const usuario = await opcoes.usuarios.buscarPorEmail(email);
    const senhaConfere = await bcrypt.compare(senha, usuario?.senhaHash ?? HASH_FALSO);

    if (!usuario || !usuario.ativo || !senhaConfere) {
      throw new AppError(401, "CREDENCIAIS_INVALIDAS", "E-mail ou senha inválidos.");
    }

    const token = jwt.sign({ perfil: usuario.perfil }, opcoes.jwtSecret, {
      algorithm: "HS256",
      subject: usuario.id,
      expiresIn: opcoes.jwtExpiresIn,
    });

    res.json({
      token,
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil },
    });
  });

  return rotas;
}