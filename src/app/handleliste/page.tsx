"use client";

import { useState, useEffect } from "react";
import ShoppingList from "@/components/ShoppingList";
import { ShoppingCart } from "lucide-react";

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

export default function HandlelistePage() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/shopping")
      .then((r) => r.json())
      .then((data) => {
        setItems(data);
        setLoading(false);
      });
  }, []);

  const remaining = items.filter((i) => !i.bought).length;
  const total = items.length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <div className="flex items-center gap-3">
        <ShoppingCart size={24} className="text-orange-500" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Handleliste
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {remaining} av {total} varer gjenstår
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <ShoppingList items={items} onItemsChange={setItems} />
      )}
    </div>
  );
}
