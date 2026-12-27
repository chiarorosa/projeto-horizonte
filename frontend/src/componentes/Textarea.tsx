import type { ComponentProps } from "react";

type Props = ComponentProps<"textarea"> & { erro?: boolean };

// Mesmas cores e foco do Campo; a altura cresce com o texto e o usuário pode puxar para baixo.
const BASE =
  "min-h-28 w-full resize-y rounded-lg border bg-input p-4 text-small text-text placeholder:text-muted focus:outline-none focus:ring-1 " +
  "disabled:cursor-not-allowed disabled:border-line disabled:bg-line";

export function Textarea({ erro = false, className = "", ...props }: Props) {
  const estado = erro ? "border-error focus:ring-error" : "border-line focus:border-brand focus:ring-brand";
  return <textarea aria-invalid={erro || undefined} className={`${BASE} ${estado} ${className}`} {...props} />;
}
