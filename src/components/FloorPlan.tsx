"use client";

import { useState } from "react";
import RoomDrawer from "./RoomDrawer";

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

interface RoomShape {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const floor1Rooms: RoomShape[] = [
  { name: "Stue", x: 10, y: 10, w: 220, h: 200 },
  { name: "Spisestue", x: 10, y: 215, w: 220, h: 120 },
  { name: "Kjøkken", x: 10, y: 340, w: 160, h: 160 },
  { name: "Terrasse", x: 240, y: 10, w: 250, h: 190 },
  { name: "Rom (lekerom/kontor)", x: 240, y: 210, w: 150, h: 150 },
  { name: "WC/Bad", x: 395, y: 210, w: 95, h: 150 },
  { name: "Entré", x: 175, y: 400, w: 110, h: 80 },
  { name: "Gang", x: 240, y: 365, w: 120, h: 80 },
];

const floor2Rooms: RoomShape[] = [
  { name: "Soverom Daweli", x: 10, y: 10, w: 220, h: 200 },
  { name: "Soverom kids", x: 240, y: 10, w: 250, h: 180 },
  { name: "Bad", x: 10, y: 220, w: 160, h: 140 },
  { name: "Gang 2. etasje", x: 180, y: 220, w: 150, h: 140 },
  { name: "Lekerom/Kontor", x: 340, y: 220, w: 150, h: 140 },
  { name: "Soverom Daweli", x: 10, y: 365, w: 490, h: 120 },
];

function getRoomColor(room: Room | undefined): string {
  if (!room || room.tasks.length === 0) return "#9ca3af"; // gray - no tasks

  const hasBlocker = room.tasks.some(
    (t) => t.priority === "høy" && t.status !== "ferdig"
  );
  if (hasBlocker) return "#ef4444"; // red - urgent

  const hasInProgress = room.tasks.some((t) => t.status === "pågår");
  if (hasInProgress) return "#f59e0b"; // amber - in progress

  const allDone = room.tasks.every((t) => t.status === "ferdig");
  if (allDone) return "#22c55e"; // green - all done

  return "#f59e0b"; // amber - has pending tasks
}

function getRemainingCount(room: Room | undefined): number {
  if (!room) return 0;
  return room.tasks.filter((t) => t.status !== "ferdig").length;
}

interface FloorPlanProps {
  rooms: Room[];
}

export default function FloorPlan({ rooms }: FloorPlanProps) {
  const [floor, setFloor] = useState<1 | 2>(1);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const floorRooms = floor === 1 ? floor1Rooms : floor2Rooms;
  const viewBox = floor === 1 ? "0 0 500 600" : "0 0 500 520";

  const findRoom = (shapeName: string): Room | undefined => {
    return rooms.find(
      (r) =>
        r.floor === floor &&
        (r.name === shapeName ||
          shapeName.includes(r.name) ||
          r.name.includes(shapeName.split(" ")[0]))
    );
  };

  const handleRoomClick = (shapeName: string) => {
    const room = findRoom(shapeName);
    if (room) setSelectedRoom(room);
  };

  return (
    <div className="space-y-4">
      {/* Floor toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setFloor(1)}
          className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-colors ${
            floor === 1
              ? "bg-blue-600 text-white"
              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          }`}
        >
          1. etasje
        </button>
        <button
          onClick={() => setFloor(2)}
          className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-colors ${
            floor === 2
              ? "bg-blue-600 text-white"
              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          }`}
        >
          2. etasje
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-red-500" />
          <span className="text-gray-600 dark:text-gray-400">Haster</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-amber-500" />
          <span className="text-gray-600 dark:text-gray-400">Pågår/Venter</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-green-500" />
          <span className="text-gray-600 dark:text-gray-400">Ferdig</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-gray-400" />
          <span className="text-gray-600 dark:text-gray-400">Ingen oppgaver</span>
        </div>
      </div>

      {/* SVG Floor Plan */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-2 overflow-auto">
        <svg
          viewBox={viewBox}
          className="w-full max-w-full"
          style={{ minWidth: 300 }}
        >
          {floorRooms.map((shape, i) => {
            const room = findRoom(shape.name);
            const color = getRoomColor(room);
            const remaining = getRemainingCount(room);
            const cx = shape.x + shape.w / 2;
            const cy = shape.y + shape.h / 2;

            return (
              <g
                key={`${shape.name}-${i}`}
                onClick={() => handleRoomClick(shape.name)}
                className="cursor-pointer"
              >
                <rect
                  x={shape.x}
                  y={shape.y}
                  width={shape.w}
                  height={shape.h}
                  fill={color}
                  fillOpacity={0.25}
                  stroke={color}
                  strokeWidth={2}
                  rx={4}
                  className="hover:fill-opacity-40 transition-all"
                />
                <text
                  x={cx}
                  y={cy - (remaining > 0 ? 10 : 0)}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={Math.min(shape.w, shape.h) > 100 ? 12 : 9}
                  fill="#1f2937"
                  fontWeight="500"
                  className="select-none dark:fill-gray-100"
                  style={{ pointerEvents: "none" }}
                >
                  {shape.name.split(" ").length > 2 && shape.w < 120
                    ? shape.name.split(" ").slice(0, 2).join(" ")
                    : shape.name}
                </text>
                {remaining > 0 && (
                  <>
                    <circle
                      cx={cx}
                      cy={cy + 14}
                      r={10}
                      fill={color}
                      fillOpacity={0.9}
                      style={{ pointerEvents: "none" }}
                    />
                    <text
                      x={cx}
                      y={cy + 14}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={9}
                      fill="white"
                      fontWeight="700"
                      style={{ pointerEvents: "none" }}
                    >
                      {remaining}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <RoomDrawer
        room={selectedRoom}
        onClose={() => setSelectedRoom(null)}
      />
    </div>
  );
}
