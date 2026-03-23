"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Rabbit, LayoutDashboard, Activity, Upload, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Activity", href: "/activity", icon: Activity },
  { name: "Import", href: "/import", icon: Upload },
  { name: "Suggestions", href: "/suggestions", icon: Sparkles },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-950 text-white flex flex-col min-h-screen">
      <div className="px-6 py-5 flex items-center gap-3">
        <Rabbit className="h-8 w-8 text-indigo-400" />
        <span className="text-xl font-bold tracking-tight">Rabbit Hole</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navigation.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-4 border-t border-gray-800">
        <p className="text-xs text-gray-500">Discover what to learn next</p>
      </div>
    </aside>
  );
}
