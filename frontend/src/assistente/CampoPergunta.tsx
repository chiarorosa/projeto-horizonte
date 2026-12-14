import type { FormEvent, KeyboardEvent, Ref } from "react";
import livroContexto from "../assets/icones/livro-contexto.svg";
import { Botao } from "../componentes/Botao";

type Props = {
  valor: string;
  aoMudar: (valor: string) => void;
  aoEnviar: () => void;
  // true enquanto a IA responde: o botão Enviar fica desabilitado.
  carregando: boolean;
  // Deixa a página focar o campo (por exemplo, depois de escolher uma sugestão).
  campoRef?: Ref<HTMLTextAreaElement>;
};

// Caixa de pergunta da tela inicial e da conversa ("O que você gostaria de saber?").
export function CampoPergunta({ valor, aoMudar, aoEnviar, carregando, campoRef }: Props) {
  const podeEnviar = !carregando && valor.trim() !== "";

  function enviar() {
    if (podeEnviar) aoEnviar();
  }

  function aoSubmeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    enviar();
  }

  // Enter envia; Shift+Enter deixa o navegador quebrar a linha.
  // `isComposing`: não envia no Enter que confirma um acento/caractere em composição (teclados com IME).
  function aoTeclar(evento: KeyboardEvent<HTMLTextAreaElement>) {
    if (evento.key === "Enter" && !evento.shiftKey && !evento.nativeEvent.isComposing) {
      evento.preventDefault();
      enviar();
    }
  }

  return (
    // p-4 no celular para sobrar espaço; p-5 (Figma) a partir de sm.
    <form
      onSubmit={aoSubmeter}
      className="flex w-full flex-col gap-4 rounded-2xl border border-control bg-panel p-4 shadow-campo focus-within:ring-2 focus-within:ring-brand sm:p-5"
    >
      <label htmlFor="campo-pergunta" className="sr-only">
        Sua pergunta
      </label>
      <textarea
        id="campo-pergunta"
        ref={campoRef}
        rows={3}
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
        onKeyDown={aoTeclar}
        placeholder="O que você gostaria de saber?"
        className="w-full resize-none border-0 bg-transparent p-0 text-body text-text placeholder:text-muted focus:outline-none"
      />
      <div className="flex items-center justify-between gap-4">
        {/* min-w-0: em tela estreita o texto quebra a linha em vez de empurrar o botão. */}
        <span className="flex min-w-0 items-center gap-2 text-caption text-muted">
          <img src={livroContexto} alt="" className="size-4.5 shrink-0" />
          Materiais da sua etapa
        </span>
        <Botao type="submit" disabled={!podeEnviar} className="w-25 shrink-0">
          Enviar
        </Botao>
      </div>
    </form>
  );
}