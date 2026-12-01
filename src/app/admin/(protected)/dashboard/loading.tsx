import {
  AdminSkeleton,
  Bone,
  CardSkeleton,
  HeaderSkeleton,
} from "@/components/admin/admin-skeletons";

/** Inicio: saludo, 3 accesos rápidos y el resumen de la carta y del plato del día. */
export default function Loading() {
  return (
    <AdminSkeleton label="el inicio">
      <HeaderSkeleton />
      <div className="mb-12 grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <CardSkeleton key={i} className="flex items-center gap-4 p-5 md:flex-col md:items-start md:p-6">
            <Bone className="size-13 shrink-0 rounded-full md:mb-5" />
            <div className="flex w-full flex-col gap-2">
              <Bone className="h-6 w-2/3" />
              <Bone className="h-3 w-full" />
            </div>
          </CardSkeleton>
        ))}
      </div>
      <Bone className="mb-6 h-7 w-56" />
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((i) => (
          <CardSkeleton key={i} className="flex flex-col gap-3">
            <Bone className="h-5 w-1/2" />
            <Bone className="h-3 w-full" />
            <Bone className="h-3 w-4/5" />
          </CardSkeleton>
        ))}
      </div>
    </AdminSkeleton>
  );
}
