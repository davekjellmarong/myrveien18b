"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PhotoUpload from "@/components/PhotoUpload";
import ShoppingList from "@/components/ShoppingList";
import { ArrowLeft, Trash2, Edit2, Save, X, Eye } from "lucide-react";
import toast from "react-hot-toast";

interface Photo {
  id: number;
  url: string;
  caption?: string | null;
}

interface ShoppingItem {
  id: number;
  name: string;
  quantity?: number | null;
  unit?: string | null;
  estimatedPrice?: number | null;
  bought: boolean;
  store?: string | null;
  task?: { id: number; title: string; room?: { name: string } | null } | null;
}

interface Task {
  id: number;
  title: string;
  description?: string | null;
  category: string;
  priority: string;
  status: string;
  notes?: string | null;
  estimatedHours?: number | null;
  actualHours?: number | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  roomId?: number | null;
  room?: { id: number; name: string; floor: number } | null;
  photos: Photo[];
  shoppingItems: ShoppingItem[];
}

interface Room {
  id: number;
  name: string;
  floor: number;
}

const categoryLabels: Record<string, string> = {
  strøm: "Strøm",
  bygg: "Bygg",
  male: "Male",
  småting: "Småting",
  kjøp: "Kjøp",
  rydding: "Rydding",
};

const statusLabels: Record<string, string> = {
  ikke_startet: "Ikke startet",
  pågår: "Pågår",
  ferdig: "Ferdig",
};

const statusColors: Record<string, string> = {
  ikke_startet: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  pågår: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  ferdig: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [notesMode, setNotesMode] = useState<"view" | "edit">("view");
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    priority: "",
    status: "",
    notes: "",
    estimatedHours: "",
    actualHours: "",
    roomId: "",
  });

  useEffect(() => {
    Promise.all([
      fetch(`/api/tasks/${id}`).then((r) => r.json()),
      fetch("/api/rooms").then((r) => r.json()),
    ]).then(([t, r]) => {
      setTask(t);
      setRooms(r);
      setFormData({
        title: t.title ?? "",
        description: t.description ?? "",
        category: t.category ?? "",
        priority: t.priority ?? "",
        status: t.status ?? "",
        notes: t.notes ?? "",
        estimatedHours: t.estimatedHours?.toString() ?? "",
        actualHours: t.actualHours?.toString() ?? "",
        roomId: t.roomId?.toString() ?? "",
      });
      setLoading(false);
    });
  }, [id]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setTask(updated);
      setEditing(false);
      setNotesMode("view");
      toast.success("Oppgave lagret");
    } catch {
      toast.error("Kunne ikke lagre");
    } finally {
      setSaving(false);
    }
  };

  const deleteTask = async () => {
    if (!confirm("Slett denne oppgaven?")) return;
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Oppgave slettet");
      router.push("/oppgaver");
    } catch {
      toast.error("Kunne ikke slette");
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <div className="h-8 bg-gray-100 dark:bg-gray-800 rounded animate-pulse w-32" />
        <div className="h-48 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <p className="text-gray-500">Oppgave ikke funnet</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <ArrowLeft size={20} />
          <span className="text-sm">Tilbake</span>
        </button>
        <div className="flex gap-2">
          {editing ? (
            <>
              <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                <X size={16} />
              </Button>
              <Button size="sm" onClick={save} disabled={saving}>
                <Save size={16} className="mr-1" />
                {saving ? "Lagrer..." : "Lagre"}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Edit2 size={16} />
              </Button>
              <Button variant="outline" size="sm" onClick={deleteTask} className="text-red-500 hover:text-red-700">
                <Trash2 size={16} />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Task details */}
      <div className="space-y-4">
        {editing ? (
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="text-lg font-bold"
          />
        ) : (
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {task.title}
          </h1>
        )}

        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          {editing ? (
            <>
              <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v ?? formData.status })}>
                <SelectTrigger className="w-auto min-w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ikke_startet">Ikke startet</SelectItem>
                  <SelectItem value="pågår">Pågår</SelectItem>
                  <SelectItem value="ferdig">Ferdig</SelectItem>
                </SelectContent>
              </Select>
              <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v ?? formData.category })}>
                <SelectTrigger className="w-auto min-w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="strøm">Strøm</SelectItem>
                  <SelectItem value="bygg">Bygg</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="småting">Småting</SelectItem>
                  <SelectItem value="kjøp">Kjøp</SelectItem>
                  <SelectItem value="rydding">Rydding</SelectItem>
                </SelectContent>
              </Select>
              <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v ?? formData.priority })}>
                <SelectTrigger className="w-auto min-w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="høy">Høy prioritet</SelectItem>
                  <SelectItem value="middels">Middels prioritet</SelectItem>
                  <SelectItem value="lav">Lav prioritet</SelectItem>
                </SelectContent>
              </Select>
            </>
          ) : (
            <>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[task.status] ?? ""}`}>
                {statusLabels[task.status] ?? task.status}
              </span>
              <span className="text-xs px-3 py-1 rounded-full font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {categoryLabels[task.category] ?? task.category}
              </span>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                task.priority === "høy" ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" :
                task.priority === "middels" ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" :
                "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
              }`}>
                {task.priority === "høy" ? "Høy" : task.priority === "middels" ? "Middels" : "Lav"} prioritet
              </span>
            </>
          )}
        </div>

        {/* Room */}
        <div>
          <Label className="text-xs text-gray-500 dark:text-gray-400">Rom</Label>
          {editing ? (
            <Select value={formData.roomId} onValueChange={(v) => setFormData({ ...formData, roomId: v ?? "" })}>
              <SelectTrigger>
                <SelectValue placeholder="Velg rom" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Intet rom</SelectItem>
                {rooms.map((r) => (
                  <SelectItem key={r.id} value={String(r.id)}>
                    {r.name} ({r.floor}. etasje)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <p className="text-gray-700 dark:text-gray-300 mt-1">
              {task.room ? `${task.room.name} (${task.room.floor}. etasje)` : "Ikke tilknyttet rom"}
            </p>
          )}
        </div>

        {/* Time estimates */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-gray-500 dark:text-gray-400">Estimert tid (timer)</Label>
            {editing ? (
              <Input
                type="number"
                value={formData.estimatedHours}
                onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
                step="0.5"
                min="0"
              />
            ) : (
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                {task.estimatedHours ? `${task.estimatedHours}t` : "Ikke estimert"}
              </p>
            )}
          </div>
          <div>
            <Label className="text-xs text-gray-500 dark:text-gray-400">Faktisk tid (timer)</Label>
            {editing ? (
              <Input
                type="number"
                value={formData.actualHours}
                onChange={(e) => setFormData({ ...formData, actualHours: e.target.value })}
                step="0.5"
                min="0"
              />
            ) : (
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                {task.actualHours ? `${task.actualHours}t` : "–"}
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        {(editing || task.description) && (
          <div>
            <Label className="text-xs text-gray-500 dark:text-gray-400">Beskrivelse</Label>
            {editing ? (
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Beskrivelse av oppgaven..."
                rows={3}
                className="mt-1"
              />
            ) : (
              <p className="text-gray-700 dark:text-gray-300 mt-1 text-sm whitespace-pre-wrap">
                {task.description}
              </p>
            )}
          </div>
        )}

        {/* Notes with markdown */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <Label className="text-xs text-gray-500 dark:text-gray-400">Notater (markdown støttes)</Label>
            {!editing && (
              <button
                onClick={() => setNotesMode(notesMode === "view" ? "edit" : "view")}
                className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1"
              >
                {notesMode === "view" ? <Edit2 size={12} /> : <Eye size={12} />}
                {notesMode === "view" ? "Rediger" : "Forhåndsvis"}
              </button>
            )}
          </div>
          {editing || notesMode === "edit" ? (
            <Textarea
              value={editing ? formData.notes : task.notes ?? ""}
              onChange={(e) => {
                if (editing) {
                  setFormData({ ...formData, notes: e.target.value });
                } else {
                  const newNotes = e.target.value;
                  fetch(`/api/tasks/${id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ notes: newNotes }),
                  }).then((r) => r.json()).then((updated) => {
                    setTask(updated);
                  });
                }
              }}
              placeholder="Skriv notater her... Markdown støttes"
              rows={5}
              className="font-mono text-sm"
            />
          ) : (
            <div className="prose prose-sm dark:prose-invert max-w-none p-3 bg-gray-50 dark:bg-gray-800 rounded-lg min-h-[60px]">
              {task.notes ? (
                <ReactMarkdown>{task.notes}</ReactMarkdown>
              ) : (
                <p className="text-gray-400 italic text-sm">Ingen notater</p>
              )}
            </div>
          )}
        </div>

        {/* Completion info */}
        {task.completedAt && (
          <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg">
            <p className="text-sm text-green-700 dark:text-green-300">
              Ferdigstilt: {new Date(task.completedAt).toLocaleDateString("nb-NO", {
                day: "numeric", month: "long", year: "numeric",
              })}
            </p>
          </div>
        )}

        {/* Photos */}
        <div>
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Bilder
          </h2>
          <PhotoUpload
            taskId={task.id}
            photos={task.photos}
            onPhotosChange={(photos) => setTask({ ...task, photos })}
          />
        </div>

        {/* Shopping items */}
        <div>
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Handleliste
          </h2>
          <ShoppingList
            items={task.shoppingItems}
            onItemsChange={(items) => setTask({ ...task, shoppingItems: items })}
            taskId={task.id}
          />
        </div>

        {/* Metadata */}
        <div className="text-xs text-gray-400 dark:text-gray-500 space-y-0.5 pt-2 border-t border-gray-200 dark:border-gray-700">
          <p>Opprettet: {new Date(task.createdAt).toLocaleDateString("nb-NO")}</p>
          <p>Oppdatert: {new Date(task.updatedAt).toLocaleDateString("nb-NO")}</p>
        </div>
      </div>
    </div>
  );
}
