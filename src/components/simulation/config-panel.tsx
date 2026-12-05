import { Play, RotateCcw } from "lucide-react";
import type { SimulationConfig } from "@/lib/simulation/types";

type Props = {
  config: SimulationConfig;
  onChange: (next: SimulationConfig) => void;
  onRun: () => void;
  onReset: () => void;
  isRunning: boolean;
  errors: string[];
};

function NumField({
  id,
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  id: string;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label htmlFor={id} className="block space-y-1">
      <span className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{label}</span>
        <span className="font-mono text-[10px]">{unit}</span>
      </span>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
        className="w-full rounded border bg-background px-2 py-1 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
      />
    </label>
  );
}

export function SimulationConfigPanel({ config, onChange, onRun, onReset, isRunning, errors }: Props) {
  const set = <K extends keyof SimulationConfig>(key: K, val: SimulationConfig[K]) =>
    onChange({ ...config, [key]: val });

  return (
    <div className="space-y-4 rounded-md border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div>
          <h2 className="text-sm font-semibold">Scenario configuration</h2>
          <p className="text-xs text-muted-foreground">24h horizon · 15-min resolution (96 steps) · Fleet seeded from EV Charging</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            <Play className="size-3.5" />
            {isRunning ? "Running…" : "Run simulation"}
          </button>
        </div>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="rounded border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {errors.map((err) => (
            <p key={err}>{err}</p>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <fieldset className="space-y-2.5">
          <legend className="font-mono text-[10px] uppercase tracking-wider text-primary">EV Fleet</legend>
          <div className="grid grid-cols-2 gap-2.5">
            <NumField id="sim-veh" label="Vehicles" unit="count" value={config.vehicleCount} min={1} max={100} onChange={(v) => set("vehicleCount", v)} />
            <NumField id="sim-cap" label="Avg battery" unit="kWh" value={config.avgBatteryCapacity} min={20} max={200} onChange={(v) => set("avgBatteryCapacity", v)} />
            <NumField id="sim-isoc" label="Initial SOC" unit="%" value={config.initialSOC} min={5} max={95} onChange={(v) => set("initialSOC", v)} />
            <NumField id="sim-tsoc" label="Target SOC" unit="%" value={config.targetSOC} min={20} max={100} onChange={(v) => set("targetSOC", v)} />
            <NumField id="sim-msoc" label="Min SOC reserve" unit="%" value={config.minSOCReserve} min={5} max={80} onChange={(v) => set("minSOCReserve", v)} />
            <NumField id="sim-pchg" label="Max charge" unit="kW" value={config.maxChargingPower} min={1} max={150} onChange={(v) => set("maxChargingPower", v)} />
            <NumField id="sim-pdis" label="Max discharge" unit="kW" value={config.maxDischargingPower} min={0} max={150} onChange={(v) => set("maxDischargingPower", v)} />
            <NumField id="sim-echg" label="Charge eff." unit="%" value={config.chargingEfficiency} min={50} max={100} onChange={(v) => set("chargingEfficiency", v)} />
            <NumField id="sim-edis" label="Discharge eff." unit="%" value={config.dischargingEfficiency} min={50} max={100} onChange={(v) => set("dischargingEfficiency", v)} />
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <legend className="font-mono text-[10px] uppercase tracking-wider text-primary">Grid & Renewables</legend>
          <div className="grid grid-cols-2 gap-2.5">
            <NumField id="sim-base" label="Base demand peak" unit="kW" value={config.baseDemandPeakKw} min={20} max={2000} step={10} onChange={(v) => set("baseDemandPeakKw", v)} />
            <NumField id="sim-gmax" label="Max grid capacity" unit="kW" value={config.maxGridCapacityKw} min={30} max={5000} step={10} onChange={(v) => set("maxGridCapacityKw", v)} />
            <NumField id="sim-pv" label="Solar PV peak" unit="kW" value={config.solarPeakKw} min={0} max={1000} step={5} onChange={(v) => set("solarPeakKw", v)} />
            <NumField id="sim-wind" label="Wind peak" unit="kW" value={config.windPeakKw} min={0} max={1000} step={5} onChange={(v) => set("windPeakKw", v)} />
          </div>
          <label className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={config.windEnabled}
              onChange={(e) => set("windEnabled", e.target.checked)}
              className="rounded border"
            />
            Include wind generation profile
          </label>
        </fieldset>

        <fieldset className="space-y-2.5">
          <legend className="font-mono text-[10px] uppercase tracking-wider text-primary">Simulation Window</legend>
          <div className="grid grid-cols-2 gap-2.5">
            <label htmlFor="sim-start" className="block space-y-1">
              <span className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Start time</span>
                <span className="font-mono text-[10px]">HH:mm</span>
              </span>
              <input
                id="sim-start"
                type="time"
                value={config.startTime}
                onChange={(e) => set("startTime", e.target.value)}
                className="w-full rounded border bg-background px-2 py-1 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </label>
            <div className="space-y-1">
              <span className="block text-[11px] text-muted-foreground">Duration / Step</span>
              <div className="rounded border bg-panel px-2 py-1 font-mono text-xs text-muted-foreground">24 h · 15 min</div>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            All three strategies (Uncontrolled, V1G, V2G) run deterministically from identical initial conditions, vehicle schedules, and grid profiles.
          </p>
        </fieldset>
      </div>
    </div>
  );
}