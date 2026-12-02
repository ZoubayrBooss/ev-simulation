import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/layout/page-section";

export const Route = createFileRoute("/ev-charging")({
  head: () => ({
    meta: [
      { title: "EV Charging — EV Grid Intelligence" },
      { name: "description", content: "Electric vehicle fleet composition, battery parameters and charging infrastructure." },
      { property: "og:title", content: "EV Charging — EV Grid Intelligence" },
      { property: "og:description", content: "Electric vehicle fleet composition, battery parameters and charging infrastructure." },
    ],
  }),
  component: () => (
    <PlaceholderPage eyebrow="Fleet & infrastructure" title="EV fleet and charging" description="Electric vehicle fleet composition, battery parameters and charging infrastructure." modules={[{ name: "Fleet composition", detail: "Vehicle classes, battery capacities and efficiency parameters." }, { name: "Charging stations", detail: "AC/DC charger ratings, bidirectional capability and availability." }, { name: "Arrival & departure profiles", detail: "Plug-in time distributions and required state of charge at departure." }]} />
  ),
});
