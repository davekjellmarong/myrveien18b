"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle, Circle, Camera, ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";
import { colorClass } from "@/app/innstillinger/page";

interface Task {
  id: number;
  title: string;
  category: string;
  priority: string;
  status: string;
  notes?: string | null;
  room?: { id: number; name: string } | null;
  photos?: { id: number }[];
  shoppingItems?: { id: number }[];
}

interface Room {
  id: number;
  name: string;
  floor: number;
}

interface Category {
  id: number;
  slug: string;
  label: string;
  color: string;
}

interface TaskCardProps {
  task: Task;
  rooms?: Room[];
  categories?: Category[];
  onStatusChange?: (id: number, status: string) => void;
  onRoomChange?: (id: number, room: { id: number; name: string } | null) => void;
}

export const categoryColors: Record<string, string> = {
  strøm: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  bygg: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  male: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  småting: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  kjøp: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  rydding: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
};

export const priorityColors: Record<string, string> = {
  høy: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  middels: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  lav: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

export const categoryLabels: Record<string, string> = {
  strøm: "Strøm",
  bygg: "Bygg",
  male: "Male",
  småting: "Småting",
  kjøp: "Kjøp",
  rydding: "Rydding",
};

export const priorityLabels: Record<string, string> = {
  høy: "Høy",
  middels: "Middels",
  lav: "Lav",
};

export default function TaskCard({ task, rooms, categories, onStatusChange, onRoomChange }: TaskCardProps) {
  const [status, setStatus] = useState(task.status);
  const [room, setRoom] = useState(task.room);
  const [loading, setLoading] = useState(false);
  const [changingRoom, setChangingRoom] = useState(false);

  const handleRoomChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const roomId = e.target.value;
    const prevRoom = room;
    const newRoom = roomId ? (rooms?.find((r) => String(r.id) === roomId) ?? null) : null;
    setRoom(newRoom);
    setChangingRoom(true);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId: roomId || null }),
      });
      if (!res.ok) throw new Error();
      onRoomChange?.(task.id, newRoom);
      toast.success("Rom oppdatert");
    } catch {
      setRoom(prevRoom);
      toast.error("Kunne ikke oppdatere rom");
    } finally {
      setChangingRoom(false);
    }
  };

  const toggleDone = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const newStatus = status === "ferdig" ? "ikke_startet" : "ferdig";
    const prevStatus = status;
    setStatus(newStatus);
    setLoading(true);

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      onStatusChange?.(task.id, newStatus);
      toast.success(newStatus === "ferdig" ? "Oppgave ferdig!" : "Oppgave gjenåpnet");
    } catch {
      setStatus(prevStatus);
      toast.error("Kunne ikke oppdatere oppgave");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Link href={`/oppgaver/${task.id}`}>
      <div
        className={`rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 hover:shadow-md transition-shadow cursor-pointer ${
          status === "ferdig" ? "opacity-60" : ""
        }`}
      >
        <div className="flex items-start gap-3">
          <button
            onClick={toggleDone}
            disabled={loading}
            className="mt-0.5 flex-shrink-0 text-gray-400 hover:text-blue-500 transition-colors"
          >
            {status === "ferdig" ? (
              <CheckCircle size={22} className="text-green-500" />
            ) : (
              <Circle size={22} />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3
                className={`font-medium text-gray-900 dark:text-gray-100 leading-tight ${
                  status === "ferdig" ? "line-through text-gray-400" : ""
                }`}
              >
                {task.title}
              </h3>
              <div className="flex gap-1 flex-shrink-0">
                {(task.photos?.length ?? 0) > 0 && (
                  <Camera size={14} className="text-gray-400 mt-0.5" />
                )}
                {(task.shoppingItems?.length ?? 0) > 0 && (
                  <ShoppingCart size={14} className="text-gray-400 mt-0.5" />
                )}
              </div>
            </div>

            {rooms ? (
              <div className="mt-0.5" onClick={(e) => e.preventDefault()}>
                <select
                  value={room ? String(room.id) : ""}
                  onChange={handleRoomChange}
                  disabled={changingRoom}
                  className="text-xs text-gray-500 dark:text-gray-400 bg-transparent border-none outline-none cursor-pointer hover:text-blue-500 dark:hover:text-blue-400 disabled:opacity-50 max-w-[160px]"
                >
                  <option value="">Intet rom</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={String(r.id)}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : room ? (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{room.name}</p>
            ) : null}

            <div className="flex flex-wrap gap-1 mt-2">
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  categories
                    ? colorClass(categories.find((c) => c.slug === task.category)?.color ?? "gray")
                    : (categoryColors[task.category] ?? "bg-gray-100 text-gray-800")
                }`}
              >
                {categories
                  ? (categories.find((c) => c.slug === task.category)?.label ?? task.category)
                  : (categoryLabels[task.category] ?? task.category)}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  priorityColors[task.priority] ?? "bg-gray-100 text-gray-800"
                }`}
              >
                {priorityLabels[task.priority] ?? task.priority}
              </span>
            </div>

            {task.notes && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-2">
                {task.notes}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
