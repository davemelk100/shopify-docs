import type { ReactNode } from "react";

const styles = {
  info: "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-100",
  warn: "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100",
  tip: "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100",
};

export function Callout({
  kind = "info",
  children,
}: {
  kind?: keyof typeof styles;
  children: ReactNode;
}) {
  return (
    <aside
      className={`my-5 rounded-md border-l-4 px-4 py-3 text-sm leading-6 ${styles[kind]}`}
    >
      {children}
    </aside>
  );
}
