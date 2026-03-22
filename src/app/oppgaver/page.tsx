"use client";

import { useState, useEffect } from "react";
import TaskCard from "@/components/TaskCard";
import { Plus, Search, SlidersHorizontal, ArrowUpDown, Download, MapPin } from "lucide-react";
import PrioritizeMode from "@/components/PrioritizeMode";
import toast from "react-hot-toast";
import { colorClass } from "@/app/innstillinger/page";

interface Category {
  id: number;
  slug: string;
  label: string;
  color: string;
}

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

const selectClass =
  "h-8 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 text-xs text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500";

export default function OppgaverPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRoom, setFilterRoom] = useState("alle");
  const [filterCategory, setFilterCategory] = useState("alle");
  const [filterPriority, setFilterPriority] = useState("alle");
  const [filterStatus, setFilterStatus] = useState("alle");
  const [sortBy, setSortBy] = useState("priority");
  const [showFilters, setShowFilters] = useState(false);
  const [showNewTask, setShowNewTask] = useState(false);
  const [prioritizeMode, setPrioritizeMode] = useState(false);
  const [groupByRoom, setGroupByRoom] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    category: "bygg",
    priority: "middels",
    roomId: "",
    notes: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/tasks").then((r) => r.json()),
      fetch("/api/rooms").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ])
      .then(([t, r, c]) => {
        setTasks(t);
        setRooms(r);
        setCategories(c);
      })
      .catch(() => toast.error("Kunne ikke laste oppgaver"))
      .finally(() => setLoading(false));
  }, []);

  const filteredTasks = tasks
    .filter((t) => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterRoom !== "alle" && String(t.room?.id) !== filterRoom) return false;
      if (filterCategory !== "alle" && t.category !== filterCategory) return false;
      if (filterPriority !== "alle" && t.priority !== filterPriority) return false;
      if (filterStatus !== "alle" && t.status !== filterStatus) return false;
      return true;
    })
    .sort((a, b) => {
      const priorityOrder = { høy: 0, middels: 1, lav: 2 };
      if (sortBy === "priority")
        return (
          (priorityOrder[a.priority as keyof typeof priorityOrder] ?? 1) -
          (priorityOrder[b.priority as keyof typeof priorityOrder] ?? 1)
        );
      if (sortBy === "category") return a.category.localeCompare(b.category);
      if (sortBy === "room") return (a.room?.name ?? "").localeCompare(b.room?.name ?? "");
      return 0;
    });

  const handleStatusChange = (id: number, status: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const handleRoomChange = (id: number, room: { id: number; name: string } | null) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, room } : t)));
  };

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      });
      if (!res.ok) throw new Error();
      const created = await res.json();
      setTasks((prev) => [created, ...prev]);
      setShowNewTask(false);
      setNewTask({ title: "", category: "bygg", priority: "middels", roomId: "", notes: "" });
      toast.success("Oppgave opprettet");
    } catch {
      toast.error("Kunne ikke opprette oppgave");
    }
  };

  const exportJson = async () => {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `myrveien18b-oppgaver-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Eksportert!");
    } catch {
      toast.error("Eksport feilet");
    }
  };

  const doneCount = tasks.filter((t) => t.status === "ferdig").length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Oppgaver</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {doneCount}/{tasks.length} ferdig
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportJson}
            title="Eksporter JSON"
            className="h-8 w-8 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <Download size={15} />
          </button>
          <button
            onClick={() => setGroupByRoom(!groupByRoom)}
            title="Grupper etter rom"
            className={`h-8 w-8 flex items-center justify-center rounded-lg border ${
              groupByRoom
                ? "bg-green-100 dark:bg-green-950 text-green-700 border-green-300"
                : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500"
            }`}
          >
            <MapPin size={15} />
          </button>
          <button
            onClick={() => setPrioritizeMode(!prioritizeMode)}
            title="Omprioriter"
            className={`h-8 w-8 flex items-center justify-center rounded-lg border ${
              prioritizeMode
                ? "bg-violet-100 dark:bg-violet-950 text-violet-700 border-violet-300"
                : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500"
            }`}
          >
            <ArrowUpDown size={15} />
          </button>
          <button
            onClick={() => setShowNewTask(true)}
            className="h-8 px-3 flex items-center gap-1 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            <Plus size={15} /> Ny
          </button>
        </div>
      </div>

      {/* Category tabs */}
      {!prioritizeMode && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
          {[{ slug: "alle", label: "Alle", color: "gray" }, ...categories].map((cat) => {
            const count = cat.slug === "alle"
              ? tasks.filter((t) => t.status !== "ferdig").length
              : tasks.filter((t) => t.category === cat.slug && t.status !== "ferdig").length;
            const isActive = filterCategory === cat.slug;
            const cls = cat.slug === "alle"
              ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              : colorClass(cat.color);
            return (
              <button
                key={cat.slug}
                onClick={() => setFilterCategory(cat.slug)}
                className={`flex-shrink-0 flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium transition-all ${cls} ${
                  isActive ? "ring-2 ring-offset-1 ring-current" : "opacity-60"
                }`}
              >
                {cat.label}
                {count > 0 && <span className="text-[10px] font-bold opacity-70">{count}</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Prioritize mode */}
      {prioritizeMode && (
        <div className="bg-violet-50 dark:bg-violet-950 border border-violet-200 dark:border-violet-800 rounded-xl px-4 py-2.5 flex items-center justify-between">
          <p className="text-sm font-medium text-violet-700 dark:text-violet-300">Omprioriter-modus</p>
          <button onClick={() => setPrioritizeMode(false)} className="text-xs text-violet-500 underline">
            Lukk
          </button>
        </div>
      )}

      {/* Search and filters */}
      {!prioritizeMode && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Søk oppgaver..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 pl-8 pr-3 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`h-8 w-8 flex items-center justify-center rounded-lg border ${
                showFilters
                  ? "bg-blue-50 dark:bg-blue-950 text-blue-600 border-blue-300"
                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500"
              }`}
            >
              <SlidersHorizontal size={15} />
            </button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <select value={filterRoom} onChange={(e) => setFilterRoom(e.target.value)} className={selectClass}>
                <option value="alle">Alle rom</option>
                {rooms.map((r) => (
                  <option key={r.id} value={String(r.id)}>
                    {r.name}
                  </option>
                ))}
              </select>

              <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className={selectClass}>
                <option value="alle">Alle kategorier</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
              </select>

              <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className={selectClass}>
                <option value="alle">Alle prioriteter</option>
                <option value="høy">Høy</option>
                <option value="middels">Middels</option>
                <option value="lav">Lav</option>
              </select>

              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={selectClass}>
                <option value="alle">Alle statuser</option>
                <option value="ikke_startet">Ikke startet</option>
                <option value="pågår">Pågår</option>
                <option value="ferdig">Ferdig</option>
              </select>

              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={`${selectClass} col-span-2`}>
                <option value="priority">Sorter: Prioritet</option>
                <option value="category">Sorter: Kategori</option>
                <option value="room">Sorter: Rom</option>
              </select>
            </div>
          )}
        </div>
      )}

      {/* Prioritize view */}
      {prioritizeMode && !loading && <PrioritizeMode initialTasks={tasks} />}

      {/* Task list */}
      {!prioritizeMode && (
        loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 dark:text-gray-500">Ingen oppgaver funnet</p>
          </div>
        ) : groupByRoom ? (
          // Grouped by room
          (() => {
            const groups: { label: string; tasks: typeof filteredTasks }[] = [];
            const seen = new Set<string>();
            for (const task of filteredTasks) {
              const key = task.room ? String(task.room.id) : "__ingen__";
              const label = task.room?.name ?? "Uten rom";
              if (!seen.has(key)) {
                seen.add(key);
                groups.push({ label, tasks: [] });
              }
              groups.find((g) => g.label === label)!.tasks.push(task);
            }
            // sort groups by floor/name via rooms array
            groups.sort((a, b) => {
              if (a.label === "Uten rom") return 1;
              if (b.label === "Uten rom") return -1;
              return a.label.localeCompare(b.label, "nb");
            });
            return (
              <div className="space-y-5">
                {groups.map((group) => (
                  <div key={group.label}>
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin size={13} className="text-gray-400" />
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {group.label}
                      </span>
                      <span className="text-xs text-gray-400">{group.tasks.length}</span>
                    </div>
                    <div className="space-y-2">
                      {group.tasks.map((task) => (
                        <TaskCard key={task.id} task={task} rooms={rooms} categories={categories} onStatusChange={handleStatusChange} onRoomChange={handleRoomChange} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()
        ) : (
          <div className="space-y-2">
            {filteredTasks.map((task) => (
              <TaskCard key={task.id} task={task} rooms={rooms} categories={categories} onStatusChange={handleStatusChange} onRoomChange={handleRoomChange} />
            ))}
          </div>
        )
      )}

      {/* New task modal */}
      {showNewTask && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
          onClick={(e) => e.target === e.currentTarget && setShowNewTask(false)}
        >
          <div className="w-full sm:max-w-sm bg-white dark:bg-gray-900 rounded-t-2xl sm:rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Ny oppgave</h2>
            <form onSubmit={createTask} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Tittel *</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  required
                  placeholder="Hva skal gjøres?"
                  className="h-9 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Kategori</label>
                  <select
                    value={newTask.category}
                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                    className="h-9 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 text-sm text-gray-900 dark:text-gray-100 outline-none"
                  >
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Prioritet</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="h-9 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 text-sm text-gray-900 dark:text-gray-100 outline-none"
                  >
                    <option value="høy">Høy</option>
                    <option value="middels">Middels</option>
                    <option value="lav">Lav</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Rom (valgfritt)</label>
                <select
                  value={newTask.roomId}
                  onChange={(e) => setNewTask({ ...newTask, roomId: e.target.value })}
                  className="h-9 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 text-sm text-gray-900 dark:text-gray-100 outline-none"
                >
                  <option value="">Intet rom</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={String(r.id)}>
                      {r.name} ({r.floor}. etasje)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Notater</label>
                <textarea
                  value={newTask.notes}
                  onChange={(e) => setNewTask({ ...newTask, notes: e.target.value })}
                  placeholder="Notater..."
                  rows={2}
                  className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNewTask(false)}
                  className="flex-1 h-9 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300"
                >
                  Avbryt
                </button>
                <button
                  type="submit"
                  className="flex-1 h-9 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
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
