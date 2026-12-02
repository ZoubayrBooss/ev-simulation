import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/layout/page-section";

export const Route = createFileRoute("/grid-analysis")({
  head: () => ({
    meta: [
      { title: "Grid Analysis — EV Grid Intelligence" },
      { name: "description", content: "Electricity demand, renewable production and grid behaviour analysis." },
      { property: "og:title", content: "Grid Analysis — EV Grid Intelligence" },
      { property: "og:description", content: "Electricity demand, renewable production and grid behaviour analysis." },
    ],
  }),
  component: () => (
    <PlaceholderPage eyebrow="Grid analysis" title="Demand and generation" description="Electricity demand, renewable production and grid behaviour analysis." modules={[{ name: "Load profile", detail: "Baseline feeder demand across daily and seasonal horizons." }, { name: "Renewable production", detail: "PV and wind generation profiles and curtailment." }, { name: "Net load", detail: "Residual demand after renewables, including the duck-curve effect." }]} />
  ),
});
