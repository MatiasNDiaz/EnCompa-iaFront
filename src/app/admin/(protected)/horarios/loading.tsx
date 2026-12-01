import {
  AdminSkeleton,
  Bone,
  CardSkeleton,
  HeaderSkeleton,
} from "@/components/admin/admin-skeletons";

/** Horarios: los 7 días de la semana y los días especiales. */
export default function Loading() {
  return (
    <AdminSkeleton label="los horarios">
      <HeaderSkeleton />
      <CardSkeleton className="mb-8">
        <Bone className="mb-6 h-6 w-48" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="flex items-center gap-4 rounded-2xl border border-caramel/20 p-4">
              <Bone className="h-4 w-20" />
              <Bone className="ml-auto h-10 w-40 rounded-xl" />
            </div>
          ))}
        </div>
        <Bone className="mt-6 h-12 w-40 rounded-xl" />
      </CardSkeleton>
      <CardSkeleton>
        <Bone className="mb-4 h-6 w-40" />
        <Bone className="h-3 w-2/3" />
        <Bone className="mt-6 h-12 w-48 rounded-xl" />
      </CardSkeleton>
    </AdminSkeleton>
  );
}
