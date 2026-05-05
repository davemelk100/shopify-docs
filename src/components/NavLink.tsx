"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({
  href,
  order,
  label,
}: {
  href: string;
  order: number;
  label: string;
}) {
  const pathname = usePathname();
  const active = pathname === href;

  const base =
    "flex items-center rounded px-3 py-1.5 text-sm transition-colors";
  const idle =
    "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50";
  const on =
    "bg-zinc-900 font-semibold text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950";

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${base} ${active ? on : idle}`}
    >
      <span
        className={`mr-2 font-mono text-[11px] ${
          active
            ? "text-zinc-300 dark:text-zinc-500"
            : "text-zinc-400"
        }`}
      >
        {String(order).padStart(2, "0")}
      </span>
      <span className="truncate">{label}</span>
    </Link>
  );
}
