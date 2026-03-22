import { prisma } from "@/lib/prisma";
import FloorPlan from "@/components/FloorPlan";

export default async function PlantegningPage() {
  const rooms = await prisma.room.findMany({
    include: {
      tasks: true,
    },
    orderBy: [{ floor: "asc" }, { name: "asc" }],
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Plantegning
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Trykk på et rom for å se oppgaver
        </p>
      </div>
      <FloorPlan rooms={rooms} />
    </div>
  );
}
