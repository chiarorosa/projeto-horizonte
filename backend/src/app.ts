import express from "express";
import swaggerUi from "swagger-ui-express";
import { rotaNaoEncontrada, tratarErro } from "./erros.js";
import { openapi } from "./openapi.js";
import { criarRotasAuth, type OpcoesAuth } from "./auth.js";
import { criarAutenticar } from "./autorizacao.js";

export function createApp(opcoes: { auth?: OpcoesAuth } = {}) {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/docs/openapi.json", (_req, res) => {
    res.json(openapi);
  });
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

  if (opcoes.auth) {
    app.use("/auth", criarRotasAuth(opcoes.auth));

    const autenticar = criarAutenticar(opcoes.auth);
    app.get("/usuarios/me", autenticar, (req, res) => {
      res.json(req.usuario);
    });
  }

  // Sempre por último: rotas inexistentes e erros no formato comum.
  app.use(rotaNaoEncontrada);
  app.use(tratarErro);

  return app;
}
