import { useId, useState } from "react";
import documentoFonte from "../assets/icones/documento-fonte.svg";
import type { Fonte } from "../api/assistente";
import { Botao } from "../componentes/Botao";

type Props = {
  fonte: Fonte;
  // Posição da fonte na resposta (1, 2, ...), para casar com a citação [1] do texto. Só aparece quando há mais de uma fonte.
  numero?: number;
};

// Cartão da fonte de uma resposta (tela 19: "Atendimento interno · Ver fonte").
// "Ver fonte" mostra só o TRECHO (abrir o documento completo está fora do escopo da #48).
export function CartaoFonte({ fonte, numero }: Props) {
  const [aberta, setAberta] = useState(false);
  const idTrecho = useId();
  const titulo = numero === undefined ? fonte.titulo : `${numero}. ${fonte.titulo}`;

  return (
    // flex-wrap: em tela estreita o botão desce para a linha de baixo.
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-input p-4">
      <img src={documentoFonte} alt="" className="size-6 shrink-0" />
      <div className="flex min-w-0 flex-col">
        <span className="text-label text-text">{titulo}</span>
        {fonte.pagina !== null && <span className="text-caption text-muted">Página {fonte.pagina}</span>}
      </div>
      <Botao
        variante="secundario"
        className="ml-auto"
        aria-expanded={aberta}
        aria-controls={idTrecho}
        onClick={() => setAberta((valor) => !valor)}
      >
        {aberta ? "Ocultar fonte" : "Ver fonte"}
      </Botao>
      {aberta && (
        <p id={idTrecho} className="basis-full text-small wrap-break-word text-text">
          {fonte.trecho}
        </p>
      )}
    </div>
  );
}