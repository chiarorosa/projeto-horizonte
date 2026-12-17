import guia from "../assets/imagens/guia.png";
import { CartaoFonte } from "./CartaoFonte";
import type { Troca } from "./useConversa";

type Props = {
  trocas: Troca[];
};

// Lista de perguntas e respostas (tela 19). Cada troca mostra a pergunta e UM destes: o carregamento, o erro ou a resposta com as fontes.
// A troca sem resposta e sem erro é a que espera a IA (o hook garante isso).
export function Conversa({ trocas }: Props) {
  return (
    // role="log" + aria-live: o leitor de tela anuncia o que entra no fim da lista (a resposta nova).
    <div role="log" aria-live="polite" className="flex flex-col gap-6">
      {trocas.map((troca) => (
        <div key={troca.id} className="flex flex-col gap-6">
          <p className="max-w-full self-end rounded-xl bg-brandSoft p-4 text-body break-words whitespace-pre-line text-text @md:max-w-[75%]">
            {troca.pergunta}
          </p>

          <div className="flex gap-4">
            {/* Avatar do robô: a imagem é maior que a caixa e fica recortada, como no Figma. */}
            <div className="size-11 shrink-0 overflow-hidden rounded-xl bg-brandSoft">
              <img src={guia} alt="" className="-ml-2.5 h-18.5 w-16.5 max-w-none object-contain" />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-4">
              <EstadoDaTroca troca={troca} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// UM estado por troca: erro, resposta (com as fontes) ou esperando.
function EstadoDaTroca({ troca }: { troca: Troca }) {
  if (troca.erro) {
    return <p role="alert" className="rounded-xl bg-input p-4 text-body text-error">{troca.erro}</p>;
  }

  if (troca.resposta) {
    const { resposta, fontes } = troca.resposta;
    const numerar = fontes.length > 1;
    return (
      <>
        <p className="text-body break-words whitespace-pre-line text-text">{resposta}</p>
        {fontes.map((fonte, indice) => (
          <CartaoFonte
            key={`${fonte.documento_id}-${indice}`}
            fonte={fonte}
            numero={numerar ? indice + 1 : undefined}
          />
        ))}
      </>
    );
  }

  return (
    <p role="status" className="text-small text-muted">
      Consultando os materiais...
    </p>
  );
}