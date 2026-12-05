import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useSimulation } from "@/lib/simulation/context";
import type { StrategyId } from "@/lib/simulation/types";
import { SimulationConfigPanel } from "@/components/simulation/config-panel";
import { DynamicEnergyFlow } from "@/components/simulation/dynamic-energy-flow";
import { StrategyResults } from "@/components/simulation/strategy-results";

export const Route = createFileRoute("/simulation")({
  head: () => ({
    meta: [
      { title: "Simulation — EV Grid Intelligence" },
      { name: "description", content: "Central workspace for configuring and running V1G and V2G charging-strategy simulations." },
      { property: "og:title", content: "Simulation — EV Grid Intelligence" },
      { property: "og:description", content: "Central workspace for configuring and running V1G and V2G charging-strategy simulations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SimulationPage,
});

const STRATEGIES: { id: StrategyId; label: string; sub: string }[] = [
  { id: "uncontrolled", label: "Uncontrolled", sub: "Immediate max-power charging" },
  { id: "v1g", label: "V1G Smart", sub: "Valley-filling & solar alignment" },
  { id: "v2g", label: "V2G Bidirectional", sub: "Peak shaving with battery export" },
];

function SimulationPage() {
  const {
    config,
    setConfig,
    output,
    selectedStrategy,
    setSelectedStrategy,
    selectedStep,
    setSelectedStep,
    isRunning,
    errors,
    execute,
    resetDefaults,
  } = useSimulation();

  const activeResult = output.results[selectedStrategy];
  const step = activeResult.steps[selectedStep] ?? activeResult.steps[0]!;

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary">Simulation workspace · Simulated data</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">V1G / V2G Charging Simulation</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Configure fleet, grid, and renewable parameters, then inspect deterministic 15-minute energy balance and dispatch across strategies.
          </p>
        </div>
        <Link
          to="/comparison"
          className="inline-flex items-center gap-1.5 rounded border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20"
        >
          Compare all strategies
          <ArrowRight className="size-3.5" />
        </Link>
      </header>

      <SimulationConfigPanel
        config={config}
        onChange={setConfig}
        onRun={() => execute()}
        onReset={resetDefaults}
        isRunning={isRunning}
        errors={errors}
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-md border bg-card p-4">
            <h2 className="mb-2.5 text-sm font-semibold">Active strategy</h2>
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {STRATEGIES.map((s) => {
                const active = selectedStrategy === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedStrategy(s.id)}
                    className={`rounded border px-3 py-2 text-left transition-colors ${
                      active ? "border-primary bg-primary/10 text-foreground" : "border-border bg-panel text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="text-xs font-semibold">{s.label}</div>
                    <div className="text-[11px] text-muted-foreground">{s.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-md border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Time-step inspector</h2>
              <span className="font-mono text-xs text-primary">{step.timeLabel} (step {step.step + 1}/96)</span>
            </div>
            <input
              aria-label="Inspect simulation time step"
              type="range"
              min={0}
              max={95}
              value={selectedStep}
              onChange={(e) => setSelectedStep(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="rounded border bg-panel p-2">
                <div className="text-[10px] text-muted-foreground">Grid power</div>
                <div className={step.gridViolation ? "text-destructive font-semibold" : "text-foreground"}>{step.gridPowerKw} kW</div>
              </div>
              <div className="rounded border bg-panel p-2">
                <div className="text-[10px] text-muted-foreground">Avg fleet SOC</div>
                <div>{step.avgFleetSOC}%</div>
              </div>
              <div className="rounded border bg-panel p-2">
                <div className="text-[10px] text-muted-foreground">EV charge / export</div>
                <div>+{step.evChargeKw} / -{step.evDischargeKw} kW</div>
              </div>
              <div className="rounded border bg-panel p-2">
                <div className="text-[10px] text-muted-foreground">Renewables</div>
                <div className="text-renewable">{step.renewableKw} kW</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <DynamicEnergyFlow step={step} strategy={selectedStrategy} />
        </div>
      </div>

      <StrategyResults
        result={activeResult}
        maxGridCapacityKw={output.config.maxGridCapacityKw}
        selectedTimeLabel={step.timeLabel}
      />
    </div>
  );
}
