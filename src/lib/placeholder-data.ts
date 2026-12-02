/**
 * ILLUSTRATIVE PLACEHOLDER DATA — not measured, not simulated.
 * Replaced by the simulation engine in a later stage.
 */
export const KPIS = [
  { label: "Connected EVs", value: "120", unit: "vehicles", note: "Placeholder fleet size" },
  { label: "Total Battery Capacity", value: "7.2", unit: "MWh", note: "Assumes 60 kWh / vehicle" },
  { label: "Current Grid Demand", value: "48.5", unit: "MW", note: "Illustrative feeder load" },
  { label: "Renewable Contribution", value: "32", unit: "%", note: "Illustrative share" },
] as const;

// Shape-only curves: residential-style baseline + evening uncontrolled EV peak.
const baseline = [30, 28, 27, 26, 27, 30, 36, 42, 44, 43, 42, 42, 41, 40, 40, 42, 46, 52, 55, 53, 49, 44, 38, 33];
const ev = [3, 2, 1.5, 1, 1, 1, 1.5, 2, 2, 1.5, 1.5, 1.5, 1.5, 2, 2, 3, 5, 8, 10, 9, 7, 6, 5, 4];

export const DEMAND_24H = baseline.map((b, h) => ({
  hour: `${String(h).padStart(2, "0")}:00`,
  baseline: b,
  ev: ev[h] ?? 0,
}));
