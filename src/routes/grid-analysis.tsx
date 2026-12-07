import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SlidersHorizontal } from "lucide-react";
import { useSimulation } from "@/lib/simulation/context";
import type { StrategyId } from "@/lib/simulation/types";
import { computeGridAnalysis } from "@/lib/grid-analysis";
import { GridAnalysisCharts } from "@/components/grid-analysis/grid-charts";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/grid-analysis")({
  head: () => ({
    meta: [
      { title: "Grid Analysis — EV Grid Intelligence" },
      { name: "description", content: "Electricity demand, renewable production and grid behaviour analysis." },
      { property: "og:title", content: "Grid Analysis — EV Grid Intelligence" },
      { property: "og:description", content: "Electricity demand, renewable production and grid behaviour analysis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GridAnalysisPage,
});

const STRATEGY_OPTIONS: { id: StrategyId; label: string }[] = [
  { id: "uncontrolled", label: "Uncontrolled" },
  { id: "v1g", label: "V1G Smart" },
  { id: "v2g", label: "V2G Bidirectional" },
];

const STRATEGY_LABEL: Record<StrategyId, string> = {
  uncontrolled: "Uncontrolled",
  v1g: "V1G Smart",
  v2g: "V2G Bidirectional",
};

function GridAnalysisPage() {
  const { output, selectedStrategy, setSelectedStrategy } = useSimulation();
  const activeResult = output.results[selectedStrategy];

  const analysis = useMemo(
    () => computeGridAnalysis(activeResult, output.config.maxGridCapacityKw),
    [activeResult, output.config.maxGridCapacityKw],
  );

  const { summary, points } = analysis;
  const strategyLabel = STRATEGY_LABEL[selectedStrategy];

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary">Grid analysis · Simulated profiles</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Demand, Renewables &amp; Net Load</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Synthetic 24-hour feeder profiles · {output.config.vehicleCount} vehicles · 15-minute resolution · Start {output.config.startTime}. Not measured grid data.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap rounded border bg-card p-0.5" role="group" aria-label="Select EV strategy overlay">
            {STRATEGY_OPTIONS.map((opt) => {
              const active = selectedStrategy === opt.id;
              return (
                <Button
                  key={opt.id}
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-pressed={active}
                  onClick={() => setSelectedStrategy(opt.id)}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </Button>
              );
            })}
          </div>
          <Button asChild size="sm" variant="outline"><Link
            to="/simulation"
            className="inline-flex items-center gap-1.5 rounded border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20"
          >
            <SlidersHorizontal className="size-3.5" />
            Edit parameters
          </Link></Button>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border bg-card p-3.5">
          <div className="text-[11px] text-muted-foreground">Peak net load (no EV)</div>
          <div className="mt-1 font-mono text-xl font-semibold">{summary.peakNetLoadNoEvKw} kW</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">Minimum net load: {summary.minNetLoadNoEvKw} kW</div>
        </div>
        <div className="rounded-md border bg-card p-3.5">
          <div className="text-[11px] text-muted-foreground">Total renewable energy</div>
          <div className="mt-1 font-mono text-xl font-semibold text-renewable">{summary.totalRenewableKwh} kWh</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            Curtailed: {summary.totalCurtailedKwh} kWh ({summary.curtailmentPct}%)
          </div>
        </div>
        <div className="rounded-md border bg-card p-3.5">
          <div className="text-[11px] text-muted-foreground">Max upward net ramp</div>
          <div className="mt-1 font-mono text-xl font-semibold text-warning">{summary.maxUpwardNetRampKwPerH} kW/h</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">Peak ramp at {summary.maxUpwardNetRampTime}</div>
        </div>
        <div className="rounded-md border bg-card p-3.5">
          <div className="text-[11px] text-muted-foreground">Minimum feeder headroom</div>
          <div className={`mt-1 font-mono text-xl font-semibold ${summary.minHeadroomKw < 0 ? "text-destructive" : "text-foreground"}`}>
            {summary.minHeadroomKw} kW
          </div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            {summary.violationSteps > 0 ? `${summary.violationSteps} overload steps` : `Within ${output.config.maxGridCapacityKw} kW limit`}
          </div>
        </div>
      </section>

      <GridAnalysisCharts
        points={points}
        maxGridCapacityKw={output.config.maxGridCapacityKw}
        strategyLabel={strategyLabel}
        windEnabled={output.config.windEnabled}
      />
    </div>
  );
}
