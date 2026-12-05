import { Car, Factory, PlugZap, Sun } from "lucide-react";
import type { StrategyId, TimeStepResult } from "@/lib/simulation/types";

const STRATEGY_LABEL: Record<StrategyId, string> = {
  uncontrolled: "Uncontrolled",
  v1g: "V1G Smart Charging",
  v2g: "V2G Bidirectional",
};

export function DynamicEnergyFlow({ step, strategy }: { step: TimeStepResult; strategy: StrategyId }) {
  const gridImport = Math.max(0, step.gridPowerKw);
  const gridExport = Math.max(0, -step.gridPowerKw);
  const chargingActive = step.evChargeKw > 0.1;
  const dischargingActive = step.evDischargeKw > 0.1;
  const renewableActive = step.renewableKw > 0.1;

  return (
    <div className="rounded-md border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Live energy flow</h3>
          <p className="font-mono text-[11px] text-muted-foreground">
            {STRATEGY_LABEL[strategy]} · {step.timeLabel} · {step.connectedCount} EVs connected
          </p>
        </div>
        <div className="flex flex-wrap gap-3 font-mono text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><i className="h-0.5 w-3 bg-primary" />Grid</span>
          <span className="flex items-center gap-1"><i className="h-0.5 w-3 bg-renewable" />Renewable</span>
          <span className="flex items-center gap-1"><i className="h-0.5 w-3 bg-teal" />EV Charge</span>
          <span className="flex items-center gap-1"><i className="h-0.5 w-3 bg-warning" />V2G Export</span>
        </div>
      </div>

      <div className="grid-bg relative h-64 rounded-md border bg-panel">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <defs>
            <marker id="arr-primary" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" className="fill-primary" />
            </marker>
            <marker id="arr-ren" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" className="fill-renewable" />
            </marker>
            <marker id="arr-teal" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" className="fill-teal" />
            </marker>
            <marker id="arr-warn" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" className="fill-warning" />
            </marker>
          </defs>

          {/* Grid -> Charging Infra */}
          <path
            d="M20 28 C 36 28, 38 50, 52 50"
            className={gridImport > 0.1 ? "flow-line stroke-primary" : "stroke-border"}
            fill="none"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: gridImport > 0.1 ? 2 : 1 }}
            markerEnd={gridImport > 0.1 ? "url(#arr-primary)" : undefined}
          />
          {/* Renewables -> Charging Infra */}
          <path
            d="M20 76 C 36 76, 38 56, 52 56"
            className={renewableActive ? "flow-line stroke-renewable" : "stroke-border"}
            fill="none"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: renewableActive ? 2 : 1 }}
            markerEnd={renewableActive ? "url(#arr-ren)" : undefined}
          />
          {/* Charging Infra -> EV Fleet (Charge) */}
          <path
            d="M58 48 L 80 48"
            className={chargingActive ? "flow-line stroke-teal" : "stroke-border"}
            fill="none"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: chargingActive ? 2.2 : 1 }}
            markerEnd={chargingActive ? "url(#arr-teal)" : undefined}
          />
          {/* EV Fleet -> Charging Infra -> Grid (V2G Export) */}
          <path
            d="M80 58 L 58 58"
            className={dischargingActive ? "flow-line stroke-warning" : "stroke-border"}
            fill="none"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: dischargingActive ? 2.2 : 1 }}
            markerEnd={dischargingActive ? "url(#arr-warn)" : undefined}
          />
          {dischargingActive && (
            <path
              d="M52 44 C 38 44, 36 22, 20 22"
              className="flow-line stroke-warning"
              fill="none"
              vectorEffect="non-scaling-stroke"
              style={{ strokeWidth: 2 }}
              markerEnd="url(#arr-warn)"
            />
          )}
        </svg>

        {/* Grid Node */}
        <div className="absolute left-[16%] top-[26%] -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="mx-auto flex size-10 items-center justify-center rounded-md border border-primary/40 bg-card text-primary">
            <Factory className="size-5" />
          </div>
          <p className="mt-1 text-[11px] font-medium">Electricity Grid</p>
          <p className="font-mono text-[10px] text-primary">
            {gridExport > 0.1 ? `-${gridExport.toFixed(1)} kW export` : `${gridImport.toFixed(1)} kW`}
          </p>
        </div>

        {/* Renewable Node */}
        <div className="absolute left-[16%] top-[76%] -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="mx-auto flex size-10 items-center justify-center rounded-md border border-renewable/40 bg-card text-renewable">
            <Sun className="size-5" />
          </div>
          <p className="mt-1 text-[11px] font-medium">Renewables</p>
          <p className="font-mono text-[10px] text-renewable">{step.renewableKw.toFixed(1)} kW</p>
        </div>

        {/* Charging Stations Node */}
        <div className="absolute left-[54%] top-[53%] -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="mx-auto flex size-10 items-center justify-center rounded-md border border-teal/40 bg-card text-teal">
            <PlugZap className="size-5" />
          </div>
          <p className="mt-1 text-[11px] font-medium">Chargers</p>
          <p className="font-mono text-[10px] text-muted-foreground">
            {chargingActive ? `+${step.evChargeKw.toFixed(1)} kW` : dischargingActive ? `-${step.evDischargeKw.toFixed(1)} kW` : "0.0 kW"}
          </p>
        </div>

        {/* EV Fleet Node */}
        <div className="absolute left-[85%] top-[53%] -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="mx-auto flex size-10 items-center justify-center rounded-md border border-primary/40 bg-card text-primary">
            <Car className="size-5" />
          </div>
          <p className="mt-1 text-[11px] font-medium">EV Fleet</p>
          <p className="font-mono text-[10px] text-foreground">SOC {step.avgFleetSOC.toFixed(1)}%</p>
        </div>
      </div>
    </div>
  );
}