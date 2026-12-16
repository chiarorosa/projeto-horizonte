// Documentação OpenAPI da API, servida em /docs (Swagger UI).
// Ao implementar um endpoint, acrescente-o em `paths` no mesmo PR.
export const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Projeto Horizonte — API",
    version: "0.1.0",
  },
  paths: {
    "/health": {
      get: {
        summary: "Verifica se a API está no ar",
        responses: {
          "200": {
            description: "API no ar",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { status: { type: "string", example: "ok" } },
                  required: ["status"],
                },
              },
            },
          },
        },
      },
    },
    "/auth/login": {
      post: {
        summary: "Entra na plataforma com e-mail e senha",
        description:
          "Público. Devolve um token JWT (validade em JWT_EXPIRES_IN, padrão 8 h) e os dados públicos do usuário. E-mail inexistente, usuário inativo e senha errada respondem o mesmo 401.",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/LoginRequisicao" } },
          },
        },
        responses: {
          "200": {
            description: "Login realizado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/LoginResposta" } },
            },
          },
          "400": {
            description: "REQUISICAO_INVALIDA: e-mail ou senha ausentes ou em formato inválido",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Erro" } } },
          },
          "401": {
            description: "CREDENCIAIS_INVALIDAS: e-mail ou senha incorretos",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Erro" } } },
          },
        },
      },
    },
    "/usuarios/me": {
      get: {
        summary: "Devolve os dados do usuário logado",
        description: "Exige token JWT. Qualquer perfil. Usuário removido ou desativado depois da emissão do token também recebe 401.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Dados públicos do usuário logado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/UsuarioPublico" } },
            },
          },
          "401": {
            description: "NAO_AUTENTICADO: sem token, token inválido ou expirado, ou usuário desativado",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Erro" } } },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Token devolvido por POST /auth/login. Enviar em `Authorization: Bearer <token>`.",
      },
    },
    schemas: {
      // Formato de erro comum, usado em toda resposta 4xx e 5xx.
      Erro: {
        type: "object",
        properties: {
          erro: {
            type: "object",
            properties: {
              codigo: { type: "string", example: "ROTA_NAO_ENCONTRADA" },
              mensagem: { type: "string" },
              detalhes: { type: "object" },
            },
            required: ["codigo", "mensagem", "detalhes"],
          },
        },
        required: ["erro"],
      },
      LoginRequisicao: {
        type: "object",
        properties: {
          email: { type: "string", format: "email", example: "gestor@exemplo.com" },
          senha: { type: "string", format: "password" },
        },
        required: ["email", "senha"],
      },
      UsuarioPublico: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          nome: { type: "string" },
          email: { type: "string", format: "email" },
          perfil: { type: "string", enum: ["COLABORADOR", "GESTOR", "ADMIN"] },
        },
        required: ["id", "nome", "email", "perfil"],
      },
      LoginResposta: {
        type: "object",
        properties: {
          token: { type: "string", description: "JWT assinado com JWT_SECRET" },
          usuario: {
            type: "object",
            properties: {
              id: { type: "string", format: "uuid" },
              nome: { type: "string" },
              email: { type: "string", format: "email" },
              perfil: { type: "string", enum: ["COLABORADOR", "GESTOR", "ADMIN"] },
            },
            required: ["id", "nome", "email", "perfil"],
          },
        },
        required: ["token", "usuario"],
      },
    },
  },
};
