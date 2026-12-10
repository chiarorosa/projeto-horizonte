import type { Usuario } from "../sessao/sessao";
import { requisitar, usarDadosSimulados } from "./cliente";

// Formato de POST /auth/login (Issue #46; o contrato oficial vem com a #27 do backend).
export type RespostaLogin = { token: string; usuario: Usuario };

// Usuário fictício do modo simulado (qualquer e-mail e senha entram como ele).
const USUARIO_SIMULADO: Usuario = {
  id: "1",
  nome: "Lucas Silva",
  email: "lucas.silva@exemplo.com",
  perfil: "COLABORADOR",
};

// Só devolve os dados do login. Quem guarda na sessão é a tela de acesso (passo 5),
// chamando useSessao.getState().entrar(token, usuario).
export async function entrar(email: string, senha: string): Promise<RespostaLogin> {
  if (usarDadosSimulados()) {
    return { token: "token-simulado", usuario: { ...USUARIO_SIMULADO, email } };
  }

  return requisitar<RespostaLogin>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });
}
