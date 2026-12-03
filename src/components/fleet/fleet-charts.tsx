import { Bar, BarChart, CartesianGrid, ComposedChart, Area, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel, PlaceholderBadge } from "@/components/layout/page-section";
import { chargingTimeline, socDistribution } from "@/lib/fleet-analytics";
import { fleetMetrics, STATIONS, VEHICLES } from "@/lib/fleet-data";

const tick = { fill: "var(--muted-foreground)", fontSize: 10 };
const tooltipStyle = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 };

export function FleetCharts() {
  const totals = fleetMetrics(VEHICLES, STATIONS);
  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-[1fr_1.4fr]">
      <Panel title="Battery SOC distribution" subtitle="All 12 registered EVs · Snapshot 14:00" action={<PlaceholderBadge label="Demo" />}>
        <div className="h-56" aria-label="Fleet battery SOC distribution chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={socDistribution(VEHICLES)} margin={{ top: 8, right: 5, left: -25, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="range" tick={tick} tickLine={false} axisLine={{ stroke: "var(--border)" }} interval={0} />
              <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
              <Bar dataKey="vehicles" name="Vehicles" fill="var(--teal)" radius={[3, 3, 0, 0]} maxBarSize={42} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel title="Charging power over time" subtitle="Illustrative history · Ends at the 14:00 fleet snapshot" action={<PlaceholderBadge label="Demo" />}>
        <div className="mb-3 grid grid-cols-3 gap-2 text-[11px]">
          <div className="border-l-2 border-muted-foreground pl-2"><p className="text-muted-foreground">Available capacity</p><p className="mt-1 font-mono">{totals.installedPowerKw} kW</p></div>
          <div className="border-l-2 border-primary pl-2"><p className="text-muted-foreground">Consumed power</p><p className="mt-1 font-mono text-primary">{totals.chargingPowerKw} kW</p></div>
          <div className="border-l-2 border-renewable pl-2"><p className="text-muted-foreground">Remaining capacity</p><p className="mt-1 font-mono text-renewable">{totals.availablePowerKw} kW</p></div>
        </div>
        <div className="h-44" aria-label="Charging power, available capacity and remaining capacity chart">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chargingTimeline()} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="time" tick={tick} tickLine={false} axisLine={{ stroke: "var(--border)" }} minTickGap={20} />
              <YAxis unit=" kW" tick={tick} tickLine={false} axisLine={false} domain={[0, 200]} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="linear" dataKey="consumed" name="Consumed power (kW)" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.12} strokeWidth={2} isAnimationActive={false} />
              <Line dataKey="remaining" name="Remaining capacity (kW)" stroke="var(--renewable)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
              <Line dataKey="capacity" name="Available capacity (kW)" stroke="var(--muted-foreground)" strokeDasharray="5 4" dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">Available = total station-rated capacity. Remaining = available − consumed. Static demo, not measured or optimised.</p>
      </Panel>
    </div>
  );
}