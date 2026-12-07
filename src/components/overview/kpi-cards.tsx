import type { TimeStepResult } from "@/lib/simulation/types";

export function KpiCards({ step, batteryCapacityKwh, vehicleCount }: { step: TimeStepResult; batteryCapacityKwh: number; vehicleCount: number }) {
  const kpis = [
    { label: "Connected EVs", value: step.connectedCount, unit: "EVs", note: `Of ${vehicleCount} modelled vehicles` },
    { label: "Fleet battery capacity", value: batteryCapacityKwh.toFixed(1), unit: "kWh", note: "Total modelled nameplate capacity" },
    { label: "Net grid power", value: step.gridPowerKw.toFixed(1), unit: "kW", note: "Positive import · Negative export" },
    { label: "Renewable generation", value: step.renewableKw.toFixed(1), unit: "kW", note: `Solar ${step.solarKw.toFixed(1)} · Wind ${step.windKw.toFixed(1)} kW` },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {kpis.map((k) => (
        <div key={k.label} className="panel relative overflow-hidden p-4">
          <div className="accent-bar absolute inset-x-0 top-0 h-px opacity-60" />
          <p className="text-xs text-muted-foreground">{k.label}</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums">
            {k.value}<span className="ml-1 text-sm text-muted-foreground">{k.unit}</span>
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">{k.note}</p>
        </div>
      ))}
    </div>
  );
}
