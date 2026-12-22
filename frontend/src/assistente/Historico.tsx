import chatConversa from "../assets/icones/chat-conversa.svg";
import { Botao } from "../componentes/Botao";

// Coluna "Suas conversas" da tela 18/19 do Figma. É SÓ VISUAL (Issue #48, "Fora do escopo"):
// nada aqui funciona, não há histórico. Mostra a conversa de demonstração e o cartão "Sua trilha".
// Responsividade (mobile-first): a coluna só aparece quando o PAINEL é largo (container query `@3xl/painel`, definido em Assistente.tsx).
export function Historico() {
  return (
    <aside aria-labelledby="historico-titulo" className="hidden w-56 shrink-0 flex-col gap-6 bg-input px-5 py-6 @3xl/painel:flex">
      <h2 id="historico-titulo" className="text-h3 text-text">Suas conversas</h2>

      {/* Só visual: não há histórico nem nova conversa (fora do escopo da #48). */}
      <Botao variante="secundario" className="w-full">
        Nova conversa
      </Botao>

      <div className="flex flex-col gap-2">
        <p className="text-caption text-muted">Conversa de demonstração</p>
        {/* Só visual: o item não abre nada. */}
        <div className="flex items-center gap-3 rounded-[10px] bg-brandSoft p-3">
          <img src={chatConversa} alt="" className="size-5 shrink-0" />
          <div className="flex min-w-0 flex-col">
            <span className="text-label break-words text-text">Procedimento interno</span>
            <span className="text-caption break-words text-muted">Material da sua etapa</span>
          </div>
        </div>
      </div>

      {/* Respiro: empurra o cartão "Sua trilha" para o fim da coluna. */}
      <div className="flex-1" />

      {/* Só visual: o cartão e o botão "Ver minha trilha" não levam a lugar nenhum. */}
      <section className="flex flex-col gap-1 rounded-xl bg-panel p-4">
        <p className="text-caption text-muted">Sua etapa atual</p>
        <p className="text-h3 text-text">Exploração</p>
        <p className="text-caption text-muted">Atividade 3 de 5</p>
        <Botao variante="secundario" className="mt-2 w-full border-transparent bg-transparent">
          Ver minha trilha
        </Botao>
      </section>
    </aside>
  );
}