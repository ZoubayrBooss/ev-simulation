import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/components/layout/page-section";

export const Route = createFileRoute("/technology")({
  head: () => ({
    meta: [
      { title: "Technology Guide — EV Grid Intelligence" },
      { name: "description", content: "Educational explanations of V1G smart charging, V2G bidirectional charging and V2X applications." },
      { property: "og:title", content: "Technology Guide — EV Grid Intelligence" },
      { property: "og:description", content: "Educational explanations of V1G smart charging, V2G bidirectional charging and V2X applications." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <PlaceholderPage eyebrow="Technology guide" title="V1G, V2G and V2X explained" description="Educational explanations of V1G smart charging, V2G bidirectional charging and V2X applications." modules={[{ name: "V1G — Smart charging", detail: "Time-shifted, rate-modulated unidirectional charging." }, { name: "V2G — Vehicle-to-Grid", detail: "Bidirectional power exchange for grid services." }, { name: "V2X — V2H, V2B, V2L", detail: "Direct supply of homes, buildings and loads from the vehicle." }]} />
  ),
});
