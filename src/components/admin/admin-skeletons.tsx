import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Skeletons del panel (Prompt 18, auditoría P2). Los usa el `loading.tsx` de cada sección:
 * al tocar la sidebar aparecen al instante con la forma real de la pantalla, en los colores
 * del panel, y el contenido llega en el mismo lugar (sin saltos). Sin animación con
 * prefers-reduced-motion. `data-admin-skeleton` lo usa la medición de navegación.
 */

/** Un bloque gris cálido que late suave. */
export function Bone({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block rounded-xl bg-caramel/15 motion-safe:animate-pulse", className)}
    />
  );
}

/** Contenedor de toda la pantalla de carga: anuncia "Cargando…" a lectores de pantalla. */
export function AdminSkeleton({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div data-admin-skeleton role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Cargando {label}…</span>
      {children}
    </div>
  );
}

/** Igual que AdminPageHeader: rótulo, título grande y bajada. */
export function HeaderSkeleton({ actions = 0 }: { actions?: number }) {
  return (
    <div className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
      <div className="w-full max-w-xl">
        <Bone className="mb-4 h-3 w-24" />
        <Bone className="h-10 w-64 md:h-13 md:w-80" />
        <Bone className="mt-4 h-4 w-full max-w-md" />
        <Bone className="mt-2 h-4 w-3/4 max-w-sm" />
      </div>
      {actions > 0 && (
        <div className="flex gap-3">
          {Array.from({ length: actions }, (_, i) => (
            <Bone key={i} className="h-12 w-40 rounded-xl" />
          ))}
        </div>
      )}
    </div>
  );
}

/** Igual que AdminCard (borde caramelo, fondo de tarjeta, sombra suave). */
export function CardSkeleton({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-caramel/25 bg-card p-6 shadow-[0_12px_32px_-24px_rgb(72_54_41/0.45)] sm:p-8",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Filas de una lista (secciones de la carta, días, novedades). */
export function RowsSkeleton({ rows, tall = false }: { rows: number; tall?: boolean }) {
  return (
    <ul className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <li
          key={i}
          className={cn(
            "flex items-center gap-4 rounded-3xl border border-caramel/25 bg-card px-5",
            tall ? "py-5" : "py-4",
          )}
        >
          <Bone className={cn("shrink-0 rounded-2xl", tall ? "size-16" : "size-12")} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Bone className="h-4 w-1/2 max-w-64" />
            <Bone className="h-3 w-1/3 max-w-40" />
          </div>
          <Bone className="h-9 w-20 shrink-0 rounded-full" />
        </li>
      ))}
    </ul>
  );
}

/** Mientras se carga un formulario del panel (se baja recién al abrirlo). */
export function FormSkeleton() {
  return (
    <div className="flex flex-col gap-5 p-6" role="status" aria-busy="true">
      <span className="sr-only">Cargando el formulario…</span>
      <Bone className="h-40 w-full rounded-2xl" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <Bone className="h-3 w-24" />
          <Bone className="h-12 w-full rounded-xl" />
        </div>
      ))}
      <Bone className="h-12 w-40 rounded-xl" />
    </div>
  );
}
