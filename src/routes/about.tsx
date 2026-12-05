import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — EV Grid Intelligence" },
      { name: "description", content: "Project objectives, methodology and modelling assumptions of EV Grid Intelligence." },
      { property: "og:title", content: "About — EV Grid Intelligence" },
      { property: "og:description", content: "Project objectives, methodology and modelling assumptions of EV Grid Intelligence." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <header className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-primary">About the project</p>
        <h1 className="text-2xl font-semibold tracking-tight">Objectives, methodology & mathematical model</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          EV Grid Intelligence is an educational engineering platform demonstrating how electric vehicle charging strategies (Uncontrolled, V1G, and V2G) interact with distribution feeders and renewable generation.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-md border bg-card p-4 space-y-2">
          <h2 className="text-sm font-semibold">Project objectives</h2>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-muted-foreground">
            <li>Illustrate the grid-level impact of uncoordinated EV charging versus managed unidirectional (V1G) and bidirectional (V2G) dispatch.</li>
            <li>Expose physical constraints—charger limits, station capacity, battery efficiency losses, and SOC reserves—rather than simplified percentage claims.</li>
            <li>Provide a transparent, deterministic workspace suitable for university engineering coursework and technical presentations.</li>
          </ul>
        </div>

        <div className="rounded-md border bg-card p-4 space-y-2">
          <h2 className="text-sm font-semibold">Simulation methodology</h2>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-muted-foreground">
            <li>All three strategies evaluate the exact same 24-hour horizon at 15-minute resolution (96 steps, Δt = 0.25 h).</li>
            <li>Identical initial SOC, departure schedules, charging station limits, base feeder load, and renewable profiles are enforced across every strategy.</li>
            <li>Infeasible departure targets are tracked explicitly as unmet departure energy rather than silently relaxing physical power limits.</li>
          </ul>
        </div>
      </section>

      <section className="rounded-md border bg-card p-4 space-y-3">
        <h2 className="text-sm font-semibold">Mathematical formulation</h2>
        <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
          <div className="rounded border bg-panel p-3 space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-primary">Battery charging</div>
            <div>E(t+1) = E(t) + P_charge(t) × Δt × η_charge</div>
          </div>
          <div className="rounded border bg-panel p-3 space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-warning">Battery discharging (V2G)</div>
            <div>E(t+1) = E(t) − P_discharge(t) × Δt / η_discharge</div>
          </div>
          <div className="rounded border bg-panel p-3 space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-teal">State of charge</div>
            <div>SOC(t) = (E(t) / E_max) × 100%</div>
          </div>
          <div className="rounded border bg-panel p-3 space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-renewable">Grid power balance</div>
            <div>P_grid(t) = P_base(t) + P_EV_chg(t) − P_EV_dis(t) − P_ren(t)</div>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Renewable generation serves base load first, then surplus renewable power supplies EV charging, and any remaining excess is counted as curtailed—preventing double-counting. Equivalent additional battery cycling is estimated as extra energy throughput relative to Uncontrolled divided by twice total fleet battery capacity.
        </p>
      </section>

      <section className="rounded-md border bg-card p-4 space-y-2.5">
        <h2 className="text-sm font-semibold">Charging strategies & assumptions</h2>
        <div className="grid gap-3 md:grid-cols-3 text-xs leading-relaxed text-muted-foreground">
          <div className="rounded border bg-panel p-3">
            <div className="mb-1 font-semibold text-foreground">Uncontrolled</div>
            Vehicles charge immediately upon connection at maximum available power until reaching target SOC, respecting station capacity limits.
          </div>
          <div className="rounded border bg-panel p-3">
            <div className="mb-1 font-semibold text-foreground">V1G Smart Charging</div>
            Water-filling heuristic that shifts EV charging into low net-demand valleys and high-solar periods while prioritizing tight departure schedules.
          </div>
          <div className="rounded border bg-panel p-3">
            <div className="mb-1 font-semibold text-foreground">V2G Bidirectional</div>
            Extends V1G by discharging bidirectional vehicles during peak net demand only when energy can be replenished in lower-demand intervals without breaching minimum SOC reserve or departure targets.
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/30 bg-primary/5 p-4">
        <p className="max-w-2xl text-xs text-muted-foreground">
          <strong className="text-foreground">Simulated data notice:</strong> All fleet schedules, feeder demand curves, and solar/wind profiles are synthetic engineering models for educational demonstration—not live utility telemetry.
        </p>
        <Link
          to="/simulation"
          className="inline-flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
        >
          Open Simulation
          <ArrowRight className="size-3.5" />
        </Link>
      </section>
    </div>
  );
}
