import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderBadge } from "@/components/layout/page-section";
import { FleetKpis } from "@/components/fleet/fleet-kpis";
import { VehicleTable } from "@/components/fleet/vehicle-table";
import { ChargingStations } from "@/components/fleet/charging-stations";
import { FleetCharts } from "@/components/fleet/fleet-charts";

export const Route = createFileRoute("/ev-charging")({
  head: () => ({
    meta: [
      { title: "EV Charging — EV Grid Intelligence" },
      { name: "description", content: "Electric vehicle fleet composition, battery parameters and charging infrastructure." },
      { property: "og:title", content: "EV Charging — EV Grid Intelligence" },
      { property: "og:description", content: "Electric vehicle fleet composition, battery parameters and charging infrastructure." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FleetDashboard,
});

function FleetDashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      <section className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary">Fleet & infrastructure</p>
          <h2 className="mt-1 text-xl font-semibold">EV fleet and charging</h2>
          <p className="mt-1 text-sm text-muted-foreground">Vehicle readiness, charging activity and infrastructure availability.</p>
        </div>
        <PlaceholderBadge label="Simulated demo data" />
      </section>
      <p className="border-l-2 border-warning/50 pl-3 text-xs text-muted-foreground">Static demonstration snapshot at 14:00 · Not measured telemetry or validated simulation output. Capacity is station-rated; remaining capacity is unused headroom, not a vehicle charging allocation.</p>
      <FleetKpis />
      <FleetCharts />
      <VehicleTable />
      <ChargingStations />
    </div>
  );
}
