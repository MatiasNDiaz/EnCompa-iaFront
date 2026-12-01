import { AdminSkeleton, HeaderSkeleton, RowsSkeleton } from "@/components/admin/admin-skeletons";

/** Ayuda: el manual del panel. */
export default function Loading() {
  return (
    <AdminSkeleton label="la ayuda">
      <HeaderSkeleton />
      <RowsSkeleton rows={6} />
    </AdminSkeleton>
  );
}
