import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/layout/page-section";

export const Route = createFileRoute("/comparison")({
  head: () => ({
    meta: [
      { title: "Comparison — EV Grid Intelligence" },
      { name: "description", content: "Side-by-side comparison of charging strategies and their grid performance indicators." },
      { property: "og:title", content: "Comparison — EV Grid Intelligence" },
      { property: "og:description", content: "Side-by-side comparison of charging strategies and their grid performance indicators." },
    ],
  }),
  component: () => (
    <PlaceholderPage eyebrow="Strategy comparison" title="Compare charging strategies" description="Side-by-side comparison of charging strategies and their grid performance indicators." modules={[{ name: "Peak demand", detail: "Peak load and peak-to-average ratio per strategy." }, { name: "Renewable utilisation", detail: "Share of EV energy matched with renewable generation." }, { name: "Battery throughput", detail: "Energy cycled through vehicle batteries and degradation indicators." }]} />
  ),
});
