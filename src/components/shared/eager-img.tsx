"use client";

import type { ComponentProps } from "react";

/**
 * `<img>` con prioridad (la foto principal de cada página), dibujado desde un componente
 * cliente. Es la misma etiqueta; la diferencia es de carga: un `<img>` sin lazy dentro de
 * un Server Component hace que React agregue un `preload` de la foto al payload de la
 * página, y Next baja ese payload al PRECARGAR los links. Así el inicio descargaba los
 * banners de Galería, Equipo, etc. sin que nadie los viera (Prompt 21). Desde acá, la
 * precarga sale solo en el HTML de la propia página.
 */
export function EagerImg(props: ComponentProps<"img">) {
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- alt viene en props
  return <img {...props} />;
}
