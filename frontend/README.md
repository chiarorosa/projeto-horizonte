# frontend/

Páginas, componentes, navegação, dashboards, gamificação e experiência do usuário do Projeto Horizonte.

- Chama **somente o Backend**, sempre por `/api/...` (o proxy repassa ao `API_BASE_URL`). Nunca chama a IA diretamente e não guarda segredos.
- Pode usar **dados simulados** até o endpoint existir, no mesmo formato da seção "Integração" de [`../backend/README.md`](../backend/README.md#integração-template).
- **Objetivo atual: MVP.** Só o suficiente para testar o backend e a IA (acesso, assistente e documentos).
- **Design system e layout base prontos** (menu lateral, barra superior, botão, campo e cartão). As páginas ainda são provisórias: implementar o conteúdo de cada tela do Figma é tarefa da equipe de frontend.

## Figma

| O quê | Link |
|---|---|
| Fluxo de navegação | [User Flow](https://www.figma.com/design/7bFY4B5w0e5HukbLc3xB5F/Estudos-UI-UX---Sistemas-de-treinamento?node-id=4-14) |
| Protótipo (todas as telas) | [Prototipação](https://www.figma.com/design/7bFY4B5w0e5HukbLc3xB5F/Estudos-UI-UX---Sistemas-de-treinamento?node-id=47-2) |
| Design system | [Design system · Onboarding](https://www.figma.com/design/7bFY4B5w0e5HukbLc3xB5F/Estudos-UI-UX---Sistemas-de-treinamento?node-id=173-1796) |

Telas do MVP: 01 · Acesso institucional, 02 · Privacidade / Modal, 03 · Boas-vindas, 09 · Minha trilha e 19 · IA — resposta com fonte. Cada página provisória indica a tela do Figma correspondente.

## Stack

| Camada | Escolha |
|---|---|
| Base | React 19, TypeScript, Vite 8 |
| Navegação | React Router |
| Formulários e validação | React Hook Form e Zod (telas de acesso e de documentos) |
| Estado | Zustand (sessão do usuário, só em memória) |
| Acesso à API | Fetch API, em `src/api/` (TanStack Query opcional) |
| Estilo | Tailwind CSS 4 (plugin `@tailwindcss/vite`), com os tokens do Figma em `src/estilos/tokens.css` |
| Fonte | Inter, pelo `@fontsource/inter` (pesos 400, 500, 600 e 700, sem Google Fonts) |
| Testes | **Mínimos:** um teste de fumaça com Vitest e React Testing Library. Playwright fica para depois. |
| Deploy | [Vercel](https://vercel.com/) |

## Estrutura

```text
frontend/
├── src/
│   ├── main.tsx           # Ponto de entrada
│   ├── App.tsx            # Rotas (cada tela nova entra aqui)
│   ├── App.test.tsx       # Teste de fumaça
│   ├── api/               # cliente.ts (fetch + erro comum) e uma função por endpoint
│   ├── assets/            # icones/ (SVG) e imagens/ (o robô guia), baixados do Figma
│   ├── assistente/        # Peças da tela do assistente: hook useConversa, mensagens de erro, campo, sugestões, conversa e fonte
│   ├── componentes/       # Layout, RotaProtegida, RotaPorPerfil, ModalPrivacidade, Botao, Campo, Select, Textarea e Cartao
│   ├── documentos/        # Formulário, lista, esquema e rótulos da tela de documentos
│   ├── estilos/           # tokens.css: cores, tipografia e sombras do design system
│   ├── paginas/           # Uma página por tela do Figma (Acesso, Assistente e Documentos são telas reais; as demais, provisórias)
│   └── sessao/            # sessao.ts: token e usuário logado (Zustand)
└── vite.config.ts         # Lê o .env da raiz; proxy /api → API_BASE_URL
```

## Design system

Tudo vem do Figma ([Design system · Onboarding](https://www.figma.com/design/7bFY4B5w0e5HukbLc3xB5F/Estudos-UI-UX---Sistemas-de-treinamento?node-id=173-1796)) e fica em **um lugar só**: [`src/estilos/tokens.css`](src/estilos/tokens.css). Nas telas, use as classes do Tailwind geradas pelos tokens e **nunca escreva uma cor solta** (`#...`).

| Token (`tokens.css`) | Classes | Exemplo de uso |
|---|---|---|
| Cores: `nav`, `brand`, `brandHover`, `brandSoft`, `assist`, `assistSoft`, `canvas`, `panel`, `text`, `muted`, `positive`, `line`, `input`, `control`, `inverse`, `error`, `overlay` | `bg-brand`, `text-muted`, `border-line` | Fundo do botão, texto secundário, bordas |
| Tipografia: `display`, `h1`, `h2`, `h3`, `body`, `label`, `small`, `caption`, `button` | `text-h1`, `text-body`, `text-label` | Cada classe já traz tamanho, altura de linha, peso e espaçamento |
| Sombras: `painel`, `campo` | `shadow-painel`, `shadow-campo` | Cartões e a caixa de pergunta do assistente |

Espaçamentos (8, 12, 24, 32, 48 e 64 px) e raios (8, 12 e 16 px) do Figma já existem no Tailwind padrão (`p-2`, `p-3`, `p-6`, `rounded-lg`, `rounded-xl`, `rounded-2xl`). Para um token novo, adicione-o em `@theme` no `tokens.css`.

**Responsividade (mobile-first):** escreva primeiro o estilo da tela estreita e acrescente as variantes para as maiores (`md:`, `lg:`). Quando a largura que importa é a de um painel, e não a da janela, use *container queries* do Tailwind: marque o pai com `@container` e use `@md:`, `@xl:` etc. nos filhos (a tela do assistente faz isso, porque o espaço dela depende do menu lateral). Não use larguras fixas em px para o conteúdo; prefira `w-full` com `max-w-*` e `min-w-0`.

**Componentes reutilizáveis** (`src/componentes/`):

| Componente | Uso |
|---|---|
| `Layout` | Menu lateral e barra superior de todas as telas. Para uma tela nova, acrescente o item em `MENU`; com `perfis` no item, só esses perfis o veem (ex.: Documentos, só `GESTOR` e `ADMIN`). Mostra o nome, o perfil e as iniciais do usuário da sessão, o botão **Sair** e abre o aviso de privacidade no primeiro acesso. Abaixo de `lg` (1024 px) o menu vira uma **gaveta**: abre pelo botão da barra superior e fecha pelo ✕, por Esc, pelo fundo escuro ou ao escolher um item. Busca e notificações são só visuais. |
| `RotaProtegida` | Envolve as rotas que exigem login: sem sessão, leva para `/acesso`. |
| `RotaPorPerfil` | Dentro da `RotaProtegida`: `<RotaPorPerfil perfis={["GESTOR", "ADMIN"]} />` só abre a página para esses perfis; os demais veem "Página não encontrada". A permissão de verdade é do backend (`403`). |
| `ModalPrivacidade` | Aviso de privacidade (tela 02). Props `aberto` e `aoFechar`; fecha com Esc, ✕ ou botão. |
| `Botao` | `<Botao>Continuar</Botao>` (primário) ou `<Botao variante="secundario">`. Aceita as props de um `<button>`, inclusive `disabled`. |
| `Campo` | `<Campo placeholder="…" />`; `erro` marca o estado de erro. Aceita as props de um `<input>`. |
| `Select` | `<Select erro>` com `<option>` dentro; mesmas medidas e foco do `Campo`. Aceita as props de um `<select>`. |
| `Textarea` | Campo de texto longo, com as mesmas cores e foco do `Campo`, altura mínima e `resize-y`. Aceita as props de um `<textarea>`. |
| `Cartao` | Painel branco com raio 16, padding 24 e sombra. Aceita `className` para ajustes de layout. |

Os ícones do menu ficam em `src/assets/icones/`, baixados do Figma. Ao precisar de um ícone novo, baixe-o do Figma para essa pasta em vez de redesenhá-lo.

## Acesso e sessão

- **Rotas:** `/acesso` (tela 01) é pública. Todas as outras ficam dentro de `RotaProtegida` em `src/App.tsx`. Quem já tem sessão e abre `/acesso` vai para `/`. Depois do login, o usuário sempre cai em `/`.
- **Login:** `src/api/auth.ts` expõe `entrar(email, senha)`, que chama `POST /auth/login` do backend (ou devolve o usuário simulado "Lucas Silva", perfil `COLABORADOR`, quando `VITE_USAR_DADOS_SIMULADOS=true`). A tela guarda o resultado com `useSessao.getState().entrar(token, usuario)`. No modo simulado, qualquer e-mail válido e qualquer senha servem.
- **Sessão em memória:** `src/sessao/sessao.ts` (Zustand) guarda `token` e `usuario` **sem persistir** em `localStorage`, para que o token não fique exposto a scripts da página. Consequência: recarregar a página encerra a sessão. O `src/api/cliente.ts` envia o token em `Authorization: Bearer …` quando há sessão. O **Sair** limpa a sessão.
- **Perfis:** `COLABORADOR`, `GESTOR` e `ADMIN`, em maiúsculas como no backend. O menu os exibe como "Colaborador", "Gestor" e "Administrador".
- **Erros de login:** `401` mostra "E-mail ou senha inválidos." (genérica, sem dizer se o e-mail existe); qualquer outra falha mostra "Não foi possível entrar agora…".
- **Aviso de privacidade:** abre sozinho no primeiro acesso de cada usuário e pelo botão **Privacidade** do menu. O "visto" é gravado ao fechar, em `localStorage`, na chave `privacidade-vista:<id do usuário>`, só com o id (nunca nome nem e-mail). A lógica de abrir e lembrar fica só no `Layout`. O botão "Privacidade e uso de dados" da tela de acesso abre o mesmo modal, mas não grava nem lê nada, porque ainda não há usuário.

## Assistente IA

A rota `/assistente` (telas 18 e 19 do Figma) é onde o colaborador pergunta e recebe a resposta com as **fontes** dos documentos. É a tela que testa o RAG de ponta a ponta no MVP.

- **Telas e estado:** a página é `src/paginas/Assistente.tsx`; as peças ficam em `src/assistente/`. Sem perguntas, mostra o convite ("O que você quer entender hoje?"), o campo e 3 sugestões. Depois da primeira pergunta, mostra a conversa (pergunta, resposta e fontes) com o campo no fim. O estado fica no hook `useConversa`: uma lista de trocas, e cada pergunta é independente, porque o backend não guarda histórico.
- **Integração:** `POST /assistente/consultas` com `{ "pergunta" }`, resposta `{ "resposta", "fontes", "uso" }` (o `uso` não aparece na tela). O contrato fica em [`../backend/README.md`](../backend/README.md) e [`../ai/README.md`](../ai/README.md); a função é `consultar` em `src/api/assistente.ts`.
- **Dados simulados:** com `VITE_USAR_DADOS_SIMULADOS=true` a resposta é fixa, sobre a política de senhas, com a fonte "Política de Senhas", depois de uma espera curta que mostra o carregamento.
- **Erros:** `404`, `429`, `502`, `504`, `401` e falha de conexão têm mensagem própria em português (`src/assistente/mensagemDeErro.ts`); qualquer outro erro mostra uma mensagem genérica. A tela nunca mostra o código técnico nem o texto do backend. Um `401` numa chamada feita com token encerra a sessão no `cliente.ts` (`expirar()` na `sessao.ts`), a `RotaProtegida` leva para `/acesso` e a tela mostra "Sua sessão expirou. Entre novamente para continuar."; sem token (senha errada no login) a sessão não é tocada.
- **Fontes:** cada fonte mostra o título e a página (quando existir). "Ver fonte" mostra só o trecho, não abre o documento inteiro. Com mais de uma fonte, elas são numeradas para casar com a citação `[1]` do texto.
- **Sugestões:** clicar numa sugestão só preenche o campo e leva o foco para ele; quem envia é a pessoa. **Enter** envia e **Shift+Enter** quebra a linha.
- **Só visual (sem função):** "Suas conversas", "Nova conversa", a conversa de demonstração, o cartão "Sua trilha" e o botão "Materiais da etapa". O histórico de conversas fica para outra Issue.
- **Responsividade:** as larguras seguem o painel (container queries). O histórico só aparece com o painel a partir de 768 px, as sugestões passam a 3 colunas a partir de 672 px, o robô a partir de 576 px, e "Materiais da etapa" a partir de 512 px. Abaixo disso, tudo vira uma coluna.

## Documentos do gestor

- **Rota:** `/documentos`, só para os perfis `GESTOR` e `ADMIN` (`RotaPorPerfil` em `src/App.tsx`). O item "Documentos" do menu também só aparece para esses perfis. Quem tem outro perfil e abre o endereço vê "Página não encontrada".
- **API:** `src/api/documentos.ts` expõe `listar()` (`GET /documentos`) e `cadastrar(dados)` (`POST /documentos`, que devolve o documento com `status: "PENDENTE"`). Com `VITE_USAR_DADOS_SIMULADOS=true`, a lista fica em memória (some ao recarregar) e começa com o `doc-politica-senhas`. O contrato oficial vem com a #30 do backend, que ainda não está pronta: a integração real fica para depois.
- **Lista:** um cartão por documento, com título, descrição, origem e status (Pendente, Indexado ou Erro). Os rótulos em português ficam em `src/documentos/rotulos.ts`. A lista vem primeiro e o formulário fica abaixo; a partir de 48 rem de largura do painel os dois ficam lado a lado.
- **Formulário:** título (até 200 caracteres), descrição (até 1000) e origem (Autorizado, Sintético ou Anonimizado) são obrigatórios, validados com Zod em `src/documentos/esquema.ts`. Esses limites ainda precisam ser confirmados com a #30. O formulário lembra que só se cadastram documentos autorizados, sintéticos ou anonimizados (LGPD).
- **Erros de cadastro:** `403` mostra "Seu perfil não tem permissão…", `400` mostra "Confira os campos e tente novamente." e qualquer outra falha mostra uma mensagem genérica. A tela nunca mostra o código técnico nem o texto do backend. Os campos inválidos que o backend apontar ainda não são ligados a cada campo, porque o formato de `detalhes` do `400` não está definido.

## Execução e testes

Pré-requisito: [Node.js](https://nodejs.org/) 24 ou mais recente. As variáveis vêm do `.env` da **raiz** do repositório.

```bash
cd frontend
npm install
npm run dev          # http://localhost:3000
npm test             # teste de fumaça, sessão, login, rotas protegidas, menu, assistente e documentos
npm run build        # checa os tipos e gera a versão de produção
```

**Com ou sem o backend:** com `VITE_USAR_DADOS_SIMULADOS=true` no `.env`, as telas usam dados simulados e funcionam sem o backend. Com `false`, as chamadas vão para o backend em `API_BASE_URL` (suba o backend com `npm run dev` na pasta `backend/`). A visão geral mostra "API no ar" quando a conexão está certa.

**Para criar uma tela:** implemente a página em `src/paginas/` seguindo a tela do Figma, registre a rota em `src/App.tsx` (e no menu de `src/componentes/Layout.tsx`, se for o caso) e crie a função do endpoint em `src/api/`, com a versão simulada ao lado (veja `src/api/saude.ts`). Confira o resultado no navegador e, para os endpoints, no Swagger do backend (`/docs`).
