"use client";

import { useState } from "react";
import { Check, Trash2, Plus, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";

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

interface ShoppingListProps {
  items: ShoppingItem[];
  onItemsChange: (items: ShoppingItem[]) => void;
  taskId?: number;
  showAddForm?: boolean;
}

export default function ShoppingList({
  items,
  onItemsChange,
  taskId,
  showAddForm = true,
}: ShoppingListProps) {
  const [newItem, setNewItem] = useState({
    name: "",
    quantity: "",
    unit: "",
    estimatedPrice: "",
    store: "",
  });
  const [adding, setAdding] = useState(false);

  const toggleBought = async (item: ShoppingItem) => {
    const prevItems = [...items];
    // optimistic
    onItemsChange(
      items.map((i) => (i.id === item.id ? { ...i, bought: !i.bought } : i))
    );

    try {
      const res = await fetch("/api/shopping", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, bought: !item.bought }),
      });

      if (!res.ok) throw new Error();
      toast.success(item.bought ? "Markert som ikke kjøpt" : "Kjøpt!");
    } catch {
      onItemsChange(prevItems);
      toast.error("Kunne ikke oppdatere");
    }
  };

  const deleteItem = async (id: number) => {
    if (!confirm("Slett vare?")) return;

    try {
      const res = await fetch(`/api/shopping?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();

      onItemsChange(items.filter((i) => i.id !== id));
      toast.success("Vare slettet");
    } catch {
      toast.error("Kunne ikke slette");
    }
  };

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;

    setAdding(true);
    try {
      const res = await fetch("/api/shopping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newItem,
          taskId,
        }),
      });

      if (!res.ok) throw new Error();
      const item = await res.json();

      onItemsChange([...items, item]);
      setNewItem({ name: "", quantity: "", unit: "", estimatedPrice: "", store: "" });
      toast.success("Vare lagt til");
    } catch {
      toast.error("Kunne ikke legge til vare");
    } finally {
      setAdding(false);
    }
  };

  // Group by store
  const grouped = items.reduce<Record<string, ShoppingItem[]>>((acc, item) => {
    const key = item.store || "Ingen butikk";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const totalEstimated = items
    .filter((i) => !i.bought && i.estimatedPrice)
    .reduce((sum, i) => sum + (i.estimatedPrice ?? 0), 0);

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([store, storeItems]) => (
        <div key={store}>
          {Object.keys(grouped).length > 1 && (
            <div className="flex items-center gap-2 mb-2">
              <Store size={14} className="text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                {store}
              </h3>
            </div>
          )}
          <div className="space-y-1">
            {storeItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 ${
                  item.bought ? "opacity-50" : ""
                }`}
              >
                <button
                  onClick={() => toggleBought(item)}
                  className={`w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                    item.bought
                      ? "bg-green-500 border-green-500 text-white"
                      : "border-gray-300 dark:border-gray-600 hover:border-green-400"
                  }`}
                >
                  {item.bought && <Check size={12} />}
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium text-gray-900 dark:text-gray-100 ${
                      item.bought ? "line-through" : ""
                    }`}
                  >
                    {item.name}
                    {item.quantity && (
                      <span className="ml-2 text-gray-500 font-normal">
                        {item.quantity} {item.unit}
                      </span>
                    )}
                  </p>
                  {item.task && (
                    <p className="text-xs text-gray-400 truncate">
                      {item.task.title}
                      {item.task.room && ` – ${item.task.room.name}`}
                    </p>
                  )}
                </div>
                {item.estimatedPrice && (
                  <span className="text-sm text-gray-500 flex-shrink-0">
                    {item.estimatedPrice.toFixed(0)} kr
                  </span>
                )}
                <button
                  onClick={() => deleteItem(item.id)}
                  className="text-red-400 hover:text-red-600 flex-shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      {items.length === 0 && (
        <p className="text-center text-gray-400 dark:text-gray-500 py-4 text-sm">
          Ingen varer på handlelisten
        </p>
      )}

      {totalEstimated > 0 && (
        <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Estimert totalt (ukjøpt)
          </span>
          <span className="font-bold text-gray-900 dark:text-gray-100">
            {totalEstimated.toFixed(0)} kr
          </span>
        </div>
      )}

      {showAddForm && (
        <form onSubmit={addItem} className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Legg til vare
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <Input
                placeholder="Varenavn *"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                required
              />
            </div>
            <Input
              placeholder="Antall"
              type="number"
              value={newItem.quantity}
              onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
            />
            <Input
              placeholder="Enhet (stk, m, kg)"
              value={newItem.unit}
              onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
            />
            <Input
              placeholder="Pris (kr)"
              type="number"
              value={newItem.estimatedPrice}
              onChange={(e) => setNewItem({ ...newItem, estimatedPrice: e.target.value })}
            />
            <Input
              placeholder="Butikk"
              value={newItem.store}
              onChange={(e) => setNewItem({ ...newItem, store: e.target.value })}
            />
          </div>
          <Button type="submit" disabled={adding} className="w-full">
            <Plus size={16} className="mr-2" />
            Legg til
          </Button>
        </form>
      )}
    </div>
  );
}
