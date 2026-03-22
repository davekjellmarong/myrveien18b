"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import TaskCard from "@/components/TaskCard";
import PhotoUpload from "@/components/PhotoUpload";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft } from "lucide-react";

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

interface Photo {
  id: number;
  url: string;
  caption?: string | null;
}

interface Room {
  id: number;
  name: string;
  floor: number;
  description?: string | null;
  tasks: Task[];
  photos: Photo[];
}

export default function RomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/rooms").then((r) => r.json()),
      fetch(`/api/tasks?roomId=${id}`).then((r) => r.json()),
      fetch(`/api/photos?roomId=${id}`).then((r) => r.json()),
    ]).then(([rooms, tasks, photos]) => {
      const roomData = rooms.find((r: Room) => String(r.id) === id);
      if (roomData) {
        setRoom({ ...roomData, tasks, photos });
      }
      setLoading(false);
    });
  }, [id]);

  const handleStatusChange = (taskId: number, status: string) => {
    if (!room) return;
    setRoom({
      ...room,
      tasks: room.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    });
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <div className="h-8 bg-gray-100 dark:bg-gray-800 rounded animate-pulse w-32" />
        <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <p className="text-gray-500">Rom ikke funnet</p>
      </div>
    );
  }

  const totalTasks = room.tasks.length;
  const doneTasks = room.tasks.filter((t) => t.status === "ferdig").length;
  const progress = totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0;

  const tasksByPriority = {
    høy: room.tasks.filter((t) => t.priority === "høy" && t.status !== "ferdig"),
    middels: room.tasks.filter((t) => t.priority === "middels" && t.status !== "ferdig"),
    lav: room.tasks.filter((t) => t.priority === "lav" && t.status !== "ferdig"),
    ferdig: room.tasks.filter((t) => t.status === "ferdig"),
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {room.name}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {room.floor}. etasje{room.description ? ` · ${room.description}` : ""}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">Fremgang</span>
          <span className="font-medium text-gray-900 dark:text-gray-100">
            {doneTasks}/{totalTasks} oppgaver
          </span>
        </div>
        <Progress value={progress} className="h-3" />
      </div>

      {/* Tasks by priority */}
      {tasksByPriority.høy.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2">
            Høy prioritet ({tasksByPriority.høy.length})
          </h2>
          <div className="space-y-2">
            {tasksByPriority.høy.map((task) => (
              <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} />
            ))}
          </div>
        </div>
      )}

      {tasksByPriority.middels.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-amber-600 dark:text-amber-400 mb-2">
            Middels prioritet ({tasksByPriority.middels.length})
          </h2>
          <div className="space-y-2">
            {tasksByPriority.middels.map((task) => (
              <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} />
            ))}
          </div>
        </div>
      )}

      {tasksByPriority.lav.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">
            Lav prioritet ({tasksByPriority.lav.length})
          </h2>
          <div className="space-y-2">
            {tasksByPriority.lav.map((task) => (
              <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} />
            ))}
          </div>
        </div>
      )}

      {tasksByPriority.ferdig.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-green-600 dark:text-green-400 mb-2">
            Ferdig ({tasksByPriority.ferdig.length})
          </h2>
          <div className="space-y-2">
            {tasksByPriority.ferdig.map((task) => (
              <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} />
            ))}
          </div>
        </div>
      )}

      {totalTasks === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 dark:text-gray-500">Ingen oppgaver i dette rommet</p>
        </div>
      )}

      {/* Room photos */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Rombilder
        </h2>
        <PhotoUpload
          roomId={room.id}
          photos={room.photos}
          onPhotosChange={(photos) => setRoom({ ...room, photos })}
        />
      </div>
    </div>
  );
}
