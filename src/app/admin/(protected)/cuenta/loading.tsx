import {
  AdminSkeleton,
  Bone,
  CardSkeleton,
  HeaderSkeleton,
} from "@/components/admin/admin-skeletons";

/** Mi cuenta: los datos del acceso y el cambio de contraseña. */
export default function Loading() {
  return (
    <AdminSkeleton label="tu cuenta">
      <HeaderSkeleton />
      <div className="flex flex-col gap-6">
        <CardSkeleton className="flex flex-col gap-3">
          <Bone className="h-6 w-40" />
          <Bone className="h-4 w-64" />
        </CardSkeleton>
        <CardSkeleton className="flex flex-col gap-4">
          <Bone className="h-6 w-52" />
          <Bone className="h-12 w-full max-w-md rounded-xl" />
          <Bone className="h-12 w-full max-w-md rounded-xl" />
          <Bone className="h-12 w-40 rounded-xl" />
        </CardSkeleton>
      </div>
    </AdminSkeleton>
  );
}
