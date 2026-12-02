import { Activity, BarChart3, BatteryCharging, BookOpen, Gauge, Info, Zap } from "lucide-react";

export const NAV_ITEMS = [
  { title: "Overview", url: "/", icon: Gauge },
  { title: "EV Charging", url: "/ev-charging", icon: BatteryCharging },
  { title: "Simulation", url: "/simulation", icon: Zap },
  { title: "Comparison", url: "/comparison", icon: BarChart3 },
  { title: "Grid Analysis", url: "/grid-analysis", icon: Activity },
  { title: "Technology Guide", url: "/technology", icon: BookOpen },
  { title: "About", url: "/about", icon: Info },
] as const;

export function pageTitleFor(pathname: string): string {
  return NAV_ITEMS.find((i) => i.url === pathname)?.title ?? "EV Grid Intelligence";
}
