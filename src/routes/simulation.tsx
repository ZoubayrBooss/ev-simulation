import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/layout/page-section";

export const Route = createFileRoute("/simulation")({
  head: () => ({
    meta: [
      { title: "Simulation — EV Grid Intelligence" },
      { name: "description", content: "Central workspace for configuring and running V1G and V2G charging-strategy simulations." },
      { property: "og:title", content: "Simulation — EV Grid Intelligence" },
      { property: "og:description", content: "Central workspace for configuring and running V1G and V2G charging-strategy simulations." },
    ],
  }),
  component: () => (
    <PlaceholderPage eyebrow="Simulation workspace" title="V1G / V2G simulation" description="Central workspace for configuring and running V1G and V2G charging-strategy simulations." modules={[{ name: "Scenario configuration", detail: "Fleet size, grid profile, renewable mix and time horizon inputs." }, { name: "Charging strategy", detail: "Uncontrolled, V1G smart charging or V2G bidirectional dispatch." }, { name: "Results timeline", detail: "Load, state of charge and renewable utilisation over time — pending validated models." }]} />
  ),
});
