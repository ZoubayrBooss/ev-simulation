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

  it("uses consecutive 15-minute intervals for ramp rates without wrapping the first sample", () => {
    const sim = runSimulation(DEFAULT_SIMULATION_CONFIG);
    const template = sim.results.v1g.steps[0];
    if (!template) throw new Error("Missing simulation sample");
    const analysis = computeGridAnalysis({ ...sim.results.v1g, steps: [
      { ...template, step: 0, timeLabel: "23:45", baseDemandKw: 100, renewableKw: 40, gridPowerKw: 70, renewableCurtailedKw: 10, gridViolation: false },
      { ...template, step: 1, timeLabel: "00:00", baseDemandKw: 130, renewableKw: 20, gridPowerKw: 140, renewableCurtailedKw: 0, gridViolation: true },
    ] }, 120);
    expect(analysis.points[0]?.netLoadRampKwPerH).toBe(0);
    expect(analysis.points[1]?.netLoadRampKwPerH).toBe(200);
    expect(analysis.points[1]?.gridLoadRampKwPerH).toBe(280);
    expect(analysis.summary.maxUpwardNetRampTime).toBe("00:00");
    expect(analysis.summary.minHeadroomKw).toBe(-20);
    expect(analysis.summary.violationSteps).toBe(1);
    expect(analysis.summary.totalRenewableKwh).toBe(15);
    expect(analysis.summary.totalCurtailedKwh).toBe(2.5);
    expect(analysis.summary.curtailmentPct).toBe(16.7);
  });

  it("reports zero renewable energy and curtailment share when generation is disabled", () => {
    const sim = runSimulation({ ...DEFAULT_SIMULATION_CONFIG, solarPeakKw: 0, windEnabled: false });
    const analysis = computeGridAnalysis(sim.results.v1g, 220);
    expect(analysis.summary.totalRenewableKwh).toBe(0);
    expect(analysis.summary.curtailmentPct).toBe(0);
    for (const point of analysis.points) expect(point.netLoadNoEvKw).toBe(point.baseDemandKw);
  });
});