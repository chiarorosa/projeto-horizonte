import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const SEGREDO = "x".repeat(32);
const SENHA = "senha-de-teste-123";

// Custo 4 em vez dos ~10 de produção: o hash fica rápido e o teste não demora.
const usuario = {
  id: "11111111-1111-4111-8111-111111111111",
  nome: "Gestora Teste",
  email: "gestor@exemplo.com",
  senhaHash: await bcrypt.hash(SENHA, 4),
  perfil: "GESTOR" as const,
  ativo: true,
};

// Repositório falso: só conhece o usuário acima.
const usuarios = {
  buscarPorEmail: async (email: string) => (email === usuario.email ? usuario : null),
};

const app = createApp({ auth: { usuarios, jwtSecret: SEGREDO, jwtExpiresIn: "8h" } });

describe("POST /auth/login", () => {
  it("credenciais corretas: 200 com token e dados públicos, sem senhaHash", async () => {
    const res = await request(app).post("/auth/login").send({ email: usuario.email, senha: SENHA });

    expect(res.status).toBe(200);
    expect(res.body.usuario).toEqual({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: "GESTOR",
    });
    expect(JSON.stringify(res.body)).not.toContain("senhaHash");

    const payload = jwt.verify(res.body.token, SEGREDO) as jwt.JwtPayload;
    expect(payload.sub).toBe(usuario.id);
    expect(payload.perfil).toBe("GESTOR");
  });

  it("senha errada: 401 CREDENCIAIS_INVALIDAS", async () => {
    const res = await request(app).post("/auth/login").send({ email: usuario.email, senha: "outra-senha" });

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("CREDENCIAIS_INVALIDAS");
  });

  it("e-mail inexistente: 401 com a mesma mensagem da senha errada", async () => {
    const senhaErrada = await request(app).post("/auth/login").send({ email: usuario.email, senha: "outra-senha" });
    const emailInexistente = await request(app).post("/auth/login").send({ email: "ninguem@exemplo.com", senha: SENHA });

    expect(emailInexistente.status).toBe(401);
    expect(emailInexistente.body.erro.codigo).toBe("CREDENCIAIS_INVALIDAS");
    expect(emailInexistente.body.erro.mensagem).toBe(senhaErrada.body.erro.mensagem);
  });

  it("corpo inválido: 400 REQUISICAO_INVALIDA", async () => {
    for (const corpo of [{}, { email: usuario.email }, { senha: SENHA }, { email: "nao-e-email", senha: SENHA }]) {
      const res = await request(app).post("/auth/login").send(corpo);

      expect(res.status).toBe(400);
      expect(res.body.erro.codigo).toBe("REQUISICAO_INVALIDA");
    }
  });

  it("usuário inativo: 401 CREDENCIAIS_INVALIDAS", async () => {
    const inativo = { ...usuario, email: "inativo@exemplo.com", ativo: false };
    const appInativo = createApp({
      auth: { usuarios: { buscarPorEmail: async () => inativo }, jwtSecret: SEGREDO, jwtExpiresIn: "8h" },
    });

    const res = await request(appInativo).post("/auth/login").send({ email: inativo.email, senha: SENHA });

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("CREDENCIAIS_INVALIDAS");
  });
});