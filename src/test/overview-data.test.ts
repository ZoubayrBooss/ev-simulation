import { describe, expect, it } from "vitest";
import { deriveOverview } from "@/lib/overview-data";
import { runSimulation } from "@/lib/simulation/engine";
import { DEFAULT_SIMULATION_CONFIG } from "@/lib/simulation/profiles";

describe("Overview simulation integration", () => {
  it("reads the executed fleet configuration rather than default placeholder totals", () => {
    const output = runSimulation({ ...DEFAULT_SIMULATION_CONFIG, vehicleCount: 6, avgBatteryCapacity: 80 });
    const data = deriveOverview(output, "v1g", 20);
    expect(data.step).toEqual(output.results.v1g.steps[20]);
    expect(data.result).toBe(output.results.v1g);
    expect(data.batteryCapacityKwh).toBeGreaterThan(0);
    expect(data.batteryCapacityKwh).toBeLessThan(1200);
    expect(data.step?.connectedCount).toBeLessThanOrEqual(6);
  });
  it("changes the displayed snapshot and strategy without mixing result sources", () => {
    const output = runSimulation(DEFAULT_SIMULATION_CONFIG);
    expect(deriveOverview(output, "uncontrolled", 0).step?.timeLabel).toBe("00:00");
    expect(deriveOverview(output, "v2g", 74).step?.timeLabel).toBe("18:30");
    expect(deriveOverview(output, "v2g", 74).step?.gridPowerKw).toBe(output.results.v2g.steps[74]?.gridPowerKw);
  });
});