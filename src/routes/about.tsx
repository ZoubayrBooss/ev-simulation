import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/layout/page-section";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — EV Grid Intelligence" },
      { name: "description", content: "Project objectives, methodology and modelling assumptions of EV Grid Intelligence." },
      { property: "og:title", content: "About — EV Grid Intelligence" },
      { property: "og:description", content: "Project objectives, methodology and modelling assumptions of EV Grid Intelligence." },
    ],
  }),
  component: () => (
    <PlaceholderPage eyebrow="About the project" title="Objectives and methodology" description="Project objectives, methodology and modelling assumptions of EV Grid Intelligence." modules={[{ name: "Objectives", detail: "Demonstrate the grid impact of managed and bidirectional EV charging." }, { name: "Methodology", detail: "Staged development: interface first, then validated mathematical models." }, { name: "Assumptions", detail: "All current figures are placeholders and not measured data." }]} />
  ),
});
