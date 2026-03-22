"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import toast from "react-hot-toast";

interface Room {
  id: number;
  name: string;
  floor: number;
  description: string | null;
  tasks: { id: number }[];
}

export default function RomPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState({ name: "", floor: 1, description: "" });
  const [showNew, setShowNew] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: "", floor: 1, description: "" });
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/rooms")
      .then((r) => r.json())
      .then(setRooms)
      .catch(() => toast.error("Kunne ikke laste rom"))
      .finally(() => setLoading(false));
  }, []);

  const startEdit = (room: Room) => {
    setEditingId(room.id);
    setEditValues({ name: room.name, floor: room.floor, description: room.description ?? "" });
  };

  const saveEdit = async (id: number) => {
    try {
      const res = await fetch(`/api/rooms/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editValues),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, ...updated } : r)));
      setEditingId(null);
      toast.success("Rom oppdatert");
    } catch {
      toast.error("Kunne ikke oppdatere rom");
    }
  };

  const deleteRoom = async (id: number) => {
    try {
      const res = await fetch(`/api/rooms/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setRooms((prev) => prev.filter((r) => r.id !== id));
      setDeletingId(null);
      toast.success("Rom slettet");
    } catch {
      toast.error("Kunne ikke slette rom");
    }
  };

  const createRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRoom),
      });
      if (!res.ok) throw new Error();
      const created = await res.json();
      setRooms((prev) => [...prev, { ...created, tasks: [] }]);
      setShowNew(false);
      setNewRoom({ name: "", floor: 1, description: "" });
      toast.success("Rom opprettet");
    } catch {
      toast.error("Kunne ikke opprette rom");
    }
  };

  const inputClass =
    "h-8 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500";

  const floor1 = rooms.filter((r) => r.floor === 1);
  const floor2 = rooms.filter((r) => r.floor === 2);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Rom</h1>
        <button
          onClick={() => setShowNew(true)}
          className="h-8 px-3 flex items-center gap-1 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus size={15} /> Nytt rom
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {[{ label: "1. etasje", items: floor1 }, { label: "2. etasje", items: floor2 }].map(
            ({ label, items }) => (
              <div key={label}>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                  {label}
                </p>
                <div className="space-y-2">
                  {items.map((room) =>
                    editingId === room.id ? (
                      <div
                        key={room.id}
                        className="rounded-xl border border-blue-300 dark:border-blue-700 bg-white dark:bg-gray-800 p-3 space-y-2"
                      >
                        <div className="flex gap-2">
                          <input
                            autoFocus
                            value={editValues.name}
                            onChange={(e) => setEditValues({ ...editValues, name: e.target.value })}
                            className={`${inputClass} flex-1`}
                            placeholder="Romnavn"
                          />
                          <select
                            value={editValues.floor}
                            onChange={(e) =>
                              setEditValues({ ...editValues, floor: parseInt(e.target.value) })
                            }
                            className={`${inputClass} w-24`}
                          >
                            <option value={1}>1. etasje</option>
                            <option value={2}>2. etasje</option>
                          </select>
                        </div>
                        <input
                          value={editValues.description}
                          onChange={(e) =>
                            setEditValues({ ...editValues, description: e.target.value })
                          }
                          className={`${inputClass} w-full`}
                          placeholder="Beskrivelse (valgfritt)"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(room.id)}
                            className="flex items-center gap-1 h-7 px-3 rounded-lg bg-blue-600 text-white text-xs font-medium"
                          >
                            <Check size={13} /> Lagre
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="flex items-center gap-1 h-7 px-3 rounded-lg border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400"
                          >
                            <X size={13} /> Avbryt
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        key={room.id}
                        className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {room.name}
                          </p>
                          {room.description && (
                            <p className="text-xs text-gray-400">{room.description}</p>
                          )}
                          <p className="text-xs text-gray-400">{room.tasks.length} oppgaver</p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => startEdit(room)}
                            className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950"
                          >
                            <Pencil size={15} />
                          </button>
                          {deletingId === room.id ? (
                            <div className="flex gap-1">
                              <button
                                onClick={() => deleteRoom(room.id)}
                                className="h-8 px-2 rounded-lg bg-red-500 text-white text-xs font-medium"
                              >
                                Slett
                              </button>
                              <button
                                onClick={() => setDeletingId(null)}
                                className="h-8 w-8 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 text-gray-400"
                              >
                                <X size={13} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeletingId(room.id)}
                              className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )
          )}
        </>
      )}

      {/* New room modal */}
      {showNew && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
          onClick={(e) => e.target === e.currentTarget && setShowNew(false)}
        >
          <div className="w-full sm:max-w-sm bg-white dark:bg-gray-900 rounded-t-2xl sm:rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Nytt rom</h2>
            <form onSubmit={createRoom} className="space-y-3">
              <input
                autoFocus
                value={newRoom.name}
                onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                required
                placeholder="Romnavn *"
                className="h-9 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
              <select
                value={newRoom.floor}
                onChange={(e) => setNewRoom({ ...newRoom, floor: parseInt(e.target.value) })}
                className="h-9 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 text-sm text-gray-900 dark:text-gray-100 outline-none"
              >
                <option value={1}>1. etasje</option>
                <option value={2}>2. etasje</option>
              </select>
              <input
                value={newRoom.description}
                onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                placeholder="Beskrivelse (valgfritt)"
                className="h-9 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNew(false)}
                  className="flex-1 h-9 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300"
                >
                  Avbryt
                </button>
                <button
                  type="submit"
                  className="flex-1 h-9 rounded-lg bg-blue-600 text-white text-sm font-medium"
                >
                  Opprett
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
