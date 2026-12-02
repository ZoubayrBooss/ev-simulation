import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({ title, subtitle, action, children, className }: {
  title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <section className={cn("panel p-4", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-sm font-semibold">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function PlaceholderBadge({ label = "Placeholder data" }: { label?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded border border-warning/40 bg-warning/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-warning">
      {label}
    </span>
  );
}

export function PlaceholderPage({ eyebrow, title, description, modules }: {
  eyebrow: string; title: string; description: string; modules: { name: string; detail: string }[];
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-wider text-primary">{eyebrow}</p>
        <h2 className="mt-1 text-xl font-semibold">{title}</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <Panel key={m.name} className="grid-bg">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold">{m.name}</h3>
              <PlaceholderBadge label="Planned" />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{m.detail}</p>
            <div className="mt-4 h-20 rounded border border-dashed" />
          </Panel>
        ))}
      </div>
    </div>
  );
}
