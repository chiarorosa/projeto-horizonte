import { Outlet } from "react-router";
import { NaoEncontrada } from "../paginas/NaoEncontrada";
import { useSessao, type Perfil } from "../sessao/sessao";

type Props = { perfis: Perfil[] };

// Guarda de páginas que só alguns perfis podem abrir. Vai dentro da RotaProtegida (que já
// garante que há sessão). Quem não tem o perfil vê "não encontrada", como se a página não existisse.
// A permissão de verdade continua no backend (403); isto só evita mostrar a tela por engano.
export function RotaPorPerfil({ perfis }: Props) {
  const usuario = useSessao((s) => s.usuario);

  if (usuario && perfis.includes(usuario.perfil)) {
    return <Outlet />;
  }

  return <NaoEncontrada />;
}
