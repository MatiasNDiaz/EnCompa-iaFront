import { AdminSkeleton, HeaderSkeleton, RowsSkeleton } from "@/components/admin/admin-skeletons";

/** Una sección de la carta: su encabezado y la lista de productos. */
export default function Loading() {
  return (
    <AdminSkeleton label="la sección">
      <HeaderSkeleton actions={1} />
      <RowsSkeleton rows={6} />
    </AdminSkeleton>
  );
}
