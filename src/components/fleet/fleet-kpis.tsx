import { Battery, Car, Cable, PlugZap, Zap } from "lucide-react";
import { fleetMetrics, STATIONS, VEHICLES } from "@/lib/fleet-data";

export function FleetKpis() {
  const m = fleetMetrics(VEHICLES, STATIONS);
  const items = [
    { label: "Registered EVs", value: m.registered, unit: "vehicles", note: "Demonstration fleet", icon: Car },
    { label: "Currently connected", value: m.connected, unit: "vehicles", note: `${m.registered - m.connected} disconnected`, icon: Cable },
    { label: "Currently charging", value: m.charging, unit: "vehicles", note: `${m.connected - m.charging} connected & idle`, icon: PlugZap },
    { label: "Installed battery capacity", value: m.batteryKwh, unit: "kWh", note: "All registered vehicles", icon: Battery },
    { label: "Available charging capacity", value: m.installedPowerKw, unit: "kW", note: `${m.chargingPowerKw} kW in use · ${m.availablePowerKw} kW remaining`, icon: Zap },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
      {items.map((i) => (
        <div key={i.label} className="panel relative overflow-hidden p-4">
          <div className="accent-bar absolute inset-x-0 top-0 h-px opacity-60" />
          <div className="flex items-center justify-between gap-2"><p className="text-xs text-muted-foreground">{i.label}</p><i.icon className="size-4 shrink-0 text-teal" /></div>
          <p className="mt-3 font-mono text-2xl font-medium tabular-nums">{i.value}<span className="ml-1 text-xs text-muted-foreground">{i.unit}</span></p>
          <p className="mt-1 text-[11px] text-muted-foreground">{i.note}</p>
        </div>
      ))}
    </div>
  );
}
