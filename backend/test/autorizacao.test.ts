import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { criarAutenticar, exigirPerfil } from "../src/autorizacao.js";
import { tratarErro } from "../src/erros.js";

function montarApp(perfil: "COLABORADOR" | "GESTOR" | "ADMIN") {
  const app = express();
  app.use((req, _res, next) => {
    req.usuario = { id: "1", nome: "Teste", email: "t@exemplo.com", perfil };
    next();
  });
  app.get("/so-admin", exigirPerfil("ADMIN"), (_req, res) => {
    res.json({ ok: true });
  });
  app.use(tratarErro);
  return app;
}

describe("exigirPerfil", () => {
  it("colaborador numa rota de ADMIN: 403 SEM_PERMISSAO", async () => {
    const res = await request(montarApp("COLABORADOR")).get("/so-admin");

    expect(res.status).toBe(403);
    expect(res.body.erro.codigo).toBe("SEM_PERMISSAO");
  });

  it("admin numa rota de ADMIN: 200", async () => {
    const res = await request(montarApp("ADMIN")).get("/so-admin");

    expect(res.status).toBe(200);
  });
});

const SEGREDO = "x".repeat(32);

const colaborador = {
  id: "33333333-3333-4333-8333-333333333333",
  nome: "Colaborador Teste",
  email: "colaborador@exemplo.com",
  senhaHash: "irrelevante",
  perfil: "COLABORADOR" as const,
  ativo: true,
};
const admin = {
  id: "44444444-4444-4444-8444-444444444444",
  nome: "Admin Teste",
  email: "admin@exemplo.com",
  senhaHash: "irrelevante",
  perfil: "ADMIN" as const,
  ativo: true,
};

// Repositório falso que conhece os dois usuários acima.
const repositorio = {
  buscarPorEmail: async () => null,
  buscarPorId: async (id: string) => [colaborador, admin].find((u) => u.id === id) ?? null,
};

function tokenDe(usuario: { id: string; perfil: string }) {
  return jwt.sign({ perfil: usuario.perfil }, SEGREDO, {
    algorithm: "HS256",
    subject: usuario.id,
    expiresIn: "1h",
  });
}

function montarAppIntegrado() {
  const app = express();
  app.get(
    "/so-admin",
    criarAutenticar({ usuarios: repositorio, jwtSecret: SEGREDO }),
    exigirPerfil("ADMIN"),
    (_req, res) => {
      res.json({ ok: true });
    },
  );
  app.use(tratarErro);
  return app;
}

describe("autenticar + exigirPerfil", () => {
  it("token de colaborador numa rota de ADMIN: 403 SEM_PERMISSAO", async () => {
    const res = await request(montarAppIntegrado())
      .get("/so-admin")
      .set("Authorization", `Bearer ${tokenDe(colaborador)}`);

    expect(res.status).toBe(403);
    expect(res.body.erro.codigo).toBe("SEM_PERMISSAO");
  });

  it("token de admin numa rota de ADMIN: 200", async () => {
    const res = await request(montarAppIntegrado())
      .get("/so-admin")
      .set("Authorization", `Bearer ${tokenDe(admin)}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});