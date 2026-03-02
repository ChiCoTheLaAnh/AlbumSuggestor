import type { ReactNode } from "react";

type PageShellProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export default function PageShell({ title, description, children }: PageShellProps) {
  return (
    <section className="space-y-6 rounded-2xl border border-primary/20 bg-white/70 p-6 shadow-sm dark:bg-surface-dark/60">
      <header className="space-y-2">
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">{title}</h1>
        <p className="max-w-3xl text-slate-600 dark:text-slate-300">{description}</p>
      </header>
      {children}
    </section>
  );
}
