import { prisma } from "@/lib/prisma";
import Link from "next/link";
import ProgressRing from "@/components/ProgressRing";
import { AlertCircle, Clock, ShoppingCart, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const categoryColors: Record<string, string> = {
  strøm: "#eab308",
  bygg: "#f97316",
  male: "#3b82f6",
  småting: "#a855f7",
  kjøp: "#22c55e",
  rydding: "#6b7280",
};

const categoryLabels: Record<string, string> = {
  strøm: "Strøm",
  bygg: "Bygg",
  male: "Male",
  småting: "Småting",
  kjøp: "Kjøp",
  rydding: "Rydding",
};

const priorityColors: Record<string, string> = {
  høy: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  middels: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  lav: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

function getRoomStatusColor(tasks: { priority: string; status: string }[]): string {
  if (tasks.length === 0) return "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700";

  const hasUrgent = tasks.some(
    (t) => t.priority === "høy" && t.status !== "ferdig"
  );
  if (hasUrgent) return "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-900";

  const allDone = tasks.every((t) => t.status === "ferdig");
  if (allDone) return "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-900";

  return "bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-900";
}

export default async function DashboardPage() {
  const [tasks, rooms, shoppingItems] = await Promise.all([
    prisma.task.findMany({ include: { room: true } }),
    prisma.room.findMany({ include: { tasks: true }, orderBy: [{ floor: "asc" }, { name: "asc" }] }),
    prisma.shoppingItem.findMany(),
  ]);

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "ferdig").length;
  const totalProgress = totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0;

  const categories = ["strøm", "bygg", "male", "småting", "kjøp", "rydding"];
  const categoryProgress = categories.map((cat) => {
    const catTasks = tasks.filter((t) => t.category === cat);
    const catDone = catTasks.filter((t) => t.status === "ferdig").length;
    return {
      category: cat,
      total: catTasks.length,
      done: catDone,
      percentage: catTasks.length > 0 ? (catDone / catTasks.length) * 100 : 0,
    };
  }).filter((c) => c.total > 0);

  const urgentTasks = tasks.filter(
    (t) => t.priority === "høy" && t.status !== "ferdig"
  );

  const estimatedHoursRemaining = tasks
    .filter((t) => t.status !== "ferdig" && t.estimatedHours)
    .reduce((sum, t) => sum + (t.estimatedHours ?? 0), 0);

  const shoppingRemaining = shoppingItems.filter((i) => !i.bought).length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Myrveien 18b
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Oppussingsoversikt</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-900">
          <CardContent className="p-3 text-center">
            <div className="flex justify-center mb-1">
              <CheckCircle2 size={20} className="text-green-600 dark:text-green-400" />
            </div>
            <p className="text-2xl font-bold text-green-700 dark:text-green-300">{doneTasks}</p>
            <p className="text-xs text-green-600 dark:text-green-400">Ferdig</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-900">
          <CardContent className="p-3 text-center">
            <div className="flex justify-center mb-1">
              <Clock size={20} className="text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
              {estimatedHoursRemaining > 0 ? `${estimatedHoursRemaining}t` : "–"}
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400">Est. timer igjen</p>
          </CardContent>
        </Card>
        <Card className="bg-orange-50 dark:bg-orange-950 border-orange-200 dark:border-orange-900">
          <CardContent className="p-3 text-center">
            <div className="flex justify-center mb-1">
              <ShoppingCart size={20} className="text-orange-600 dark:text-orange-400" />
            </div>
            <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{shoppingRemaining}</p>
            <p className="text-xs text-orange-600 dark:text-orange-400">Ukjøpte varer</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress rings */}
      <Card>
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
            Fremgang
          </h2>
          <div className="flex flex-wrap gap-4 justify-center">
            <ProgressRing
              percentage={totalProgress}
              size={90}
              color="#3b82f6"
              label="Totalt"
              sublabel={`${doneTasks}/${totalTasks}`}
            />
            {categoryProgress.map(({ category, percentage, done, total }) => (
              <ProgressRing
                key={category}
                percentage={percentage}
                size={72}
                color={categoryColors[category] ?? "#6b7280"}
                label={categoryLabels[category] ?? category}
                sublabel={`${done}/${total}`}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Urgent tasks */}
      {urgentTasks.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle size={18} className="text-red-500" />
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
              Gjør nå ({urgentTasks.length})
            </h2>
          </div>
          <div className="space-y-2">
            {urgentTasks.map((task) => (
              <Link key={task.id} href={`/oppgaver/${task.id}`}>
                <Card className="hover:shadow-md transition-shadow border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                          {task.title}
                        </p>
                        {task.room && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {task.room.name}
                          </p>
                        )}
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-2 flex-shrink-0 ${priorityColors[task.priority] ?? ""}`}>
                        Høy
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Room cards */}
      <div>
        <h2 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-3">
          Rommene
        </h2>
        <div className="space-y-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">1. etasje</p>
          <div className="grid grid-cols-2 gap-2">
            {rooms.filter((r) => r.floor === 1).map((room) => {
              const remaining = room.tasks.filter((t) => t.status !== "ferdig").length;
              const statusColor = getRoomStatusColor(room.tasks);
              return (
                <Link key={room.id} href={`/rom/${room.id}`}>
                  <Card className={`hover:shadow-md transition-shadow border ${statusColor}`}>
                    <CardContent className="p-3">
                      <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                        {room.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {remaining > 0 ? `${remaining} gjenstår` : "Alt ferdig ✓"}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mt-4">2. etasje</p>
          <div className="grid grid-cols-2 gap-2">
            {rooms.filter((r) => r.floor === 2).map((room) => {
              const remaining = room.tasks.filter((t) => t.status !== "ferdig").length;
              const statusColor = getRoomStatusColor(room.tasks);
              return (
                <Link key={room.id} href={`/rom/${room.id}`}>
                  <Card className={`hover:shadow-md transition-shadow border ${statusColor}`}>
                    <CardContent className="p-3">
                      <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                        {room.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {remaining > 0 ? `${remaining} gjenstår` : "Alt ferdig ✓"}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
