import { PlugZap, ArrowRightLeft } from "lucide-react";
import { STATIONS, VEHICLES, stationMetrics } from "@/lib/fleet-data";
import { cn } from "@/lib/utils";

export function ChargingStations() {
  const totalConnectors = STATIONS.reduce((sum, station) => sum + station.connectors, 0);
  const occupiedConnectors = STATIONS.reduce((sum, station) => sum + stationMetrics(station, VEHICLES).occupied, 0);
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><h2 className="text-sm font-semibold">Charging infrastructure</h2><p className="mt-0.5 text-xs text-muted-foreground">{STATIONS.length} stations · {totalConnectors} connectors · Occupancy includes connected idle vehicles</p></div>
        <span className="font-mono text-[11px] text-muted-foreground">{occupiedConnectors} occupied / {totalConnectors - occupiedConnectors} available</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STATIONS.map((s) => {
          const m = stationMetrics(s, VEHICLES);
          return (
            <article key={s.id} className="panel p-4">
              <div className="flex items-center gap-2"><PlugZap className="size-4 text-teal" /><h3 className="font-mono text-sm font-medium">{s.id}</h3>{s.bidirectional && <span title="Bidirectional station" className="ml-auto inline-flex items-center gap-1 text-[10px] text-primary"><ArrowRightLeft className="size-3" />V2G</span>}</div>
              <p className="mt-1 text-xs text-muted-foreground">{s.type} · {s.ratedPowerKw} kW shared limit</p>
              <div className="my-4 flex gap-2" aria-label={`${s.id}: ${m.occupied} occupied and ${m.available} available connectors`}>
                {Array.from({ length: s.connectors }, (_, i) => <div key={i} title={`Connector ${i + 1}: ${i < m.occupied ? "Occupied" : "Available"}`} className={cn("flex h-9 flex-1 items-center justify-center rounded border", i < m.occupied ? "border-teal/40 bg-teal/10 text-teal" : "border-dashed text-muted-foreground")}><PlugZap className="size-4" /></div>)}
              </div>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between"><dt className="text-muted-foreground">Operational status</dt><dd className={cn("capitalize", s.operationalStatus === "operational" ? "text-renewable" : "text-warning")}>{s.operationalStatus}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Connectors</dt><dd className="font-mono">{s.connectors} total</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Available / occupied</dt><dd className="font-mono"><span className="text-renewable">{m.available}</span> / {m.occupied}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Charging vehicles</dt><dd className="font-mono">{m.charging}</dd></div>
                <div className="flex justify-between border-t pt-2"><dt className="text-muted-foreground">Maximum power capacity</dt><dd className="font-mono">{s.ratedPowerKw} kW</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Current consumption</dt><dd className="font-mono text-primary">{m.loadKw} kW</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Remaining capacity</dt><dd className="font-mono text-teal">{Math.round((s.ratedPowerKw - m.loadKw) * 10) / 10} kW</dd></div>
              </dl>
            </article>
          );
        })}
      </div>
    </section>
  );
}
