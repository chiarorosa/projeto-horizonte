import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "./erros.js";
import type { RepositorioUsuarios } from "./auth.js";
import { z } from "zod";

const subSchema = z.string().uuid();

export function criarAutenticar(opcoes: { usuarios: RepositorioUsuarios; jwtSecret: string }): RequestHandler {
  return async (req, _res, next) => {
    const cabecalho = req.headers.authorization;
    if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
      throw new AppError(401, "NAO_AUTENTICADO", "Token ausente ou inválido.");
    }

    const token = cabecalho.slice("Bearer ".length);

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(token, opcoes.jwtSecret, { algorithms: ["HS256"] }) as jwt.JwtPayload;
    } catch {
      throw new AppError(401, "NAO_AUTENTICADO", "Token ausente ou inválido.");
    }

    const sub = subSchema.safeParse(payload.sub);
    if (!sub.success) {
      throw new AppError(401, "NAO_AUTENTICADO", "Token ausente ou inválido.");
    }

    const usuario = await opcoes.usuarios.buscarPorId(sub.data);

    if (!usuario || !usuario.ativo) {
      throw new AppError(401, "NAO_AUTENTICADO", "Token ausente ou inválido.");
    }

    req.usuario = { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil };

    next();
  };
}

export function exigirPerfil(...perfis: Array<"COLABORADOR" | "GESTOR" | "ADMIN">): RequestHandler {
  return (req, _res, next) => {
    if (!req.usuario || !perfis.includes(req.usuario.perfil)) {
      throw new AppError(403, "SEM_PERMISSAO", "Você não tem permissão para esta ação.");
    }
    next();
  };
}

declare global {
  namespace Express {
    interface Request {
      usuario?: { id: string; nome: string; email: string; perfil: "COLABORADOR" | "GESTOR" | "ADMIN" };
    }
  }
}