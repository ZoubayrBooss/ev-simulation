import { ArrowRightLeft, ArrowRight, Home } from "lucide-react";

const TECH = [
  { code: "V1G", name: "Smart charging", icon: ArrowRight, text: "Unidirectional charging shifted or modulated in time to follow grid conditions and renewable availability." },
  { code: "V2G", name: "Vehicle-to-Grid", icon: ArrowRightLeft, text: "Bidirectional power flow lets parked EVs return energy to the grid for peak shaving and ancillary services." },
  { code: "V2X", name: "Vehicle-to-Everything", icon: Home, text: "Supplying homes (V2H), buildings (V2B) or loads (V2L) directly from the vehicle battery." },
];

export function TechnologyCards() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {TECH.map((t) => (
        <div key={t.code} className="panel p-4">
          <div className="flex items-center gap-2">
            <span className="rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-xs text-primary">{t.code}</span>
            <h3 className="text-sm font-semibold">{t.name}</h3>
            <t.icon className="ml-auto size-4 text-teal" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t.text}</p>
        </div>
      ))}
    </div>
  );
}
