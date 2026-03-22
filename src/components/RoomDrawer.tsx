"use client";

import { useState } from "react";
import Link from "next/link";
import { X, CheckCircle, Circle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Task {
  id: number;
  title: string;
  category: string;
  priority: string;
  status: string;
}

interface Room {
  id: number;
  name: string;
  floor: number;
  tasks: Task[];
}

interface RoomDrawerProps {
  room: Room | null;
  onClose: () => void;
}

const categoryLabels: Record<string, string> = {
  strøm: "Strøm",
  bygg: "Bygg",
  male: "Male",
  småting: "Småting",
  kjøp: "Kjøp",
  rydding: "Rydding",
};

const priorityColors: Record<string, string> = {
  høy: "text-red-600 dark:text-red-400",
  middels: "text-amber-600 dark:text-amber-400",
  lav: "text-gray-500 dark:text-gray-400",
};

export default function RoomDrawer({ room, onClose }: RoomDrawerProps) {
  if (!room) return null;

  const doneTasks = room.tasks.filter((t) => t.status === "ferdig").length;
  const totalTasks = room.tasks.length;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      <div className="relative w-full sm:max-w-md bg-white dark:bg-gray-900 rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {room.name}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {doneTasks}/{totalTasks} oppgaver ferdig
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Task list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {totalTasks === 0 ? (
            <p className="text-center text-gray-400 dark:text-gray-500 py-8">
              Ingen oppgaver i dette rommet
            </p>
          ) : (
            room.tasks.map((task) => (
              <Link
                key={task.id}
                href={`/oppgaver/${task.id}`}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                onClick={onClose}
              >
                {task.status === "ferdig" ? (
                  <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                ) : (
                  <Circle size={18} className="text-gray-300 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium truncate ${
                      task.status === "ferdig"
                        ? "line-through text-gray-400"
                        : "text-gray-900 dark:text-gray-100"
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-xs text-gray-500">
                      {categoryLabels[task.category] ?? task.category}
                    </span>
                    <span
                      className={`text-xs font-medium ${priorityColors[task.priority] ?? ""}`}
                    >
                      · {task.priority}
                    </span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
              </Link>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <Link href={`/rom/${room.id}`} onClick={onClose}>
            <Button className="w-full">Se romoversikt</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
