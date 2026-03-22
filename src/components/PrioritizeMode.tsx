"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { categoryColors, categoryLabels } from "@/components/TaskCard";

interface Task {
  id: number;
  title: string;
  category: string;
  priority: string;
  status: string;
  room?: { id: number; name: string } | null;
}

interface Props {
  initialTasks: Task[];
}

const PRIORITIES = [
  { value: "høy", label: "Høy", short: "H", color: "bg-red-500 text-white", dimColor: "bg-red-100 text-red-400 dark:bg-red-950 dark:text-red-700" },
  { value: "middels", label: "Middels", short: "M", color: "bg-amber-500 text-white", dimColor: "bg-amber-100 text-amber-400 dark:bg-amber-950 dark:text-amber-700" },
  { value: "lav", label: "Lav", short: "L", color: "bg-gray-400 text-white", dimColor: "bg-gray-100 text-gray-300 dark:bg-gray-800 dark:text-gray-600" },
];

export default function PrioritizeMode({ initialTasks }: Props) {
  const [tasks, setTasks] = useState<Task[]>(
    initialTasks.filter((t) => t.status !== "ferdig")
  );
  const [saving, setSaving] = useState<number | null>(null);

  const changePriority = async (taskId: number, newPriority: string) => {
    const prev = tasks.find((t) => t.id === taskId)?.priority;
    if (prev === newPriority) return;

    // optimistic
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, priority: newPriority } : t)));
    setSaving(taskId);

    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priority: newPriority }),
      });
      if (!res.ok) throw new Error();
      toast.success("Prioritet oppdatert");
    } catch {
      // rollback
      setTasks((cur) => cur.map((t) => (t.id === taskId ? { ...t, priority: prev! } : t)));
      toast.error("Kunne ikke oppdatere");
    } finally {
      setSaving(null);
    }
  };

  const groups = PRIORITIES.map((p) => ({
    ...p,
    tasks: tasks.filter((t) => t.priority === p.value),
  }));

  return (
    <div className="space-y-5">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Trykk på <span className="font-semibold">H</span> /{" "}
        <span className="font-semibold">M</span> /{" "}
        <span className="font-semibold">L</span> for å endre prioritet direkte.
      </p>

      {groups.map((group) => (
        <div key={group.value}>
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${group.color}`}>
              {group.label}
            </span>
            <span className="text-xs text-gray-400">{group.tasks.length} oppgaver</span>
          </div>

          {group.tasks.length === 0 ? (
            <p className="text-xs text-gray-300 dark:text-gray-600 italic pl-2">Ingen oppgaver</p>
          ) : (
            <div className="space-y-2">
              {group.tasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 transition-opacity ${
                    saving === task.id ? "opacity-50" : ""
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 leading-tight truncate">
                      {task.title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {task.room && (
                        <span className="text-xs text-gray-400">{task.room.name}</span>
                      )}
                      <span
                        className={`text-xs px-1.5 py-0 rounded-full font-medium ${
                          categoryColors[task.category] ?? "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {categoryLabels[task.category] ?? task.category}
                      </span>
                    </div>
                  </div>

                  {/* Priority buttons */}
                  <div className="flex gap-1 flex-shrink-0">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p.value}
                        disabled={saving === task.id}
                        onClick={() => changePriority(task.id, p.value)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                          task.priority === p.value ? p.color : p.dimColor
                        }`}
                      >
                        {p.short}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
