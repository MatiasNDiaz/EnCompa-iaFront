import { AdminSkeleton, HeaderSkeleton, RowsSkeleton } from "@/components/admin/admin-skeletons";

/** Novedades: título con "Nueva novedad" y la lista. */
export default function Loading() {
  return (
    <AdminSkeleton label="las novedades">
      <HeaderSkeleton actions={1} />
      <RowsSkeleton rows={3} tall />
    </AdminSkeleton>
  );
}
