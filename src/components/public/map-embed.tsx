import { cn } from "@/lib/utils";

/**
 * Mapa de Google, visible desde que se abre la página (Prompt 15): sin portada ni clic.
 * Los clientes son personas de 40 a 50 años y no tienen que adivinar que hay que tocar
 * algo para ver el mapa. `loading="lazy"`: el iframe (más de 1 MB de Maps) se pide recién
 * cuando está por entrar en pantalla, así no frena la primera carga en el celular.
 */
export function MapEmbed({
  src,
  title,
  className,
}: {
  src: string;
  title: string;
  className?: string;
}) {
  return (
    <iframe
      src={src}
      title={title}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
      className={cn("w-full rounded-2xl border border-border bg-secondary", className)}
    />
  );
}
