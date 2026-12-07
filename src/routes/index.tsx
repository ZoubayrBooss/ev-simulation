import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/layout/page-section";
import { KpiCards } from "@/components/overview/kpi-cards";
import { DynamicEnergyFlow } from "@/components/simulation/dynamic-energy-flow";
import { DemandChart } from "@/components/overview/demand-chart";
import { TechnologyCards } from "@/components/overview/technology-cards";
import { useSimulation } from "@/lib/simulation/context";
import { deriveOverview } from "@/lib/overview-data";

const STRATEGIES = [{ id: "uncontrolled", name: "Uncontrolled" }, { id: "v1g", name: "V1G Smart" }, { id: "v2g", name: "V2G Bidirectional" }] as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — EV Grid Intelligence" },
      { name: "description", content: "Engineering dashboard exploring how V1G, V2G and V2X electric vehicle charging interacts with the electrical grid." },
      { property: "og:title", content: "Overview — EV Grid Intelligence" },
      { property: "og:description", content: "Engineering dashboard exploring EV–grid interaction through V1G, V2G and V2X." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

function Overview() {
  const { output, selectedStrategy, setSelectedStrategy, selectedStep, setSelectedStep } = useSimulation();
  const { result, step, batteryCapacityKwh } = useMemo(() => deriveOverview(output, selectedStrategy, selectedStep), [output, selectedStrategy, selectedStep]);
  if (!step) return <p className="p-6 text-muted-foreground">No simulation samples available.</p>;
  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary">System overview</p>
          <h1 className="mt-1 text-2xl font-semibold">EV Grid Intelligence</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Active {output.config.vehicleCount}-vehicle scenario · 24 hours · 15-minute samples.
            Computed from synthetic inputs, not measured grid or vehicle data.
          </p>
        </div>
        <Button asChild size="lg" className="shrink-0">
          <Link to="/simulation">Open simulation workspace <ArrowRight /></Link>
        </Button>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y py-3">
        <div role="group" aria-label="Overview charging strategy" className="flex flex-wrap gap-1">
          {STRATEGIES.map(({ id, name }) => <Button key={id} size="sm" variant={selectedStrategy === id ? "secondary" : "ghost"} aria-pressed={selectedStrategy === id} onClick={() => setSelectedStrategy(id)}>{name}</Button>)}
        </div>
        <label className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          Snapshot <span className="font-mono text-primary">{step.timeLabel}</span>
          <input type="range" aria-label="Overview snapshot time" min={0} max={result.steps.length - 1} value={selectedStep} onChange={(e) => setSelectedStep(Number(e.target.value))} className="w-36 accent-primary" />
        </label>
      </div>

      <KpiCards step={step} batteryCapacityKwh={batteryCapacityKwh} vehicleCount={output.config.vehicleCount} />

      <div className="grid gap-5 xl:grid-cols-2">
        <DynamicEnergyFlow step={step} strategy={selectedStrategy} />
        <Panel title="24-hour electricity demand" subtitle={`Active strategy · Feeder capacity ${output.config.maxGridCapacityKw} kW (dashed red line)`}>
          <DemandChart steps={result.steps} capacityKw={output.config.maxGridCapacityKw} selectedTime={step.timeLabel} />
        </Panel>
      </div>

      <div>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-sm font-semibold">Technologies</h2>
          <Link to="/technology" className="text-xs text-primary hover:underline">Technology guide →</Link>
        </div>
        <TechnologyCards />
      </div>
    </div>
  );
}
