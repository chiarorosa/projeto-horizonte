import { useEffect, useId, useRef } from "react";
import type { KeyboardEvent } from "react";
import book from "../assets/icones/book.svg";
import chat from "../assets/icones/chat.svg";
import fechar from "../assets/icones/fechar.svg";
import shield from "../assets/icones/shield.svg";
import { Botao } from "./Botao";

// Tela 02 · Privacidade / Modal (Figma). Só mostra o aviso e avisa quando fecha:
// quem abre e lembra que o usuário já viu é o Layout.

const ITENS = [
  {
    icone: book,
    titulo: "Seu perfil e sua trilha",
    texto: "Perfil, respostas do questionário e atividades realizadas ajudam a organizar seu percurso.",
  },
  {
    icone: chat,
    titulo: "Conversas com o assistente",
    texto: "O aviso da empresa deve explicar quem pode acessar as conversas e por quanto tempo são mantidas.",
  },
  {
    icone: shield,
    titulo: "Dúvidas e direitos",
    texto: "A empresa deve informar o canal responsável por dúvidas e solicitações sobre dados pessoais.",
  },
];

type Props = { aberto: boolean; aoFechar: () => void };

export function ModalPrivacidade({ aberto, aoFechar }: Props) {
  const idTitulo = useId();
  const idDescricao = useId();
  const caixa = useRef<HTMLDivElement>(null);
  const botaoPrincipal = useRef<HTMLButtonElement>(null);

  // Ao abrir, o foco vai para o botão principal; ao fechar, volta para quem estava focado antes.
  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    botaoPrincipal.current?.focus();
    return () => anterior?.focus();
  }, [aberto]);

  if (!aberto) return null;

  function aoTeclar(evento: KeyboardEvent) {
    if (evento.key === "Escape") {
      evento.stopPropagation();
      aoFechar();
      return;
    }
    if (evento.key !== "Tab") return;

    // O Tab fica preso dentro do modal: do último botão volta ao primeiro (e vice-versa com Shift).
    const botoes = Array.from(caixa.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? []);
    if (botoes.length === 0) return;
    const primeiro = botoes[0];
    const ultimo = botoes[botoes.length - 1];
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  return (
    <div
      onKeyDown={aoTeclar}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-overlay p-6"
    >
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        aria-describedby={idDescricao}
        className="flex w-170 max-w-full flex-col gap-5 rounded-2xl bg-panel p-8 shadow-painel"
      >
        <div className="flex items-center gap-4">
          <h2 id={idTitulo} className="flex-1 text-h2 text-text">
            Privacidade na sua integração
          </h2>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={aoFechar}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
          >
            <img src={fechar} alt="" className="size-5" />
          </button>
        </div>

        <p id={idDescricao} className="text-body text-muted">
          Antes de começar, entenda como seus dados entram na experiência de aprendizagem.
        </p>

        <ul className="flex flex-col gap-5">
          {ITENS.map((item) => (
            <li key={item.titulo} className="flex items-start gap-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brandSoft">
                <img src={item.icone} alt="" className="size-5" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-h3 text-text">{item.titulo}</h3>
                <p className="text-small text-muted">{item.texto}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="rounded-lg bg-input p-3 text-xs text-muted">
          Texto demonstrativo. O aviso oficial, os canais e as regras de uso dos dados serão definidos pela empresa.
        </p>

        <div className="flex justify-end">
          <Botao ref={botaoPrincipal} onClick={aoFechar} className="h-12! w-54">
            Entendi, continuar
          </Botao>
        </div>
      </div>
    </div>
  );
}
