import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const SEGREDO = "x".repeat(32);

// Repositório que não conhece ninguém: serve para os casos em que o token é barrado antes do banco.
const usuarios = {
  buscarPorEmail: async () => null,
  buscarPorId: async () => null,
};
const app = createApp({ auth: { usuarios, jwtSecret: SEGREDO, jwtExpiresIn: "8h" } });
// Simula o Prisma: se o middleware repassar um id inválido, o erro estoura e vira 500.
const usuariosQueLancam = {
  buscarPorEmail: async () => null,
  buscarPorId: async () => {
    throw new Error("simula o Prisma recebendo um id inválido");
  },
};
const appQueLanca = createApp({
  auth: { usuarios: usuariosQueLancam, jwtSecret: SEGREDO, jwtExpiresIn: "8h" },
});

describe("GET /usuarios/me", () => {
  it("sem token: 401 NAO_AUTENTICADO", async () => {
    const res = await request(app).get("/usuarios/me");

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("NAO_AUTENTICADO");
  });

  it("token inválido: 401 NAO_AUTENTICADO", async () => {
    const res = await request(app)
      .get("/usuarios/me")
      .set("Authorization", "Bearer isto-nao-e-um-jwt");

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("NAO_AUTENTICADO");
  });

  it("token expirado: 401 NAO_AUTENTICADO", async () => {
    const expirado = jwt.sign({ perfil: "COLABORADOR" }, SEGREDO, {
      algorithm: "HS256",
      subject: "11111111-1111-4111-8111-111111111111",
      expiresIn: -10,
    });

    const res = await request(app)
      .get("/usuarios/me")
      .set("Authorization", `Bearer ${expirado}`);

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("NAO_AUTENTICADO");
  });

  it("token sem sub: 401 NAO_AUTENTICADO", async () => {
    const semSub = jwt.sign({ perfil: "COLABORADOR" }, SEGREDO, {
      algorithm: "HS256",
      expiresIn: "1h",
    });

    const res = await request(appQueLanca)
      .get("/usuarios/me")
      .set("Authorization", `Bearer ${semSub}`);

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("NAO_AUTENTICADO");
  });

  it("token com sub que não é UUID: 401 NAO_AUTENTICADO", async () => {
    const subInvalido = jwt.sign({ perfil: "COLABORADOR" }, SEGREDO, {
      algorithm: "HS256",
      subject: "nao-e-um-uuid",
      expiresIn: "1h",
    });

    const res = await request(appQueLanca)
      .get("/usuarios/me")
      .set("Authorization", `Bearer ${subInvalido}`);

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("NAO_AUTENTICADO");
  });

  it("usuário desativado, token válido: 401 NAO_AUTENTICADO", async () => {
    const desativado = {
      id: "11111111-1111-4111-8111-111111111111",
      nome: "Desativado",
      email: "desativado@exemplo.com",
      senhaHash: "irrelevante",
      perfil: "COLABORADOR" as const,
      ativo: false,
    };
    const appDesativado = createApp({
      auth: {
        usuarios: {
          buscarPorEmail: async () => null,
          buscarPorId: async () => desativado,
        },
        jwtSecret: SEGREDO,
        jwtExpiresIn: "8h",
      },
    });
    const token = jwt.sign({ perfil: "COLABORADOR" }, SEGREDO, {
      algorithm: "HS256",
      subject: desativado.id,
      expiresIn: "1h",
    });

    const res = await request(appDesativado)
      .get("/usuarios/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("NAO_AUTENTICADO");
  });

  it("token válido: 200 com os dados públicos, sem senhaHash", async () => {
    const ativo = {
      id: "22222222-2222-4222-8222-222222222222",
      nome: "Colaborador Teste",
      email: "colaborador@exemplo.com",
      senhaHash: "hash-que-nao-pode-vazar",
      perfil: "COLABORADOR" as const,
      ativo: true,
    };
    const appAtivo = createApp({
      auth: {
        usuarios: { buscarPorEmail: async () => null, buscarPorId: async () => ativo },
        jwtSecret: SEGREDO,
        jwtExpiresIn: "8h",
      },
    });
    const token = jwt.sign({ perfil: "COLABORADOR" }, SEGREDO, {
      algorithm: "HS256",
      subject: ativo.id,
      expiresIn: "1h",
    });

    const res = await request(appAtivo)
      .get("/usuarios/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: ativo.id,
      nome: ativo.nome,
      email: ativo.email,
      perfil: "COLABORADOR",
    });
    expect(JSON.stringify(res.body)).not.toContain("senhaHash");
  });
});
