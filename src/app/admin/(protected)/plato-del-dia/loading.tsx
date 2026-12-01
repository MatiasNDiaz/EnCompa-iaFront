import {
  AdminSkeleton,
  Bone,
  CardSkeleton,
  HeaderSkeleton,
} from "@/components/admin/admin-skeletons";

/** Plato del día: las 3 tarjetas (Mañana, Mediodía, Tarde/Noche). */
export default function Loading() {
  return (
    <AdminSkeleton label="el plato del día">
      <HeaderSkeleton />
      <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
        {[0, 1, 2].map((i) => (
          <CardSkeleton key={i} className="flex flex-col gap-4 p-0 sm:p-0">
            <Bone className="aspect-[4/3] w-full rounded-t-3xl rounded-b-none" />
            <div className="flex flex-col gap-3 px-6 pb-6">
              <Bone className="h-3 w-20" />
              <Bone className="h-6 w-3/4" />
              <Bone className="h-3 w-full" />
              <div className="mt-2 flex gap-2">
                <Bone className="h-11 w-24 rounded-xl" />
                <Bone className="h-11 w-28 rounded-xl" />
              </div>
            </div>
          </CardSkeleton>
        ))}
      </div>
    </AdminSkeleton>
  );
}
