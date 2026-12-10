import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import award from "../assets/icones/award.svg";
import bell from "../assets/icones/bell.svg";
import book from "../assets/icones/book.svg";
import chat from "../assets/icones/chat.svg";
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

export const MENU = [
  { caminho: "/", rotulo: "Visão geral", icone: home },
  { caminho: "/trilha", rotulo: "Minha trilha", icone: book },
  { caminho: "/assistente", rotulo: "Assistente IA", icone: chat },
  { caminho: "/conquistas", rotulo: "Conquistas", icone: award },
  { caminho: "/ajuda", rotulo: "Central de ajuda", icone: help },
];

// Ícones do Figma (cinza). No item ativo o filtro deixa o mesmo ícone branco.
function Icone({ src, className = "size-5", branco = false }: { src: string; className?: string; branco?: boolean }) {
  return <img src={src} alt="" className={`${className} shrink-0 ${branco ? "brightness-0 invert" : ""}`} />;
}

function MenuLateral({ aoAbrirPrivacidade }: { aoAbrirPrivacidade: () => void }) {
  const sair = useSessao((s) => s.sair);
  const usuario = useSessao((s) => s.usuario);
  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col gap-8 border-r border-line bg-panel p-6">
      <Link to="/" className="flex items-center gap-3">
        <img src={marca} alt="" className="size-8" />
        <span className="text-h3 text-text">Onboarding</span>
      </Link>
      <p className="text-small text-muted">Espaço do colaborador</p>

      <nav aria-label="Menu principal">
        <ul className="flex flex-col gap-2">
          {MENU.map((item) => (
            <li key={item.caminho}>
              <NavLink
                to={item.caminho}
                end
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

function BarraSuperior() {
  const { pathname } = useLocation();
  const titulo = MENU.find((item) => item.caminho === pathname)?.rotulo ?? "";
  const usuario = useSessao((s) => s.usuario);

  return (
    <header className="flex h-19 shrink-0 items-center justify-between gap-6 border-b border-line bg-panel px-10">
      <p className="text-label text-muted">{titulo}</p>
      {/* Busca e notificações são só visuais (fora do escopo da Issue #45). */}
      <div
        aria-hidden="true"
        className="flex h-11 w-120 items-center gap-3 rounded-[10px] border border-line bg-input px-4 py-2.5 text-small text-muted"
      >
        <Icone src={search} />
        Buscar conteúdos e atividades
      </div>
      <div className="flex items-center gap-5">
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
      <MenuLateral aoAbrirPrivacidade={() => setPrivacidadeAberta(true)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior />
        <main className="px-10 pt-8 pb-10">
          <Outlet />
        </main>
      </div>
      <ModalPrivacidade aberto={privacidadeAberta} aoFechar={fecharPrivacidade} />
    </div>
  );
}
