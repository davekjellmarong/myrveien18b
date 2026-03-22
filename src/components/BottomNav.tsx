"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ClipboardList, ShoppingCart, Image, DoorOpen, Settings } from "lucide-react";

const navItems = [
  { href: "/", label: "Hjem", icon: Home },
  { href: "/oversikt", label: "Oversikt", icon: LayoutGrid },
  { href: "/oppgaver", label: "Oppgaver", icon: ClipboardList },
  { href: "/handleliste", label: "Handel", icon: ShoppingCart },
  { href: "/rom", label: "Rom", icon: DoorOpen },
  { href: "/bilder", label: "Bilder", icon: Image },
  { href: "/innstillinger", label: "Innst.", icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-around h-16">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              <Icon size={20} />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
