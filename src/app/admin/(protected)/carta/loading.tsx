import {
  AdminSkeleton,
  Bone,
  HeaderSkeleton,
  RowsSkeleton,
} from "@/components/admin/admin-skeletons";

/** Carta: título con 2 botones, buscador, filtros y la lista de secciones. */
export default function Loading() {
  return (
    <AdminSkeleton label="la carta">
      <HeaderSkeleton actions={2} />
      <Bone className="mb-4 h-13 w-full rounded-2xl" />
      <div className="mb-8 flex flex-wrap gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Bone key={i} className="h-11 w-28 rounded-full" />
        ))}
      </div>
      <RowsSkeleton rows={8} tall />
    </AdminSkeleton>
  );
}
