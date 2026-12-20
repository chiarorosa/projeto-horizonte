import { Route, Routes } from "react-router";
import { Layout } from "./componentes/Layout";
import { RotaPorPerfil } from "./componentes/RotaPorPerfil";
import { RotaProtegida } from "./componentes/RotaProtegida";
import { Acesso } from "./paginas/Acesso";
import { Assistente } from "./paginas/Assistente";
import { Documentos } from "./paginas/Documentos";
import { EmConstrucao } from "./paginas/EmConstrucao";
import { NaoEncontrada } from "./paginas/NaoEncontrada";
import { VisaoGeral } from "./paginas/VisaoGeral";

// Rotas da aplicação. Cada tela nova entra aqui e no MENU de componentes/Layout.tsx.
export function Rotas() {
  return (
    <Routes>
      <Route path="acesso" element={<Acesso />} />
      <Route element={<RotaProtegida />}>
        <Route element={<Layout />}>
          <Route index element={<VisaoGeral />} />
          <Route path="trilha" element={<EmConstrucao titulo="Minha trilha" tela="09 · Minha trilha" />} />
          <Route path="assistente" element={<Assistente />} />
          <Route element={<RotaPorPerfil perfis={["GESTOR", "ADMIN"]} />}>
            <Route path="documentos" element={<Documentos />} />
          </Route>
          <Route path="conquistas" element={<EmConstrucao titulo="Conquistas" tela="17 · Conquistas" />} />
          <Route path="ajuda" element={<EmConstrucao titulo="Central de ajuda" tela="25 · Central de ajuda" />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Route>
    </Routes>
  );
}
