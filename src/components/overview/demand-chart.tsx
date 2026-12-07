import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TimeStepResult } from "@/lib/simulation/types";

export function DemandChart({ steps, capacityKw, selectedTime }: { steps: TimeStepResult[]; capacityKw: number; selectedTime: string }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={steps} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="timeLabel" interval={15} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={{ stroke: "var(--border)" }} tickLine={false} />
          <YAxis width={62} domain={[(min: number) => Math.floor(Math.min(0, min)), (max: number) => Math.ceil(Math.max(max, capacityKw) * 1.1)]} tickFormatter={(value: number) => `${Math.round(value)}`} unit=" kW" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Legend iconType="plainline" wrapperStyle={{ fontSize: 10 }} />
          <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 }} labelStyle={{ color: "var(--foreground)" }} />
          <ReferenceLine y={capacityKw} stroke="var(--destructive)" strokeDasharray="4 4" />
          <ReferenceLine x={selectedTime} stroke="var(--muted-foreground)" strokeDasharray="3 3" />
          <Line type="linear" dataKey="baseDemandKw" name="Baseline demand" stroke="var(--muted-foreground)" strokeDasharray="4 2" dot={false} strokeWidth={1.5} isAnimationActive={false} />
          <Line type="linear" dataKey="gridPowerKw" name="Net grid power" stroke="var(--primary)" dot={false} strokeWidth={2} isAnimationActive={false} />
          <Line type="linear" dataKey="renewableKw" name="Renewables" stroke="var(--renewable)" dot={false} strokeWidth={1.5} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
