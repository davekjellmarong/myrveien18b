"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Image as ImageIcon } from "lucide-react";

interface Photo {
  id: number;
  url: string;
  caption?: string | null;
  room?: { id: number; name: string } | null;
  task?: { id: number; title: string } | null;
  createdAt: string;
}

interface Room {
  id: number;
  name: string;
  floor: number;
}

export default function BilderPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRoom, setFilterRoom] = useState("alle");
  const [fullscreen, setFullscreen] = useState<Photo | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/photos").then((r) => r.json()),
      fetch("/api/rooms").then((r) => r.json()),
    ]).then(([p, r]) => {
      setPhotos(p);
      setRooms(r);
      setLoading(false);
    });
  }, []);

  const filteredPhotos = photos.filter((p) => {
    if (filterRoom === "alle") return true;
    return String(p.room?.id) === filterRoom;
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <div className="flex items-center gap-3">
        <ImageIcon size={24} className="text-purple-500" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Bilder
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {filteredPhotos.length} bilder
          </p>
        </div>
      </div>

      {/* Filter */}
      <Select value={filterRoom} onValueChange={(v) => setFilterRoom(v ?? "alle")}>
        <SelectTrigger>
          <SelectValue placeholder="Filtrer etter rom" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="alle">Alle rom</SelectItem>
          {rooms.map((r) => (
            <SelectItem key={r.id} value={String(r.id)}>
              {r.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="text-center py-12">
          <ImageIcon size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
          <p className="text-gray-400 dark:text-gray-500">Ingen bilder ennå</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Last opp bilder fra oppgave- eller romsider
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {filteredPhotos.map((photo) => (
            <button
              key={photo.id}
              onClick={() => setFullscreen(photo)}
              className="relative aspect-square group overflow-hidden rounded-xl"
            >
              <Image
                src={photo.url}
                alt={photo.caption ?? "Bilde"}
                fill
                className="object-cover transition-transform group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              {(photo.room || photo.task) && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-white text-xs truncate">
                    {photo.room?.name ?? photo.task?.title}
                  </p>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen overlay */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black flex items-center justify-center"
          onClick={() => setFullscreen(null)}
        >
          <button
            className="absolute top-4 right-4 text-white bg-black/50 rounded-full p-2"
            onClick={() => setFullscreen(null)}
          >
            <X size={24} />
          </button>
          <div className="relative w-full h-full max-w-3xl max-h-[90vh] m-4">
            <Image
              src={fullscreen.url}
              alt={fullscreen.caption ?? "Bilde"}
              fill
              className="object-contain"
            />
          </div>
          {(fullscreen.room || fullscreen.task || fullscreen.caption) && (
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
              <p className="text-white font-medium">
                {fullscreen.caption ?? fullscreen.room?.name ?? fullscreen.task?.title}
              </p>
              {fullscreen.room && (
                <p className="text-gray-300 text-sm">{fullscreen.room.name}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
