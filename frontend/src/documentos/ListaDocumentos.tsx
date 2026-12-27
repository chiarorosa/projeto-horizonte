import type { Documento, StatusDocumento } from "../api/documentos";
import { Cartao } from "../componentes/Cartao";
import { ROTULO_ORIGEM, ROTULO_STATUS } from "./rotulos";

// Cor do texto de cada status. O rótulo em texto sempre aparece junto, então a cor
// nunca é a única forma de saber o status.
const COR_STATUS: Record<StatusDocumento, string> = {
  PENDENTE: "text-muted",
  INDEXADO: "text-positive",
  ERRO: "text-error",
};

type Props = { documentos: Documento[] };

export function ListaDocumentos({ documentos }: Props) {
  if (documentos.length === 0) {
    return <p className="text-body text-muted">Nenhum documento cadastrado ainda.</p>;
  }

  return (
    <ul className="flex flex-col gap-4">
      {documentos.map((documento) => (
        <li key={documento.id}>
          <Cartao className="flex flex-col gap-2">
            <h2 className="text-h3 text-text wrap-break-word">{documento.titulo}</h2>
            <p className="text-small text-muted wrap-break-word">{documento.descricao}</p>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-small">
              <span className="text-muted">Origem: {ROTULO_ORIGEM[documento.origem]}</span>
              <span className={`text-label ${COR_STATUS[documento.status]}`}>
                Status: {ROTULO_STATUS[documento.status]}
              </span>
            </p>
          </Cartao>
        </li>
      ))}
    </ul>
  );
}
