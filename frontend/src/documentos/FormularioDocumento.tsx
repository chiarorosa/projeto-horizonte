import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { cadastrar, type Documento } from "../api/documentos";
import { ErroApi } from "../api/cliente";
import { Botao } from "../componentes/Botao";
import { Campo } from "../componentes/Campo";
import { Select } from "../componentes/Select";
import { Textarea } from "../componentes/Textarea";
import { esquemaDocumento, type DadosDocumento } from "./esquema";
import { ORIGENS, ROTULO_ORIGEM } from "./rotulos";

// Mensagens do cadastro: nunca mostram o código técnico nem o texto que veio do backend.
const MENSAGEM_PERMISSAO = "Seu perfil não tem permissão para cadastrar documentos.";
const MENSAGEM_DADOS_INVALIDOS = "Confira os campos e tente novamente.";
const MENSAGEM_GENERICA = "Não foi possível cadastrar agora. Tente novamente em instantes.";

function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ErroApi) {
    if (erro.status === 403) return MENSAGEM_PERMISSAO;
    if (erro.status === 400) return MENSAGEM_DADOS_INVALIDOS;
  }
  return MENSAGEM_GENERICA;
}

type Props = {
  // Avisa a página que um documento foi cadastrado, para ela atualizar a lista.
  aoCadastrar: (documento: Documento) => void;
};

export function FormularioDocumento({ aoCadastrar }: Props) {
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DadosDocumento>({
    resolver: zodResolver(esquemaDocumento),
    defaultValues: { titulo: "", descricao: "" },
  });

  async function aoEnviar(dados: DadosDocumento) {
    setErroEnvio(null);
    try {
      const documento = await cadastrar(dados);
      aoCadastrar(documento);
      reset();
    } catch (erro) {
      setErroEnvio(mensagemDeErro(erro));
    }
  }

  return (
    <form onSubmit={handleSubmit(aoEnviar)} noValidate className="flex flex-col gap-4">
      <p className="text-small text-muted">
        Cadastre apenas documentos autorizados, sintéticos ou anonimizados (LGPD).
      </p>

      <div className="flex flex-col gap-2">
        <label htmlFor="titulo" className="text-label text-text">
          Título
        </label>
        <Campo id="titulo" erro={!!errors.titulo} {...register("titulo")} />
        {errors.titulo && (
          <p role="alert" className="text-small text-error">
            {errors.titulo.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="descricao" className="text-label text-text">
          Descrição
        </label>
        <Textarea id="descricao" erro={!!errors.descricao} {...register("descricao")} />
        {errors.descricao && (
          <p role="alert" className="text-small text-error">
            {errors.descricao.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="origem" className="text-label text-text">
          Origem
        </label>
        <Select id="origem" erro={!!errors.origem} {...register("origem")}>
          <option value="">Escolha a origem</option>
          {ORIGENS.map((origem) => (
            <option key={origem} value={origem}>
              {ROTULO_ORIGEM[origem]}
            </option>
          ))}
        </Select>
        {errors.origem && (
          <p role="alert" className="text-small text-error">
            {errors.origem.message}
          </p>
        )}
      </div>

      {erroEnvio && (
        <p role="alert" className="text-small text-error">
          {erroEnvio}
        </p>
      )}

      <Botao type="submit" disabled={isSubmitting} className="w-full">
        Cadastrar documento
      </Botao>
    </form>
  );
}
