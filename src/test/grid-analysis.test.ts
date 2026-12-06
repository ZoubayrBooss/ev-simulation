import { describe, expect, it } from "vitest";
import { computeGridAnalysis } from "@/lib/grid-analysis";
import { runSimulation } from "@/lib/simulation/engine";
import { DEFAULT_SIMULATION_CONFIG, STEPS } from "@/lib/simulation/profiles";

describe("Grid Analysis calculations", () => {
  it("computes net load as baseline demand minus renewable generation for all 96 steps", () => {
    const sim = runSimulation(DEFAULT_SIMULATION_CONFIG);
    const analysis = computeGridAnalysis(sim.results.v1g, DEFAULT_SIMULATION_CONFIG.maxGridCapacityKw);

    expect(analysis.points).toHaveLength(STEPS);
    for (const p of analysis.points) {
      expect(p.netLoadNoEvKw).toBeCloseTo(p.baseDemandKw - p.renewableKw, 1);
      expect(p.feederHeadroomKw).toBeCloseTo(DEFAULT_SIMULATION_CONFIG.maxGridCapacityKw - p.gridPowerWithEvKw, 1);
    }
  });

  it("computes positive upward ramp rates during the evening solar drop and valid curtailment share", () => {
    const sim = runSimulation(DEFAULT_SIMULATION_CONFIG);
    const analysis = computeGridAnalysis(sim.results.v2g, DEFAULT_SIMULATION_CONFIG.maxGridCapacityKw);

    expect(analysis.summary.maxUpwardNetRampKwPerH).toBeGreaterThan(0);
    expect(analysis.summary.curtailmentPct).toBeGreaterThanOrEqual(0);
    expect(analysis.summary.curtailmentPct).toBeLessThanOrEqual(100);
    expect(analysis.summary.peakNetLoadNoEvKw).toBeGreaterThan(analysis.summary.minNetLoadNoEvKw);
  });
});