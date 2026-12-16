import { Navigate, Outlet } from "react-router";
import { useSessao } from "../sessao/sessao";

// Guarda das páginas internas: sem sessão, volta para a tela de acesso.
export function RotaProtegida() {
  const token = useSessao((s) => s.token);

  if (!token) {
    return <Navigate to="/acesso" replace />;
  }

  return <Outlet />;
}
