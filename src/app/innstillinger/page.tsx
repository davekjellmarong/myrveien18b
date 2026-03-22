"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import toast from "react-hot-toast";

interface Category {
  id: number;
  slug: string;
  label: string;
  color: string;
}

const COLORS = [
  { value: "orange", label: "Oransje", cls: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" },
  { value: "blue",   label: "Blå",     cls: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
  { value: "yellow", label: "Gul",     cls: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200" },
  { value: "green",  label: "Grønn",   cls: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
  { value: "purple", label: "Lilla",   cls: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200" },
  { value: "gray",   label: "Grå",     cls: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200" },
  { value: "red",    label: "Rød",     cls: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
  { value: "pink",   label: "Rosa",    cls: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200" },
  { value: "teal",   label: "Teal",    cls: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200" },
];

export function colorClass(color: string) {
  return COLORS.find((c) => c.value === color)?.cls ?? "bg-gray-100 text-gray-800";
}

export default function InnstillingerPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState({ label: "", color: "gray" });
  const [showNew, setShowNew] = useState(false);
  const [newCat, setNewCat] = useState({ label: "", color: "gray" });
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories)
      .catch(() => toast.error("Kunne ikke laste kategorier"))
      .finally(() => setLoading(false));
  }, []);

  const saveEdit = async (id: number) => {
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editValues),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setEditingId(null);
      toast.success("Kategori oppdatert");
    } catch {
      toast.error("Kunne ikke oppdatere");
    }
  };

  const deleteCategory = async (id: number) => {
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setDeletingId(null);
      toast.success("Kategori slettet");
    } catch {
      toast.error("Kunne ikke slette");
    }
  };

  const createCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCat),
      });
      if (!res.ok) throw new Error();
      const created = await res.json();
      setCategories((prev) => [...prev, created].sort((a, b) => a.label.localeCompare(b.label)));
      setShowNew(false);
      setNewCat({ label: "", color: "gray" });
      toast.success("Kategori opprettet");
    } catch {
      toast.error("Kunne ikke opprette");
    }
  };

  const inputClass =
    "h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500";

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Innstillinger</h1>

      {/* Categories */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-700 dark:text-gray-300">Kategorier / typer</h2>
          <button
            onClick={() => setShowNew(true)}
            className="h-8 px-3 flex items-center gap-1 rounded-lg bg-blue-600 text-white text-sm font-medium"
          >
            <Plus size={14} /> Ny
          </button>
        </div>

        {loading ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {categories.map((cat) =>
              editingId === cat.id ? (
                <div key={cat.id} className="rounded-xl border border-blue-300 dark:border-blue-700 bg-white dark:bg-gray-800 p-3 space-y-3">
                  <div className="flex gap-2">
                    <input
                      autoFocus
                      value={editValues.label}
                      onChange={(e) => setEditValues({ ...editValues, label: e.target.value })}
                      className={`${inputClass} flex-1`}
                      placeholder="Navn"
                    />
                  </div>
                  {/* Color picker */}
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c.value}
                        onClick={() => setEditValues({ ...editValues, color: c.value })}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${c.cls} ${
                          editValues.color === c.value ? "ring-2 ring-offset-1 ring-gray-400" : "opacity-60"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  {/* Preview */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">Forhåndsvisning:</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colorClass(editValues.color)}`}>
                      {editValues.label || "…"}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => saveEdit(cat.id)} className="flex items-center gap-1 h-7 px-3 rounded-lg bg-blue-600 text-white text-xs font-medium">
                      <Check size={13} /> Lagre
                    </button>
                    <button onClick={() => setEditingId(null)} className="flex items-center gap-1 h-7 px-3 rounded-lg border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400">
                      <X size={13} /> Avbryt
                    </button>
                  </div>
                </div>
              ) : (
                <div key={cat.id} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colorClass(cat.color)}`}>
                    {cat.label}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => { setEditingId(cat.id); setEditValues({ label: cat.label, color: cat.color }); }}
                      className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950"
                    >
                      <Pencil size={15} />
                    </button>
                    {deletingId === cat.id ? (
                      <div className="flex gap-1">
                        <button onClick={() => deleteCategory(cat.id)} className="h-8 px-2 rounded-lg bg-red-500 text-white text-xs font-medium">Slett</button>
                        <button onClick={() => setDeletingId(null)} className="h-8 w-8 flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 text-gray-400"><X size={13} /></button>
                      </div>
                    ) : (
                      <button onClick={() => setDeletingId(cat.id)} className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* New category modal */}
      {showNew && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
          onClick={(e) => e.target === e.currentTarget && setShowNew(false)}
        >
          <div className="w-full sm:max-w-sm bg-white dark:bg-gray-900 rounded-t-2xl sm:rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Ny kategori</h2>
            <form onSubmit={createCategory} className="space-y-4">
              <input
                autoFocus
                value={newCat.label}
                onChange={(e) => setNewCat({ ...newCat, label: e.target.value })}
                required
                placeholder="Navn, f.eks. Montering"
                className={`${inputClass} w-full`}
              />
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Velg farge</p>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setNewCat({ ...newCat, color: c.value })}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${c.cls} ${
                        newCat.color === c.value ? "ring-2 ring-offset-1 ring-gray-400" : "opacity-60"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              {newCat.label && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">Forhåndsvisning:</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colorClass(newCat.color)}`}>
                    {newCat.label}
                  </span>
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 h-9 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300">Avbryt</button>
                <button type="submit" className="flex-1 h-9 rounded-lg bg-blue-600 text-white text-sm font-medium">Opprett</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
