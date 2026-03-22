"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Task {
  id: number;
  title: string;
  priority: string;
  status: string;
  category: string;
  roomId: number | null;
}

interface Room {
  id: number;
  name: string;
  floor: number;
}

const priorityDot: Record<string, string> = {
  høy:     "bg-red-500",
  middels: "bg-amber-400",
  lav:     "bg-gray-300 dark:bg-gray-600",
};

const priorityChip: Record<string, string> = {
  høy:     "bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800",
  middels: "bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800",
  lav:     "bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700",
};

type FilterPriority = "alle" | "høy" | "middels" | "lav";
type FilterStatus  = "uferdig" | "alle";

export default function OversiktPage() {
  const [tasks, setTasks]   = useState<Task[]>([]);
  const [rooms, setRooms]   = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterPriority, setFilterPriority] = useState<FilterPriority>("alle");
  const [filterStatus, setFilterStatus]     = useState<FilterStatus>("uferdig");
  const [floorTab, setFloorTab] = useState<1 | 2 | 0>(0); // 0 = alle

  useEffect(() => {
    Promise.all([
      fetch("/api/tasks").then((r) => r.json()),
      fetch("/api/rooms").then((r) => r.json()),
    ])
      .then(([t, r]) => { setTasks(t); setRooms(r); })
      .finally(() => setLoading(false));
  }, []);

  const visibleTasks = tasks.filter((t) => {
    if (filterStatus === "uferdig" && t.status === "ferdig") return false;
    if (filterPriority !== "alle" && t.priority !== filterPriority) return false;
    return true;
  });

  const visibleRooms = rooms.filter((r) =>
    floorTab === 0 ? true : r.floor === floorTab
  );

  // Tasks with no room
  const noRoomTasks = visibleTasks.filter((t) => !t.roomId);

  const tasksForRoom = (roomId: number) =>
    visibleTasks.filter((t) => t.roomId === roomId);

  const totalUferdig = tasks.filter((t) => t.status !== "ferdig").length;
  const totalHøy     = tasks.filter((t) => t.priority === "høy" && t.status !== "ferdig").length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Romsoversikt</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          {totalUferdig} uferdig · {totalHøy} høy prioritet
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2">
        {/* Floor tabs */}
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-xs font-medium">
          {([0, 1, 2] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFloorTab(f)}
              className={`px-3 h-8 transition-colors ${
                floorTab === f
                  ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900"
                  : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400"
              }`}
            >
              {f === 0 ? "Alle" : `${f}. etasje`}
            </button>
          ))}
        </div>

        {/* Priority filter */}
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-xs font-medium">
          {(["alle", "høy", "middels", "lav"] as FilterPriority[]).map((p) => (
            <button
              key={p}
              onClick={() => setFilterPriority(p)}
              className={`px-3 h-8 flex items-center gap-1.5 transition-colors ${
                filterPriority === p
                  ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900"
                  : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400"
              }`}
            >
              {p !== "alle" && (
                <span className={`w-2 h-2 rounded-full ${priorityDot[p]}`} />
              )}
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        {/* Status toggle */}
        <button
          onClick={() => setFilterStatus(filterStatus === "uferdig" ? "alle" : "uferdig")}
          className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${
            filterStatus === "alle"
              ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 border-gray-900 dark:border-gray-100"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700"
          }`}
        >
          {filterStatus === "uferdig" ? "Viser uferdig" : "Viser alle"}
        </button>
      </div>

      {/* Legend */}
      <div className="flex gap-3 text-xs text-gray-500 dark:text-gray-400">
        {["høy", "middels", "lav"].map((p) => (
          <span key={p} className="flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full ${priorityDot[p]}`} />
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </span>
        ))}
      </div>

      {/* Room grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleRooms.map((room) => {
            const roomTasks = tasksForRoom(room.id);
            const høyCount = roomTasks.filter((t) => t.priority === "høy").length;
            return (
              <Link key={room.id} href={`/rom/${room.id}`}>
                <div className={`rounded-xl border p-4 h-full hover:shadow-md transition-shadow cursor-pointer ${
                  høyCount > 0
                    ? "border-red-200 dark:border-red-900 bg-red-50/30 dark:bg-red-950/20"
                    : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                }`}>
                  {/* Room header */}
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {room.name}
                      </h2>
                      <p className="text-xs text-gray-400">{room.floor}. etasje</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {["høy", "middels", "lav"].map((p) => {
                        const n = roomTasks.filter((t) => t.priority === p).length;
                        if (!n) return null;
                        return (
                          <span key={p} className="flex items-center gap-0.5 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                            <span className={`w-2 h-2 rounded-full ${priorityDot[p]}`} />
                            {n}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Task chips */}
                  {roomTasks.length === 0 ? (
                    <p className="text-xs text-gray-300 dark:text-gray-600 italic">Ingen oppgaver</p>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {roomTasks.map((task) => (
                        <span
                          key={task.id}
                          className={`text-[11px] px-2 py-0.5 rounded-full leading-tight ${priorityChip[task.priority]}`}
                        >
                          {task.title}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}

          {/* No-room tasks */}
          {noRoomTasks.length > 0 && floorTab === 0 && (
            <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400">Uten rom</h2>
                <span className="text-xs text-gray-400">{noRoomTasks.length}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {noRoomTasks.map((task) => (
                  <Link key={task.id} href={`/oppgaver/${task.id}`}>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full leading-tight ${priorityChip[task.priority]}`}>
                      {task.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
