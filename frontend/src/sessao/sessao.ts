import { create } from "zustand";

// Perfis do backend (enum Perfil do schema Prisma), em maiúsculas.
export type Perfil = "COLABORADOR" | "GESTOR" | "ADMIN";

export type Usuario = { id: string; nome: string; email: string; perfil: Perfil };

type Sessao = {
  token: string | null;
  usuario: Usuario | null;
  entrar: (token: string, usuario: Usuario) => void;
  sair: () => void;
};

export const useSessao = create<Sessao>((set) => ({
  token: null,
  usuario: null,
  entrar: (token, usuario) => set({ token, usuario }),
  sair: () => set({ token: null, usuario: null }),
}));
