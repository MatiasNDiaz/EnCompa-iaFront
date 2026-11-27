import { PullQuote } from "@/components/editorial/pull-quote";
import { SplitBleed } from "@/components/editorial/split-bleed";
import { Reveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/shared/link-button";
import type { SiteContentBlock } from "@/features/institutional/queries";

/**
 * Adelanto de la historia (reemplaza a la Esencia, que vive solo en Nosotros): los
 * dueños el día de la inauguración + la cita oficial de la historia, sobre terracota.
 */
export function HomeStory({ history }: { history?: SiteContentBlock }) {
  if (!history?.quote) return null;

  return (
    <SplitBleed source="flores" surface="terracotta" aria-labelledby="historia">
      <Reveal variant="right">
        <h2 id="historia" className="text-h2">
          Nuestra historia
        </h2>
      </Reveal>
      <PullQuote className="mt-8">{history.quote}</PullQuote>
      <Reveal delay={200}>
        <TextLink href="/nosotros" className="mt-8">
          Conocé nuestra historia
        </TextLink>
      </Reveal>
    </SplitBleed>
  );
}
