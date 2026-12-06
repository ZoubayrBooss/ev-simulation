import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SimulationOutput } from "@/lib/simulation/types";

type SeriesKey = "base" | "uncontrolled" | "v1g" | "v2g" | "capacity";

const SERIES_META: { key: SeriesKey; label: string; colorClass: string }[] = [
  { key: "base", label: "Base demand", colorClass: "bg-muted-foreground" },
  { key: "uncontrolled", label: "Uncontrolled", colorClass: "bg-destructive" },
  { key: "v1g", label: "V1G Smart", colorClass: "bg-teal" },
  { key: "v2g", label: "V2G Bidirectional", colorClass: "bg-primary" },
  { key: "capacity", label: "Max grid capacity", colorClass: "bg-warning" },
];

export function ComparisonCharts({ output }: { output: SimulationOutput }) {
  const [visible, setVisible] = useState<Record<SeriesKey, boolean>>({
    base: true,
    uncontrolled: true,
    v1g: true,
    v2g: true,
    capacity: true,
  });

  const toggle = (k: SeriesKey) => setVisible((prev) => ({ ...prev, [k]: !prev[k] }));

  const unc = output.results.uncontrolled.steps;
  const v1g = output.results.v1g.steps;
  const v2g = output.results.v2g.steps;

  const data = unc.map((u, i) => ({
    timeLabel: u.timeLabel,
    base: u.baseDemandKw,
    uncontrolled: u.gridPowerKw,
    v1g: v1g[i]!.gridPowerKw,
    v2g: v2g[i]!.gridPowerKw,
    socUnc: u.avgFleetSOC,
    socV1g: v1g[i]!.avgFleetSOC,
    socV2g: v2g[i]!.avgFleetSOC,
    v2gCharge: v2g[i]!.evChargeKw,
    v2gDischarge: v2g[i]!.evDischargeKw,
    renewable: u.renewableKw,
  }));

  return (
    <div className="space-y-4">
      <div className="rounded-md border bg-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Grid demand comparison (24h)</h2>
            <p className="text-xs text-muted-foreground">Toggle individual curves to isolate strategy impact on net feeder load</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SERIES_META.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => toggle(s.key)}
                aria-pressed={visible[s.key]}
                className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[10px] transition-opacity ${
                  visible[s.key] ? "border-border bg-panel text-foreground" : "border-border/40 bg-background text-muted-foreground opacity-50"
                }`}
              >
                <i className={`h-1.5 w-1.5 rounded-full ${s.colorClass}`} />
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="timeLabel" interval={11} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} unit=" kW" width={56} />
              <Tooltip contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", fontSize: "11px" }} />
              {visible.capacity && (
                <ReferenceLine y={output.config.maxGridCapacityKw} stroke="var(--warning)" strokeDasharray="5 4" />
              )}
              {visible.base && <Line type="monotone" dataKey="base" name="Base demand (kW)" stroke="var(--muted-foreground)" strokeDasharray="3 3" dot={false} strokeWidth={1.5} isAnimationActive={false} />}
              {visible.uncontrolled && <Line type="monotone" dataKey="uncontrolled" name="Uncontrolled (kW)" stroke="var(--destructive)" dot={false} strokeWidth={2} isAnimationActive={false} />}
              {visible.v1g && <Line type="monotone" dataKey="v1g" name="V1G (kW)" stroke="var(--teal)" dot={false} strokeWidth={2} isAnimationActive={false} />}
              {visible.v2g && <Line type="monotone" dataKey="v2g" name="V2G (kW)" stroke="var(--primary)" dot={false} strokeWidth={2} isAnimationActive={false} />}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border bg-card p-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold">Average fleet battery SOC (%)</h2>
            <p className="text-xs text-muted-foreground">Evolution of mean fleet state of charge under identical departure targets</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="timeLabel" interval={15} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} unit="%" width={44} />
                <Tooltip contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", fontSize: "11px" }} />
                <Line type="monotone" dataKey="socUnc" name="Uncontrolled (%)" stroke="var(--destructive)" dot={false} strokeWidth={1.75} isAnimationActive={false} />
                <Line type="monotone" dataKey="socV1g" name="V1G (%)" stroke="var(--teal)" dot={false} strokeWidth={1.75} isAnimationActive={false} />
                <Line type="monotone" dataKey="socV2g" name="V2G (%)" stroke="var(--primary)" dot={false} strokeWidth={2} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-md border bg-card p-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold">V2G charging, discharging & renewables (kW)</h2>
            <p className="text-xs text-muted-foreground">Bidirectional EV power exchange alongside available renewable generation</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="timeLabel" interval={15} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} unit=" kW" width={54} />
                <Tooltip contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", fontSize: "11px" }} />
                <Line type="monotone" dataKey="renewable" name="Renewables (kW)" stroke="var(--renewable)" dot={false} strokeWidth={1.75} isAnimationActive={false} />
                <Line type="monotone" dataKey="v2gCharge" name="EV Charging (kW)" stroke="var(--teal)" dot={false} strokeWidth={1.75} isAnimationActive={false} />
                <Line type="monotone" dataKey="v2gDischarge" name="EV Discharging (kW)" stroke="var(--warning)" dot={false} strokeWidth={2} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}