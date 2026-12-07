import { DT_HOURS } from "@/lib/simulation/profiles";
import type { StrategyId, StrategyResult } from "@/lib/simulation/types";

export type GridAnalysisPoint = {
  step: number;
  timeLabel: string;
  baseDemandKw: number;
  solarKw: number;
  windKw: number;
  renewableKw: number;
  netLoadNoEvKw: number;
  gridPowerWithEvKw: number;
  renewableToEvKw: number;
  renewableCurtailedKw: number;
  netLoadRampKwPerH: number;
  gridLoadRampKwPerH: number;
  feederHeadroomKw: number;
};

export type GridAnalysisSummary = {
  strategy: StrategyId;
  peakBaseDemandKw: number;
  peakNetLoadNoEvKw: number;
  minNetLoadNoEvKw: number;
  peakGridWithEvKw: number;
  totalRenewableKwh: number;
  totalCurtailedKwh: number;
  curtailmentPct: number;
  maxUpwardNetRampKwPerH: number;
  maxUpwardNetRampTime: string;
  maxUpwardGridRampKwPerH: number;
  maxUpwardGridRampTime: string;
  minHeadroomKw: number;
  violationSteps: number;
};

export type GridAnalysisResult = {
  points: GridAnalysisPoint[];
  summary: GridAnalysisSummary;
};

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Derives net load (duck curve), renewable curtailment, and ramp-rate metrics
 * directly from a deterministic simulation strategy result.
 */
export function computeGridAnalysis(
  result: StrategyResult,
  maxGridCapacityKw: number,
): GridAnalysisResult {
  const points: GridAnalysisPoint[] = [];

  let peakBaseDemandKw = -Infinity;
  let peakNetLoadNoEvKw = -Infinity;
  let minNetLoadNoEvKw = Infinity;
  let peakGridWithEvKw = -Infinity;
  let totalRenewableKwh = 0;
  let totalCurtailedKwh = 0;
  let maxUpwardNetRampKwPerH = 0;
  let maxUpwardNetRampTime = result.steps[0]?.timeLabel ?? "00:00";
  let maxUpwardGridRampKwPerH = 0;
  let maxUpwardGridRampTime = result.steps[0]?.timeLabel ?? "00:00";
  let minHeadroomKw = Infinity;
  let violationSteps = 0;

  for (let i = 0; i < result.steps.length; i++) {
    const s = result.steps[i];
    if (!s) continue;
    const prev = result.steps[i - 1] ?? s;

    const netLoadNoEvKw = round1(s.baseDemandKw - s.renewableKw);
    const prevNetLoadNoEvKw = prev.baseDemandKw - prev.renewableKw;

    // Ramp rate in kW/h across the 15-minute step (delta kW / 0.25 h)
    const netLoadRampKwPerH = i === 0 ? 0 : round1(((s.baseDemandKw - s.renewableKw) - prevNetLoadNoEvKw) / DT_HOURS);
    const gridLoadRampKwPerH = i === 0 ? 0 : round1((s.gridPowerKw - prev.gridPowerKw) / DT_HOURS);
    const feederHeadroomKw = round1(maxGridCapacityKw - s.gridPowerKw);

    if (s.baseDemandKw > peakBaseDemandKw) peakBaseDemandKw = s.baseDemandKw;
    if (netLoadNoEvKw > peakNetLoadNoEvKw) peakNetLoadNoEvKw = netLoadNoEvKw;
    if (netLoadNoEvKw < minNetLoadNoEvKw) minNetLoadNoEvKw = netLoadNoEvKw;
    if (s.gridPowerKw > peakGridWithEvKw) peakGridWithEvKw = s.gridPowerKw;
    if (feederHeadroomKw < minHeadroomKw) minHeadroomKw = feederHeadroomKw;
    if (s.gridViolation) violationSteps++;

    if (netLoadRampKwPerH > maxUpwardNetRampKwPerH) {
      maxUpwardNetRampKwPerH = netLoadRampKwPerH;
      maxUpwardNetRampTime = s.timeLabel;
    }
    if (gridLoadRampKwPerH > maxUpwardGridRampKwPerH) {
      maxUpwardGridRampKwPerH = gridLoadRampKwPerH;
      maxUpwardGridRampTime = s.timeLabel;
    }

    totalRenewableKwh += s.renewableKw * DT_HOURS;
    totalCurtailedKwh += s.renewableCurtailedKw * DT_HOURS;

    points.push({
      step: s.step,
      timeLabel: s.timeLabel,
      baseDemandKw: s.baseDemandKw,
      solarKw: s.solarKw,
      windKw: s.windKw,
      renewableKw: s.renewableKw,
      netLoadNoEvKw,
      gridPowerWithEvKw: s.gridPowerKw,
      renewableToEvKw: s.renewableToEvKw,
      renewableCurtailedKw: s.renewableCurtailedKw,
      netLoadRampKwPerH,
      gridLoadRampKwPerH,
      feederHeadroomKw,
    });
  }

  const curtailmentPct = totalRenewableKwh > 0 ? round1((totalCurtailedKwh / totalRenewableKwh) * 100) : 0;

  return {
    points,
    summary: {
      strategy: result.strategy,
      peakBaseDemandKw: round1(peakBaseDemandKw),
      peakNetLoadNoEvKw: round1(peakNetLoadNoEvKw),
      minNetLoadNoEvKw: round1(minNetLoadNoEvKw),
      peakGridWithEvKw: round1(peakGridWithEvKw),
      totalRenewableKwh: round1(totalRenewableKwh),
      totalCurtailedKwh: round1(totalCurtailedKwh),
      curtailmentPct,
      maxUpwardNetRampKwPerH: round1(maxUpwardNetRampKwPerH),
      maxUpwardNetRampTime,
      maxUpwardGridRampKwPerH: round1(maxUpwardGridRampKwPerH),
      maxUpwardGridRampTime,
      minHeadroomKw: round1(minHeadroomKw),
      violationSteps,
    },
  };
}