import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Panel } from "@/components/layout/page-section";
import type { GridAnalysisPoint } from "@/lib/grid-analysis";

const TOOLTIP_STYLE = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 6,
  fontSize: 12,
};

export function GridAnalysisCharts({
  points,
  maxGridCapacityKw,
  strategyLabel,
  windEnabled,
}: {
  points: GridAnalysisPoint[];
  maxGridCapacityKw: number;
  strategyLabel: string;
  windEnabled: boolean;
}) {
  return (
    <div className="space-y-4">
      <Panel
        title="Duck curve & net load profile"
        subtitle={`Baseline feeder demand, residual net load (without EVs), and total grid load under ${strategyLabel}`}
      >
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={points} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="timeLabel"
                interval={11}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
              />
              <YAxis width={68} domain={[(min: number) => Math.floor(Math.min(0, min)), (max: number) => Math.ceil(Math.max(max, maxGridCapacityKw) * 1.08)]} tickFormatter={(value: number) => `${Math.round(value)}`} unit=" kW" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={{ color: "var(--foreground)" }} />
              <Legend iconType="plainline" wrapperStyle={{ fontSize: 11 }} />
              <ReferenceLine
                y={maxGridCapacityKw}
                stroke="var(--destructive)"
                strokeDasharray="4 4"
                label={{ value: `Feeder limit (${maxGridCapacityKw} kW)`, position: "insideTopRight", fill: "var(--destructive)", fontSize: 10 }}
              />
              <Area
                type="monotone"
                dataKey="baseDemandKw"
                name="Baseline demand"
                stroke="var(--muted-foreground)"
                fill="var(--muted-foreground)"
                fillOpacity={0.1}
                strokeWidth={1.5}
                strokeDasharray="4 2"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="netLoadNoEvKw"
                name="Net load (base − renewables)"
                stroke="var(--warning)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="gridPowerWithEvKw"
                name={`Total grid load (${strategyLabel})`}
                stroke="var(--primary)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Renewable generation & curtailment"
          subtitle="Available solar/wind generation and modelled curtailed surplus"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="timeLabel"
                  interval={15}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis unit=" kW" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={{ color: "var(--foreground)" }} />
                <Legend iconType="plainline" wrapperStyle={{ fontSize: 11 }} />
                <Area
                  type="monotone"
                  dataKey="solarKw"
                  name="Solar PV"
                  stackId="gen"
                  stroke="var(--renewable)"
                  fill="var(--renewable)"
                  fillOpacity={0.22}
                  strokeWidth={1.5}
                  isAnimationActive={false}
                />
                {windEnabled && (
                  <Area
                    type="monotone"
                    dataKey="windKw"
                    name="Wind"
                    stackId="gen"
                    stroke="var(--primary)"
                    fill="var(--primary)"
                    fillOpacity={0.18}
                    strokeWidth={1.5}
                    isAnimationActive={false}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="renewableCurtailedKw"
                  name="Curtailed surplus"
                  stroke="var(--destructive)"
                  fill="var(--destructive)"
                  fillOpacity={0.25}
                  strokeWidth={1.5}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Net-load ramp rate (kW/h)"
          subtitle="Change between consecutive 15-minute samples; positive values indicate rising demand"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="timeLabel"
                  interval={15}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis width={56} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={{ color: "var(--foreground)" }} />
                <Legend iconType="square" wrapperStyle={{ fontSize: 11 }} />
                <ReferenceLine y={0} stroke="var(--border)" />
                <Bar dataKey="netLoadRampKwPerH" name="Net load ramp (no EV)" fill="var(--warning)" fillOpacity={0.65} isAnimationActive={false} />
                <Bar dataKey="gridLoadRampKwPerH" name={`Grid ramp (${strategyLabel})`} fill="var(--primary)" fillOpacity={0.85} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  );
}