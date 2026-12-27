import { useEffect, useRef, useState, type Ref } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import award from "../assets/icones/award.svg";
import bell from "../assets/icones/bell.svg";
import book from "../assets/icones/book.svg";
import chat from "../assets/icones/chat.svg";
import documento from "../assets/icones/documento-sugestao.svg";
import fechar from "../assets/icones/fechar.svg";
import help from "../assets/icones/help.svg";
import home from "../assets/icones/home.svg";
import marca from "../assets/icones/marca.svg";
import search from "../assets/icones/search.svg";
import shield from "../assets/icones/shield.svg";
import { useSessao, type Perfil } from "../sessao/sessao";
import { ModalPrivacidade } from "./ModalPrivacidade";

// "Visto" do aviso de privacidade: guardado só com o id opaco do usuário (nunca nome ou e-mail).
// Se o armazenamento do navegador estiver bloqueado, o aviso volta a aparecer no próximo acesso.
const chaveVisto = (idUsuario: string) => `privacidade-vista:${idUsuario}`;

function jaViu(idUsuario: string): boolean {
  try {
    return localStorage.getItem(chaveVisto(idUsuario)) === "1";
  } catch {
    return false;
  }
}

function marcarVisto(idUsuario: string) {
  try {
    localStorage.setItem(chaveVisto(idUsuario), "1");
  } catch {
    // Sem armazenamento: nada a fazer.
  }
}

// Perfis do backend em português, só para exibir.
const ROTULO_PERFIL: Record<Perfil, string> = {
  COLABORADOR: "Colaborador",
  GESTOR: "Gestor",
  ADMIN: "Administrador",
};

// "Lucas Silva" → "LS": primeira letra do primeiro e do último nome.
function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "";
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}

// `perfis` (opcional) limita o item a esses perfis; sem `perfis`, todos veem.
type ItemMenu = { caminho: string; rotulo: string; icone: string; perfis?: Perfil[] };

export const MENU: ItemMenu[] = [
  { caminho: "/", rotulo: "Visão geral", icone: home },
  { caminho: "/trilha", rotulo: "Minha trilha", icone: book },
  { caminho: "/assistente", rotulo: "Assistente IA", icone: chat },
  { caminho: "/documentos", rotulo: "Documentos", icone: documento, perfis: ["GESTOR", "ADMIN"] },
  { caminho: "/conquistas", rotulo: "Conquistas", icone: award },
  { caminho: "/ajuda", rotulo: "Central de ajuda", icone: help },
];

export function itensVisiveis(perfil: Perfil | undefined): ItemMenu[] {
  return MENU.filter((item) => !item.perfis || (perfil !== undefined && item.perfis.includes(perfil)));
}

// Ícones do Figma (cinza). No item ativo o filtro deixa o mesmo ícone branco.
function Icone({ src, className = "size-5", branco = false }: { src: string; className?: string; branco?: boolean }) {
  return <img src={src} alt="" className={`${className} shrink-0 ${branco ? "brightness-0 invert" : ""}`} />;
}

type PropsMenu = {
  // Só vale abaixo de `lg`: o menu vira uma gaveta que abre sobre a página.
  aberto: boolean;
  aoFechar: () => void; // ✕ e Esc: devolvem o foco ao botão que abriu a gaveta
  aoNavegar: () => void; // clicar num item só fecha a gaveta
  aoAbrirPrivacidade: () => void;
  refFechar: Ref<HTMLButtonElement>;
};

// Mobile-first: abaixo de `lg` o menu fica escondido e abre como gaveta (fixa, sobre o conteúdo);
// de `lg` em diante é a coluna fixa de 240 px de sempre.
function MenuLateral({ aberto, aoFechar, aoNavegar, aoAbrirPrivacidade, refFechar }: PropsMenu) {
  const sair = useSessao((s) => s.sair);
  const usuario = useSessao((s) => s.usuario);
  return (
    <aside
      id="menu-lateral"
      // A gaveta fica sempre no DOM e desliza (`translate`, que no Tailwind 4 é uma propriedade própria, não `transform`).
      // `invisible` quando fechada tira o menu do Tab e dos leitores de tela. A `visibility` anima em 0 s: ao abrir vale na hora
      // (para o foco poder ir ao ✕) e ao fechar só vale depois dos 200 ms do deslize. De `lg` em diante é a coluna fixa, sem animação.
      className={`fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col gap-8 overflow-y-auto border-r border-line bg-panel p-6 transition-[translate,visibility] ease-out [transition-duration:200ms,0s] motion-reduce:transition-none ${
        aberto ? "visible translate-x-0" : "invisible -translate-x-full [transition-delay:0s,200ms]"
      } lg:visible lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:transition-none`}
    >
      <div className="flex items-center justify-between gap-3">
        <Link to="/" onClick={aoNavegar} className="flex items-center gap-3">
          <img src={marca} alt="" className="size-8" />
          <span className="text-h3 text-text">Onboarding</span>
        </Link>
        <button
          ref={refFechar}
          type="button"
          aria-label="Fechar menu"
          onClick={aoFechar}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg lg:hidden"
        >
          <Icone src={fechar} />
        </button>
      </div>
      <p className="text-small text-muted">Espaço do colaborador</p>

      <nav aria-label="Menu principal">
        <ul className="flex flex-col gap-2">
          {itensVisiveis(usuario?.perfil).map((item) => (
            <li key={item.caminho}>
              <NavLink
                to={item.caminho}
                end
                onClick={aoNavegar}
                className={({ isActive }) =>
                  `flex h-12 items-center gap-3 rounded-lg p-3 text-label ${
                    isActive ? "bg-brand text-white" : "text-muted hover:bg-canvas"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icone src={item.icone} branco={isActive} />
                    {item.rotulo}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-5">
        <button type="button" onClick={aoAbrirPrivacidade} className="flex items-start gap-2 text-small text-muted">
          <Icone src={shield} className="size-4" />
          Privacidade
        </button>
        <div className="h-px bg-inverse opacity-15" />
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-label text-white">
            {iniciais(usuario?.nome ?? "")}
          </span>
          <div className="flex flex-col gap-1 text-muted">
            <span className="text-label">{usuario?.nome}</span>
            <span className="text-xs">{usuario ? ROTULO_PERFIL[usuario.perfil] : ""}</span>
          </div>
        </div>
        {/* Ao sair, o token some e a RotaProtegida leva de volta para /acesso. */}
        <button type="button" onClick={sair} className="self-start text-small text-muted">
          Sair
        </button>
      </div>
    </aside>
  );
}

type PropsBarra = {
  menuAberto: boolean;
  aoAbrirMenu: () => void;
  refAbrir: Ref<HTMLButtonElement>;
};

function BarraSuperior({ menuAberto, aoAbrirMenu, refAbrir }: PropsBarra) {
  const { pathname } = useLocation();
  const titulo = MENU.find((item) => item.caminho === pathname)?.rotulo ?? "";
  const usuario = useSessao((s) => s.usuario);

  return (
    <header className="flex h-19 shrink-0 items-center justify-between gap-3 border-b border-line bg-panel px-4 md:gap-6 md:px-6 lg:px-10">
      {/* Mobile-first: o botão do menu só existe abaixo de `lg`. As três barras são CSS (não há ícone de menu no Figma). */}
      <button
        ref={refAbrir}
        type="button"
        aria-label="Abrir menu"
        aria-expanded={menuAberto}
        aria-controls="menu-lateral"
        onClick={aoAbrirMenu}
        className="flex size-10 shrink-0 flex-col items-center justify-center gap-1 rounded-lg text-muted lg:hidden"
      >
        <span className="h-0.5 w-5 rounded-full bg-current" />
        <span className="h-0.5 w-5 rounded-full bg-current" />
        <span className="h-0.5 w-5 rounded-full bg-current" />
      </button>
      <p className="min-w-0 flex-1 truncate text-label text-muted md:flex-none">{titulo}</p>
      {/* Busca e notificações são só visuais (fora do escopo da Issue #45). */}
      <div
        aria-hidden="true"
        className="hidden h-11 w-full max-w-120 flex-1 items-center gap-3 rounded-[10px] border border-line bg-input px-4 py-2.5 text-small text-muted md:flex"
      >
        <Icone src={search} />
        Buscar conteúdos e atividades
      </div>
      <div className="flex shrink-0 items-center gap-2 md:gap-5">
        <button type="button" aria-label="Notificações" className="flex h-11 w-10 items-center justify-center text-muted">
          <Icone src={bell} />
        </button>
        {}
        <span className="flex size-9 items-center justify-center rounded-full bg-brandSoft text-label text-brand">
          {iniciais(usuario?.nome ?? "")}
        </span>
      </div>
    </header>
  );
}

export function Layout() {
  const idUsuario = useSessao((s) => s.usuario?.id);
  const [privacidadeAberta, setPrivacidadeAberta] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const botaoAbrirRef = useRef<HTMLButtonElement>(null);
  const botaoFecharRef = useRef<HTMLButtonElement>(null);

  // Ao abrir a gaveta, o foco vai para o ✕ (e a gaveta fecha com Esc).
  useEffect(() => {
    if (!menuAberto) return;
    botaoFecharRef.current?.focus();
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") fecharMenu();
    }
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [menuAberto]);

  // ✕, Esc e o fundo escuro fecham a gaveta e devolvem o foco ao botão que a abriu.
  function fecharMenu() {
    setMenuAberto(false);
    botaoAbrirRef.current?.focus();
  }

  // Primeiro acesso: abre o aviso se este usuário ainda não o viu.
  useEffect(() => {
    if (idUsuario && !jaViu(idUsuario)) setPrivacidadeAberta(true);
  }, [idUsuario]);

  // Qualquer jeito de fechar (✕, Esc ou "Entendi, continuar") conta como visto.
  function fecharPrivacidade() {
    setPrivacidadeAberta(false);
    if (idUsuario) marcarVisto(idUsuario);
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <MenuLateral
        aberto={menuAberto}
        aoFechar={fecharMenu}
        aoNavegar={() => setMenuAberto(false)}
        aoAbrirPrivacidade={() => {
          setMenuAberto(false);
          setPrivacidadeAberta(true);
        }}
        refFechar={botaoFecharRef}
      />
      {/* Fundo escuro atrás da gaveta (só abaixo de `lg`); clicar nele fecha. O ✕ e o Esc são o caminho por teclado.
          Sempre no DOM para o fade funcionar; fechado, não recebe clique (pointer-events-none). */}
      <div
        aria-hidden="true"
        onClick={fecharMenu}
        className={`fixed inset-0 z-30 bg-overlay transition-opacity duration-200 motion-reduce:transition-none lg:hidden ${
          menuAberto ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior menuAberto={menuAberto} aoAbrirMenu={() => setMenuAberto(true)} refAbrir={botaoAbrirRef} />
        <main className="px-4 pt-8 pb-10 md:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>
      <ModalPrivacidade aberto={privacidadeAberta} aoFechar={fecharPrivacidade} />
    </div>
  );
}
