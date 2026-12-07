import { buildSimFleet } from "@/lib/simulation/profiles";
import type { SimulationOutput, StrategyId } from "@/lib/simulation/types";

export function deriveOverview(output: SimulationOutput, strategy: StrategyId, selectedStep: number) {
  const result = output.results[strategy];
  const step = result.steps[selectedStep] ?? result.steps[0];
  const fleet = buildSimFleet(output.config);
  const batteryCapacityKwh = fleet.vehicles.reduce((total, vehicle) => total + vehicle.batteryCapacity, 0);
  return { result, step, batteryCapacityKwh: Math.round(batteryCapacityKwh * 10) / 10 };
}