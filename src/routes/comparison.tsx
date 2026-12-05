import { createFileRoute, Link } from "@tanstack/react-router";
import { SlidersHorizontal } from "lucide-react";
import { useSimulation } from "@/lib/simulation/context";
import type { StrategyId } from "@/lib/simulation/types";
import { ComparisonCharts } from "@/components/comparison/comparison-charts";

export const Route = createFileRoute("/comparison")({
  head: () => ({
    meta: [
      { title: "Comparison — EV Grid Intelligence" },
      { name: "description", content: "Side-by-side comparison of charging strategies and their grid performance indicators." },
      { property: "og:title", content: "Comparison — EV Grid Intelligence" },
      { property: "og:description", content: "Side-by-side comparison of charging strategies and their grid performance indicators." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparisonPage,
});

const STRATEGY_ORDER: { id: StrategyId; title: string; subtitle: string }[] = [
  { id: "uncontrolled", title: "Uncontrolled", subtitle: "Baseline immediate charging" },
  { id: "v1g", title: "V1G Smart Charging", subtitle: "Unidirectional valley-filling" },
  { id: "v2g", title: "V2G Bidirectional", subtitle: "Peak shaving + grid export" },
];

const STRATEGY_NAME: Record<StrategyId, string> = {
  uncontrolled: "Uncontrolled",
  v1g: "V1G Smart Charging",
  v2g: "V2G Bidirectional",
};

function ComparisonPage() {
  const { output } = useSimulation();
  const { summary } = output;

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary">Strategy comparison · Simulated outputs</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Uncontrolled vs. V1G vs. V2G</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            All metrics and curves are computed from the active {output.config.vehicleCount}-vehicle, 24-hour simulation under identical initial conditions.
          </p>
        </div>
        <Link
          to="/simulation"
          className="inline-flex items-center gap-1.5 rounded border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20"
        >
          <SlidersHorizontal className="size-3.5" />
          Edit simulation parameters
        </Link>
      </header>

      <ComparisonCharts output={output} />

      <section className="grid gap-4 md:grid-cols-3">
        {STRATEGY_ORDER.map(({ id, title, subtitle }) => {
          const m = output.results[id].metrics;
          return (
            <div key={id} className="rounded-md border bg-card p-4">
              <div className="border-b pb-2.5">
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              </div>
              <dl className="mt-3 space-y-1.5 text-xs">
                <div className="flex justify-between"><dt className="text-muted-foreground">Peak grid demand</dt><dd className="font-mono font-medium">{m.maxGridDemandKw} kW</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Peak reduction</dt><dd className="font-mono text-renewable">{m.peakReductionPct}%</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Grid violations</dt><dd className={`font-mono ${m.gridViolations > 0 ? "text-destructive" : "text-renewable"}`}>{m.gridViolations} steps</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Renewable utilization</dt><dd className="font-mono text-renewable">{m.renewableUtilizationPct}%</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">V2G exported energy</dt><dd className="font-mono">{m.totalExportedEnergyKwh} kWh</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Vehicles reaching target</dt><dd className="font-mono">{m.vehiclesReachingTarget} / {output.config.vehicleCount}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Unmet departure energy</dt><dd className="font-mono">{m.unmetDepartureEnergyKwh} kWh</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Battery throughput</dt><dd className="font-mono">{m.totalThroughputKwh} kWh</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Additional cycling</dt><dd className="font-mono">{m.additionalCycling} eq. cycles</dd></div>
              </dl>
            </div>
          );
        })}
      </section>

      <section className="rounded-md border bg-card p-4 space-y-2.5">
        <h2 className="text-sm font-semibold">Data-driven performance summary</h2>
        <ul className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
          <li>
            <strong className="text-foreground">Lowest peak demand:</strong> {STRATEGY_NAME[summary.lowestPeakStrategy]} at{" "}
            <span className="font-mono text-foreground">{summary.lowestPeakKw} kW</span> (feeder limit: {output.config.maxGridCapacityKw} kW).
          </li>
          <li>
            <strong className="text-foreground">Highest renewable utilization:</strong> {STRATEGY_NAME[summary.bestRenewableStrategy]} at{" "}
            <span className="font-mono text-renewable">{summary.bestRenewableUtilizationPct}%</span> of available generation.
          </li>
          <li>
            <strong className="text-foreground">Departure SOC compliance:</strong> {summary.departureSummary}
          </li>
          <li>
            <strong className="text-foreground">Grid support vs. battery trade-off:</strong> {summary.tradeoffSummary}
          </li>
        </ul>
      </section>
    </div>
  );
}
