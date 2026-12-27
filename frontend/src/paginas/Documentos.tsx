import { useEffect, useState } from "react";
import { listar, type Documento } from "../api/documentos";
import { FormularioDocumento } from "../documentos/FormularioDocumento";
import { ListaDocumentos } from "../documentos/ListaDocumentos";

const MENSAGEM_ERRO_LISTA = "Não foi possível carregar os documentos agora. Tente novamente em instantes.";

// Tela do gestor: lista e cadastro de documentos institucionais (Issue #49).
// Mobile-first: a lista vem primeiro e o formulário fica abaixo; a partir de @3xl (48rem
// de largura do próprio painel) os dois ficam lado a lado.
export function Documentos() {
  // null = ainda carregando.
  const [documentos, setDocumentos] = useState<Documento[] | null>(null);
  const [erroLista, setErroLista] = useState(false);

  useEffect(() => {
    // Se a página for desmontada antes da resposta, `ativo` vira false e a resposta é ignorada.
    let ativo = true;

    listar()
      .then((lista) => {
        if (ativo) setDocumentos(lista);
      })
      .catch(() => {
        if (ativo) setErroLista(true);
      });

    return () => {
      ativo = false;
    };
  }, []);

  function aoCadastrar(documento: Documento) {
    setDocumentos((atual) => (atual === null ? [documento] : [...atual, documento]));
  }

  return (
    <section className="@container flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-h1 text-text">Documentos</h1>
        <p className="text-body text-muted">
          Cadastre e acompanhe os documentos institucionais que o assistente consulta.
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 @3xl:grid-cols-[1fr_24rem]">
        <div>
          {erroLista ? (
            <p role="alert" className="text-body text-error">
              {MENSAGEM_ERRO_LISTA}
            </p>
          ) : documentos === null ? (
            <p role="status" className="text-body text-muted">
              Carregando documentos...
            </p>
          ) : (
            <ListaDocumentos documentos={documentos} />
          )}
        </div>

        <div className="rounded-2xl bg-panel p-6 shadow-painel">
          <h2 className="mb-4 text-h3 text-text">Novo documento</h2>
          <FormularioDocumento aoCadastrar={aoCadastrar} />
        </div>
      </div>
    </section>
  );
}
