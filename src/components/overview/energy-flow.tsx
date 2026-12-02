import { Car, Factory, PlugZap, Sun } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type NodeDef = { id: string; label: string; sub: string; x: number; y: number; icon: LucideIcon; tone: string };
const NODES: NodeDef[] = [
  { id: "grid", label: "Electricity Grid", sub: "Distribution feeder", x: 18, y: 28, icon: Factory, tone: "text-primary border-primary/40" },
  { id: "pv", label: "Renewable Generation", sub: "PV · Wind", x: 18, y: 78, icon: Sun, tone: "text-renewable border-renewable/40" },
  { id: "cs", label: "Charging Stations", sub: "AC / DC bidirectional", x: 55, y: 53, icon: PlugZap, tone: "text-teal border-teal/40" },
  { id: "ev", label: "Electric Vehicles", sub: "Fleet battery storage", x: 86, y: 53, icon: Car, tone: "text-primary border-primary/40" },
];

export function EnergyFlow() {
  return (
    <div className="grid-bg relative h-72 rounded-md border bg-panel">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M18 28 C 38 28, 38 53, 55 53" className="flow-line stroke-primary" fill="none" strokeWidth="0.5" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 1.5 }} />
        <path d="M18 78 C 38 78, 38 53, 55 53" className="flow-line stroke-renewable" fill="none" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 1.5 }} />
        <path d="M18 78 L 18 28" className="flow-line stroke-renewable" fill="none" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 1.5 }} />
        <path d="M55 50 L 86 50" className="flow-line stroke-teal" fill="none" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 1.5 }} />
        <path d="M86 56 L 55 56" className="flow-line stroke-warning" fill="none" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 1.5 }} />
      </svg>
      {NODES.map((n) => (
        <div key={n.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
          <div className={`mx-auto flex size-10 items-center justify-center rounded-md border bg-card ${n.tone}`}>
            <n.icon className="size-5" />
          </div>
          <p className="mt-1.5 w-20 text-[11px] font-medium sm:w-auto sm:whitespace-nowrap">{n.label}</p>
          <p className="hidden whitespace-nowrap font-mono text-[10px] text-muted-foreground sm:block">{n.sub}</p>
        </div>
      ))}
      <div className="absolute bottom-2 right-2 flex flex-wrap gap-3 font-mono text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1"><i className="h-px w-3 bg-teal" />Charging (V1G)</span>
        <span className="flex items-center gap-1"><i className="h-px w-3 bg-warning" />Discharge (V2G)</span>
      </div>
    </div>
  );
}
