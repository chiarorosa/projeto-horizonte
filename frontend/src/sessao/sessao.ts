import { create } from "zustand";

export type Usuario = { id: string; nome: string; email: string; perfil: string };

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
