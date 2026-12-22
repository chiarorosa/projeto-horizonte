import { create } from "zustand";

// Perfis do backend (enum Perfil do schema Prisma), em maiúsculas.
export type Perfil = "COLABORADOR" | "GESTOR" | "ADMIN";

export type Usuario = { id: string; nome: string; email: string; perfil: Perfil };

type Sessao = {
  token: string | null;
  usuario: Usuario | null;
  // Verdadeiro quando a API recusou o token (401): a tela de acesso avisa que a sessão expirou.
  sessaoExpirada: boolean;
  entrar: (token: string, usuario: Usuario) => void;
  sair: () => void;
  expirar: () => void;
};

export const useSessao = create<Sessao>((set) => ({
  token: null,
  usuario: null,
  sessaoExpirada: false,
  entrar: (token, usuario) => set({ token, usuario, sessaoExpirada: false }),
  sair: () => set({ token: null, usuario: null, sessaoExpirada: false }),
  expirar: () => set({ token: null, usuario: null, sessaoExpirada: true }),
}));
