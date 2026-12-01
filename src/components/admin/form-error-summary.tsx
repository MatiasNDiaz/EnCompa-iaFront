import { CircleAlert } from "lucide-react";
import type { FieldErrors } from "react-hook-form";

/**
 * Resumen arriba del formulario cuando se intenta guardar con errores (Prompt 18, 3.1).
 * Cada error sigue además junto a su campo, y React Hook Form pone el foco en el primero.
 * Solo aparece después de un intento de guardar (`submitCount`), nunca mientras se escribe.
 */
export function FormErrorSummary({
  errors,
  submitCount,
}: {
  errors: FieldErrors;
  submitCount: number;
}) {
  const count = Object.keys(errors).length;
  if (submitCount === 0 || count === 0) return null;
  return (
    <p
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {count === 1
        ? "Hay un dato para revisar. Está marcado en rojo."
        : `Hay ${count} datos para revisar. Están marcados en rojo.`}
    </p>
  );
}
