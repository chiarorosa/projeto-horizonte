import chatConversa from "../assets/icones/chat-conversa.svg";
import documentoSugestao from "../assets/icones/documento-sugestao.svg";
import livroSugestao from "../assets/icones/livro-sugestao.svg";

// As 3 sugestões da tela inicial (tela 18). O título é a pergunta que vai para o campo.
export const SUGESTOES = [
  { icone: documentoSugestao, pergunta: "Onde encontro o procedimento?", apoio: "Consulte a referência da atividade." },
  { icone: livroSugestao, pergunta: "Qual é meu próximo passo?", apoio: "Entenda onde está na sua trilha." },
  { icone: chatConversa, pergunta: "Quem pode me ajudar?", apoio: "Encontre os canais de apoio." },
];

type Props = {
  // Decisão do aluno: clicar numa sugestão só PREENCHE o campo; quem envia é a pessoa.
  aoEscolher: (pergunta: string) => void;
};

export function Sugestoes({ aoEscolher }: Props) {
  return (
    // Mobile-first: 1 coluna; 3 colunas (como no Figma) quando a coluna da conversa for larga (container query @2xl).
    <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-3">
      {SUGESTOES.map(({ icone, pergunta, apoio }) => (
        // <button> e não link: escolher uma sugestão não navega, só preenche o campo.
        <button
          key={pergunta}
          type="button"
          onClick={() => aoEscolher(pergunta)}
          className="flex flex-col gap-3 rounded-xl bg-input p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <img src={icone} alt="" className="size-5 shrink-0" />
          <span className="flex flex-col gap-1">
            <span className="text-label text-text">{pergunta}</span>
            <span className="text-caption text-muted">{apoio}</span>
          </span>
        </button>
      ))}
    </div>
  );
}