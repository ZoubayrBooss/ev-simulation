import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, PlaceholderBadge } from "@/components/layout/page-section";
import { KpiCards } from "@/components/overview/kpi-cards";
import { EnergyFlow } from "@/components/overview/energy-flow";
import { DemandChart } from "@/components/overview/demand-chart";
import { TechnologyCards } from "@/components/overview/technology-cards";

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
  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-6">
      <section className="panel grid-bg flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary">System overview</p>
          <h2 className="mt-1 text-xl font-semibold">Electric vehicles as active grid assets</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            An interactive platform for studying how smart charging (V1G), bidirectional charging (V2G) and
            vehicle-to-everything (V2X) affect grid demand, renewable utilisation and storage. All values shown
            at this stage are illustrative placeholders.
          </p>
        </div>
        <Button asChild size="lg" className="shrink-0">
          <Link to="/simulation">Open simulation workspace <ArrowRight /></Link>
        </Button>
      </section>

      <KpiCards />

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Energy flow topology" subtitle="Conceptual power paths between system components" action={<PlaceholderBadge label="Schematic" />}>
          <EnergyFlow />
        </Panel>
        <Panel title="24-hour electricity demand" subtitle="Baseline load vs. uncontrolled EV charging (stacked)" action={<PlaceholderBadge />}>
          <DemandChart />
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
