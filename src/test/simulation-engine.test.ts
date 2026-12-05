import { describe, expect, it } from "vitest";
import { runSimulation } from "@/lib/simulation/engine";
import { DEFAULT_SIMULATION_CONFIG, STEPS, validateSimulationConfig } from "@/lib/simulation/profiles";

describe("EV Grid Simulation Engine", () => {
  it("produces deterministic 96-step results for all three strategies", () => {
    const a = runSimulation(DEFAULT_SIMULATION_CONFIG);
    const b = runSimulation(DEFAULT_SIMULATION_CONFIG);
    expect(a.results.uncontrolled.steps).toHaveLength(STEPS);
    expect(a.results.v1g.steps).toHaveLength(STEPS);
    expect(a.results.v2g.steps).toHaveLength(STEPS);
    expect(a.results.v1g.metrics).toEqual(b.results.v1g.metrics);
    expect(a.results.v2g.metrics).toEqual(b.results.v2g.metrics);
  });

  it("enforces physical bounds: SOC within [minReserve, 100] and no V1G/Uncontrolled export", () => {
    const out = runSimulation(DEFAULT_SIMULATION_CONFIG);
    expect(out.results.uncontrolled.metrics.totalExportedEnergyKwh).toBe(0);
    expect(out.results.v1g.metrics.totalExportedEnergyKwh).toBe(0);
    for (const strat of ["uncontrolled", "v1g", "v2g"] as const) {
      for (const s of out.results[strat].steps) {
        expect(s.avgFleetSOC).toBeGreaterThanOrEqual(DEFAULT_SIMULATION_CONFIG.minSOCReserve - 0.5);
        expect(s.avgFleetSOC).toBeLessThanOrEqual(100.1);
      }
    }
  });

  it("reduces or matches peak grid demand with V1G and V2G compared to Uncontrolled", () => {
    const out = runSimulation(DEFAULT_SIMULATION_CONFIG);
    const uncPeak = out.results.uncontrolled.metrics.maxGridDemandKw;
    const v1gPeak = out.results.v1g.metrics.maxGridDemandKw;
    const v2gPeak = out.results.v2g.metrics.maxGridDemandKw;
    expect(v1gPeak).toBeLessThanOrEqual(uncPeak);
    expect(v2gPeak).toBeLessThanOrEqual(v1gPeak);
  });

  it("rejects invalid configuration inputs", () => {
    expect(validateSimulationConfig({ ...DEFAULT_SIMULATION_CONFIG, vehicleCount: 0 }).length).toBeGreaterThan(0);
    expect(validateSimulationConfig({ ...DEFAULT_SIMULATION_CONFIG, minSOCReserve: 90, initialSOC: 40 }).length).toBeGreaterThan(0);
  });
});