import { useRef, useState } from "react";
import guia from "../assets/imagens/guia.png";
import { CampoPergunta } from "../assistente/CampoPergunta";
import { Conversa } from "../assistente/Conversa";
import { Historico } from "../assistente/Historico";
import { Sugestoes } from "../assistente/Sugestoes";
import { useConversa } from "../assistente/useConversa";
import { Botao } from "../componentes/Botao";

// Tela 18 · Assistente IA (início) e 19 · IA — resposta com fonte.
// Sem trocas: o convite, o campo e as sugestões. Com trocas: a conversa, com o campo no fim do painel.
export function Assistente() {
  const { trocas, carregando, enviar } = useConversa();
  const [texto, setTexto] = useState("");
  const campoRef = useRef<HTMLTextAreaElement>(null);

  // O hook já ignora pergunta vazia e envio repetido; aqui só limpamos o campo.
  function aoEnviar() {
    void enviar(texto);
    setTexto("");
  }

  // Escolher uma sugestão só preenche o campo; o foco vai junto para a pessoa poder ajustar e enviar.
  function aoEscolherSugestao(pergunta: string) {
    setTexto(pergunta);
    campoRef.current?.focus();
  }

  const emConversa = trocas.length > 0;

  return (
    // Altura mínima = janela - cabeçalho do Layout (h-19 = 76 px) - respiro do <main> (pt-8 + pb-10 = 72 px).
    <section className="@container/painel flex min-h-[calc(100vh-148px)] w-full overflow-hidden rounded-2xl border border-line bg-panel">
      <Historico />

      <div className="@container flex min-w-0 flex-1 flex-col @3xl/painel:border-l @3xl/painel:border-line">
        <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 @md:px-6 @md:py-4">
          <div className="flex flex-col">
            <p className="text-h3 text-text">Assistente de integração</p>
            <p className="text-caption text-muted">Orientação com os materiais da empresa</p>
          </div>
          {/* Só visual: ainda não há tela de materiais da etapa. O <div> é quem esconde: o Botao já traz `inline-flex`, que venceria o `hidden`. */}
          <div className="hidden @lg:block">
            <Botao variante="secundario">Materiais da etapa</Botao>
          </div>
        </header>

        {/* O campo fica sempre no mesmo lugar da árvore: assim ele não é recriado ao passar da tela inicial para a
            conversa e o foco não se perde. Muda só o que vem antes (convite ou conversa) e depois (sugestões). */}
        <div className={`flex flex-1 flex-col items-center gap-4 p-4 @md:gap-6 @md:p-6 @xl:p-8 ${emConversa ? "" : "justify-center"}`}>
          {emConversa ? (
            // Conversa (tela 19): sem centralizar na vertical; a página rola normalmente.
            <div className="w-full max-w-192 flex-1">
              {/* O convite saiu da tela, mas a página continua com UM <h1>. */}
              <h1 className="sr-only">Conversa com o assistente</h1>
              <Conversa trocas={trocas} />
            </div>
          ) : (
            // Tela inicial (tela 18): convite, campo e sugestões no centro do painel.
            <div className="flex w-full max-w-192 items-center justify-between gap-6">
              <div className="flex flex-col gap-2">
                <h1 className="text-h2 text-text @md:text-h1">O que você quer entender hoje?</h1>
                <p className="text-body text-muted">
                  Encontre materiais, entenda sua trilha e tire dúvidas sobre a sua integração.
                </p>
              </div>
              <img src={guia} alt="" className="hidden w-40 shrink-0 @xl:block" />
            </div>
          )}

          <div className="w-full max-w-192">
            <CampoPergunta valor={texto} aoMudar={setTexto} aoEnviar={aoEnviar} carregando={carregando} campoRef={campoRef} />
          </div>

          {!emConversa && (
            <div className="w-full max-w-192">
              <Sugestoes aoEscolher={aoEscolherSugestao} />
            </div>
          )}

          <p className="w-full max-w-192 text-caption text-muted">Confira as fontes indicadas nas respostas.</p>
        </div>
      </div>
    </section>
  );
}