"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import "./globals.css";

/**
 * Textos propios: este archivo reemplaza a los layouts raíz, así que corre fuera del
 * NextIntlClientProvider y no puede leer messages/*.json.
 */
const TEXT = {
  es: {
    lang: "es-AR",
    body: "Tuvimos un problema al cargar la página. Probá de nuevo en unos segundos.",
    retry: "Reintentar",
  },
  en: {
    lang: "en",
    body: "We had a problem loading the page. Please try again in a few seconds.",
    retry: "Try again",
  },
};

/**
 * Último recurso: falló el layout raíz. Reemplaza todo el documento (por eso trae su
 * propio <html> y <body>) y no depende de datos ni de componentes del sitio.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname() ?? "";
  const text = /^\/en(\/|$)/.test(pathname) ? TEXT.en : TEXT.es;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang={text.lang}>
      <body className="flex min-h-dvh items-center justify-center bg-background px-4 font-sans text-foreground">
        <main className="flex max-w-md flex-col items-center gap-5 text-center">
          <h1 className="text-3xl font-semibold">En Compañía</h1>
          <p>{text.body}</p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
          >
            {text.retry}
          </button>
        </main>
      </body>
    </html>
  );
}
