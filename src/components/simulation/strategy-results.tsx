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
import type { StrategyResult } from "@/lib/simulation/types";

function MetricRow({ label, value, tone }: { label: string; value: string; tone?: string | undefined }) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-b border-border/50 py-1.5 last:border-b-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`font-mono text-xs font-medium ${tone ?? "text-foreground"}`}>{value}</span>
    </div>
  );
}

export function StrategyResults({
  result,
  maxGridCapacityKw,
  selectedTimeLabel,
}: {
  result: StrategyResult;
  maxGridCapacityKw: number;
  selectedTimeLabel: string;
}) {
  const m = result.metrics;

  return (
    <div className="space-y-4">
      <div className="rounded-md border bg-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">24-hour power & fleet SOC profile</h3>
            <p className="text-xs text-muted-foreground">Simulated 15-minute intervals · Vertical marker shows inspected time step</p>
          </div>
          <div className="flex flex-wrap gap-3 font-mono text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><i className="h-0.5 w-3 bg-primary" />Grid (kW)</span>
            <span className="flex items-center gap-1"><i className="h-0.5 w-3 bg-renewable" />Renewable (kW)</span>
            <span className="flex items-center gap-1"><i className="h-0.5 w-3 bg-teal" />EV Charge (kW)</span>
            <span className="flex items-center gap-1"><i className="h-0.5 w-3 bg-warning" />V2G Export (kW)</span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={result.steps} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="timeLabel" interval={11} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} unit=" kW" width={54} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  fontSize: "11px",
                }}
              />
              <ReferenceLine y={maxGridCapacityKw} stroke="var(--destructive)" strokeDasharray="4 4" />
              <ReferenceLine x={selectedTimeLabel} stroke="var(--foreground)" strokeOpacity={0.35} />
              <Line type="monotone" dataKey="gridPowerKw" name="Grid demand (kW)" stroke="var(--primary)" dot={false} strokeWidth={2} isAnimationActive={false} />
              <Line type="monotone" dataKey="renewableKw" name="Renewable (kW)" stroke="var(--renewable)" dot={false} strokeWidth={1.5} isAnimationActive={false} />
              <Line type="monotone" dataKey="evChargeKw" name="EV Charge (kW)" stroke="var(--teal)" dot={false} strokeWidth={1.5} isAnimationActive={false} />
              <Line type="monotone" dataKey="evDischargeKw" name="V2G Export (kW)" stroke="var(--warning)" dot={false} strokeWidth={1.5} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-md border bg-card p-3.5">
          <h4 className="mb-2 font-mono text-[10px] uppercase tracking-wider text-primary">Grid Performance</h4>
          <MetricRow label="Max grid demand" value={`${m.maxGridDemandKw} kW`} />
          <MetricRow label="Avg grid demand" value={`${m.avgGridDemandKw} kW`} />
          <MetricRow label="Min grid demand" value={`${m.minGridDemandKw} kW`} />
          <MetricRow label="Peak reduction vs. unc." value={`${m.peakReductionPct}%`} tone={m.peakReductionPct > 0 ? "text-renewable" : undefined} />
          <MetricRow label="Capacity violations" value={`${m.gridViolations} steps`} tone={m.gridViolations > 0 ? "text-destructive" : "text-renewable"} />
        </div>

        <div className="rounded-md border bg-card p-3.5">
          <h4 className="mb-2 font-mono text-[10px] uppercase tracking-wider text-primary">EV Fleet Performance</h4>
          <MetricRow label="Total charging energy" value={`${m.totalChargingEnergyKwh} kWh`} />
          <MetricRow label="Exported to grid (V2G)" value={`${m.totalExportedEnergyKwh} kWh`} />
          <MetricRow label="Avg fleet SOC" value={`${m.avgFleetSOC}%`} />
          <MetricRow label="Reached target SOC" value={`${m.vehiclesReachingTarget} / ${result.vehicleOutcomes.length}`} />
          <MetricRow label="Unmet departure energy" value={`${m.unmetDepartureEnergyKwh} kWh`} tone={m.unmetDepartureEnergyKwh > 0 ? "text-warning" : "text-renewable"} />
        </div>

        <div className="rounded-md border bg-card p-3.5">
          <h4 className="mb-2 font-mono text-[10px] uppercase tracking-wider text-renewable">Renewable Energy</h4>
          <MetricRow label="Total available" value={`${m.totalRenewableKwh} kWh`} />
          <MetricRow label="Direct to EVs" value={`${m.renewableToEvKwh} kWh`} />
          <MetricRow label="Curtailed / unused" value={`${m.renewableCurtailedKwh} kWh`} />
          <MetricRow label="Utilization" value={`${m.renewableUtilizationPct}%`} tone="text-renewable" />
        </div>

        <div className="rounded-md border bg-card p-3.5">
          <h4 className="mb-2 font-mono text-[10px] uppercase tracking-wider text-teal">Battery Performance</h4>
          <MetricRow label="Total throughput" value={`${m.totalThroughputKwh} kWh`} />
          <MetricRow label="Addl. cycling vs. unc." value={`${m.additionalCycling} eq. cycles`} />
          <MetricRow label="Vehicles failing target" value={`${m.vehiclesFailingTarget}`} />
        </div>
      </div>
    </div>
  );
}