import { useRef, useState } from "react";
import { consultar, type RespostaConsulta } from "../api/assistente";
import { mensagemDeErro } from "./mensagemDeErro";

// Uma pergunta e o que veio dela: a resposta ou a mensagem de erro (nunca os dois).
export type Troca = {
  id: number;
  pergunta: string;
  resposta?: RespostaConsulta;
  erro?: string;
};

// Estado da conversa do assistente. O backend não guarda histórico: cada pergunta é independente.
export function useConversa() {
  const [trocas, setTrocas] = useState<Troca[]>([]);
  const [carregando, setCarregando] = useState(false);
  const proximoId = useRef(1);
  // Trava síncrona: o `carregando` do estado só muda no próximo render, então dois envios
  // seguidos (duplo clique, Enter + botão) passariam os dois pela checagem.
  const emAndamento = useRef(false);

  async function enviar(pergunta: string): Promise<void> {
    const texto = pergunta.trim();
    if (texto === "" || emAndamento.current) return;

    const id = proximoId.current++;
    emAndamento.current = true;
    setTrocas((anteriores) => [...anteriores, { id, pergunta: texto }]);
    setCarregando(true);

    // Atualiza só a troca desta pergunta, sem depender de `trocas` desatualizado.
    const atualizar = (mudanca: Partial<Troca>) =>
      setTrocas((anteriores) => anteriores.map((troca) => (troca.id === id ? { ...troca, ...mudanca } : troca)));

    try {
      const resposta = await consultar(texto);
      atualizar({ resposta });
    } catch (erro) {
      atualizar({ erro: mensagemDeErro(erro) });
    } finally {
      emAndamento.current = false;
      setCarregando(false);
    }
  }

  return { trocas, carregando, enviar };
}