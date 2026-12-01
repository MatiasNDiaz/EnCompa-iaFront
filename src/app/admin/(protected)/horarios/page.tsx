import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { WeeklyHoursForm } from "@/features/admin/hours/components/weekly-hours-form";
import { getAdminHours } from "@/features/admin/hours/queries";
import { weekFromStored } from "@/features/admin/hours/schemas";

export const metadata: Metadata = { title: "Horarios" };

export default async function AdminHoursPage() {
  const { hours } = await getAdminHours();

  return (
    <>
      <AdminPageHeader
        eyebrow="Horarios"
        title="Horarios"
        description="El horario de cada día de la semana. Se ve en Ubicación y en el pie de la web, con la hora de Córdoba. Para avisar un día distinto (un feriado, un evento), publicá una novedad."
      />

      <section aria-labelledby="horario-semana">
        <h2 id="horario-semana" className="font-serif text-[2rem] leading-tight">
          Horario de la semana
        </h2>
        <p className="mt-1 mb-6 max-w-xl text-[0.95rem] text-muted-foreground">
          Un horario por día: a qué hora abre y a qué hora cierra. Si cierra después de medianoche,
          marcá «Cierra al día siguiente».
        </p>
        <WeeklyHoursForm initial={weekFromStored(hours)} />
      </section>
    </>
  );
}
