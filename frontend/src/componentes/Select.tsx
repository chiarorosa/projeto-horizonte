import type { ComponentProps } from "react";

type Props = ComponentProps<"select"> & { erro?: boolean };

// Mesmas medidas, cores e foco do Campo; a seta é a do próprio navegador.
const BASE =
  "h-12 w-full rounded-lg border bg-input px-4 text-small text-text focus:outline-none focus:ring-1 " +
  "disabled:cursor-not-allowed disabled:border-line disabled:bg-line";

export function Select({ erro = false, className = "", children, ...props }: Props) {
  const estado = erro ? "border-error focus:ring-error" : "border-line focus:border-brand focus:ring-brand";
  return (
    <select aria-invalid={erro || undefined} className={`${BASE} ${estado} ${className}`} {...props}>
      {children}
    </select>
  );
}
