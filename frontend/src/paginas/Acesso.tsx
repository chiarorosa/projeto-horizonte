import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate } from "react-router";
import { z } from "zod";
import { entrar } from "../api/auth";
import jornada from "../assets/imagens/jornada.jpg";
import marca from "../assets/icones/marca.svg";
import { Botao } from "../componentes/Botao";
import { Campo } from "../componentes/Campo";
import { ModalPrivacidade } from "../componentes/ModalPrivacidade";
import { useSessao } from "../sessao/sessao";
import { ErroApi } from "../api/cliente";


// Tela 01 · Acesso institucional (Figma). O Figma mostra só o botão "Entrar com conta da
// empresa"; no MVP o backend usa e-mail e senha, então os campos entram acima do botão.

const esquema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Informe o e-mail.")
    .max(254, "E-mail longo demais.")
    .pipe(z.email("Informe um e-mail válido.")),
  senha: z.string().min(1, "Informe a senha.").max(128, "Senha longa demais."),
});

type Dados = z.infer<typeof esquema>;

const ETAPAS = ["Descoberta", "Exploração", "Domínio", "Autonomia"];

export function Acesso() {
  const [erroLogin, setErroLogin] = useState<string | null>(null);
  // Só abre e fecha o aviso: ainda não há usuário, então nada é gravado nem lido do localStorage.
  const [privacidadeAberta, setPrivacidadeAberta] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({ resolver: zodResolver(esquema) });

  const temSessao = useSessao((s) => s.token !== null);
  const sessaoExpirada = useSessao((s) => s.sessaoExpirada);

  async function aoEnviar(dados: Dados) {
    setErroLogin(null);
    try {
      const { token, usuario } = await entrar(dados.email, dados.senha);
      useSessao.getState().entrar(token, usuario);
    } catch (erro) {
      if (erro instanceof ErroApi && erro.status === 401) {
        setErroLogin("E-mail ou senha inválidos.");
      } else {
        setErroLogin("Não foi possível entrar agora. Tente novamente em instantes.");
      }
    }
  }

  if (temSessao) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen bg-panel">
      {/* Coluna do acesso */}
      <section className="flex w-full min-w-0 flex-col items-center justify-between px-6 py-12 lg:w-1/2 lg:px-16">
        <div className="flex w-full max-w-140 items-center gap-3">
          <img src={marca} alt="" className="size-8" />
          <span className="text-h2 text-text">Onboarding</span>
        </div>

        <div className="flex w-full max-w-110 flex-col gap-6">
          <h1 className="text-h1 text-text">Acesse sua jornada.</h1>
          <p className="text-body text-muted">Entre com sua conta da empresa para continuar sua integração.</p>

          {sessaoExpirada && (
            <p role="status" className="text-small text-error">
              Sua sessão expirou. Entre novamente para continuar.
            </p>
          )}

          <form onSubmit={handleSubmit(aoEnviar)} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="sr-only">
                E-mail
              </label>
              <Campo
                id="email"
                type="email"
                autoComplete="username"
                placeholder="E-mail"
                erro={!!errors.email}
                {...register("email")}
              />
              {errors.email && (
                <p role="alert" className="text-small text-error">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="senha" className="sr-only">
                Senha
              </label>
              <Campo
                id="senha"
                type="password"
                autoComplete="current-password"
                placeholder="Senha"
                erro={!!errors.senha}
                {...register("senha")}
              />
              {errors.senha && (
                <p role="alert" className="text-small text-error">
                  {errors.senha.message}
                </p>
              )}
            </div>

            {erroLogin && (
              <p role="alert" className="text-small text-error">
                {erroLogin}
              </p>
            )}

            {/* h-13! porque o Botao já traz h-11 e o Figma pede 52 px nesta tela. */}
            <Botao type="submit" disabled={isSubmitting} className="h-13! w-full">
              Entrar
            </Botao>
          </form>

          <p className="text-xs text-muted">Acesso demonstrativo do protótipo.</p>
          <div className="h-px bg-line" />
          {/* Visual por enquanto: a Central de ajuda fica atrás do login. */}
          <button type="button" className="self-start text-label text-brand">
            Precisa de ajuda para entrar?
          </button>
        </div>

        <div className="flex w-full max-w-140">
          <button type="button" onClick={() => setPrivacidadeAberta(true)} className="text-small text-muted">
            Privacidade e uso de dados
          </button>
        </div>
      </section>

      {/* Coluna da jornada */}
      <section className="hidden min-w-0 p-6 lg:flex lg:w-1/2">
        <div className="flex w-full flex-col items-center justify-between gap-8 rounded-3xl bg-brandSoft pt-16 pb-10">
          <div className="flex w-full flex-col gap-4 px-14">
            <p className="text-display text-text">
              Você não precisa
              <br />
              aprender tudo de uma vez.
            </p>
            <p className="max-w-140 text-body text-muted">
              Conteúdos, prática e um guia de IA para acompanhar seus primeiros passos.
            </p>
          </div>

          <img src={jornada} alt="" className="h-117.5 w-full object-cover" />

          <div className="flex w-full flex-col gap-6 px-14">
            <p className="text-h3 text-text">Um passo de cada vez, no seu ritmo.</p>
            <ol className="flex gap-2">
              {ETAPAS.map((etapa, i) => (
                <li key={etapa} className="flex flex-1 flex-col gap-2">
                  <span className="flex size-7 items-center justify-center rounded-full bg-panel text-xs text-brand">
                    {i + 1}
                  </span>
                  <span className="text-label text-text">{etapa}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <ModalPrivacidade aberto={privacidadeAberta} aoFechar={() => setPrivacidadeAberta(false)} />
    </div>
  );
}
