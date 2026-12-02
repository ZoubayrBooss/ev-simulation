import { KPIS } from "@/lib/placeholder-data";

export function KpiCards() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {KPIS.map((k) => (
        <div key={k.label} className="panel relative overflow-hidden p-4">
          <div className="accent-bar absolute inset-x-0 top-0 h-px opacity-60" />
          <p className="text-xs text-muted-foreground">{k.label}</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums">
            {k.value}<span className="ml-1 text-sm text-muted-foreground">{k.unit}</span>
          </p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-warning/80">{k.note}</p>
        </div>
      ))}
    </div>
  );
}
