import { fleetMetrics, STATIONS, VEHICLES } from "./fleet-data";
import type { Vehicle } from "./vehicle-model";

export function socDistribution(vehicles: Vehicle[]) {
  return [
    { range: "0–19%", min: 0, max: 19 },
    { range: "20–39%", min: 20, max: 39 },
    { range: "40–59%", min: 40, max: 59 },
    { range: "60–79%", min: 60, max: 79 },
    { range: "80–100%", min: 80, max: 100 },
  ].map((bin) => ({ range: bin.range, vehicles: vehicles.filter((v) => v.currentSOC >= bin.min && v.currentSOC <= bin.max).length }));
}

// Hand-authored illustrative history, not telemetry or a simulation algorithm.
// The last point is the 14:00 fleet snapshot; no future prediction is implied.
const DEMO_HISTORY = [
  { time: "07:00", consumed: 0 },
  { time: "08:00", consumed: 11 },
  { time: "09:00", consumed: 40.4 },
  { time: "10:00", consumed: 51.4 },
  { time: "11:00", consumed: 84.4 },
  { time: "12:00", consumed: 95.4 },
  { time: "13:00", consumed: 84.4 },
];

export function chargingTimeline() {
  const totals = fleetMetrics(VEHICLES, STATIONS);
  return [...DEMO_HISTORY, { time: "14:00", consumed: totals.chargingPowerKw }].map((p) => ({
    ...p,
    capacity: totals.installedPowerKw,
    remaining: Math.round((totals.installedPowerKw - p.consumed) * 10) / 10,
  }));
}