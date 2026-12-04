import { buildProfiles, buildSimFleet, DT_HOURS, STEPS, validateSimulationConfig } from "./profiles";
import type {
  PerformanceSummary,
  SimulationConfig,
  SimulationOutput,
  SimVehicle,
  StrategyId,
  StrategyMetrics,
  StrategyResult,
  TimeStepResult,
  VehicleOutcome,
} from "./types";

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;

function capByStation(
  requests: number[],
  vehicles: SimVehicle[],
  stationLimitsKw: Record<string, number>,
): number[] {
  const totals: Record<string, number> = {};
  for (let i = 0; i < vehicles.length; i++) {
    const st = vehicles[i]!.stationId;
    totals[st] = (totals[st] ?? 0) + (requests[i] ?? 0);
  }
  return requests.map((req, i) => {
    const st = vehicles[i]!.stationId;
    const limit = stationLimitsKw[st] ?? Infinity;
    const total = totals[st] ?? 0;
    if (total <= limit || total === 0) return req;
    return req * (limit / total);
  });
}

/** Uncontrolled: charge immediately upon connection at max available power up to targetSOC. */
function scheduleUncontrolled(
  vehicles: SimVehicle[],
  stationLimitsKw: Record<string, number>,
): { charge: number[][]; discharge: number[][] } {
  const charge: number[][] = Array.from({ length: STEPS }, () => new Array(vehicles.length).fill(0));
  const discharge: number[][] = Array.from({ length: STEPS }, () => new Array(vehicles.length).fill(0));
  const energy = vehicles.map((v) => v.initialEnergyKwh);

  for (let s = 0; s < STEPS; s++) {
    const req = vehicles.map((v, i) => {
      if (!v.connectedMask[s]) return 0;
      const deficit = Math.max(0, v.targetEnergyKwh - energy[i]!);
      if (deficit <= 1e-6) return 0;
      const maxByEnergy = deficit / (DT_HOURS * v.chargingEfficiency);
      return Math.min(v.maxChargingPower, maxByEnergy);
    });
    const alloc = capByStation(req, vehicles, stationLimitsKw);
    for (let i = 0; i < vehicles.length; i++) {
      const p = alloc[i]!;
      charge[s]![i] = p;
      energy[i] = Math.min(vehicles[i]!.batteryCapacity, energy[i]! + p * DT_HOURS * vehicles[i]!.chargingEfficiency);
    }
  }
  return { charge, discharge };
}

/** V1G: valley-filling heuristic across the 24h window prioritizing low net demand & high solar. */
function scheduleV1G(
  vehicles: SimVehicle[],
  stationLimitsKw: Record<string, number>,
  baseDemandKw: number[],
  renewableKw: number[],
): { charge: number[][]; discharge: number[][] } {
  const charge: number[][] = Array.from({ length: STEPS }, () => new Array(vehicles.length).fill(0));
  const discharge: number[][] = Array.from({ length: STEPS }, () => new Array(vehicles.length).fill(0));
  const stationUsed: Record<string, number[]> = {};
  for (const st of Object.keys(stationLimitsKw)) stationUsed[st] = new Array(STEPS).fill(0);
  const aggEvCharge = new Array<number>(STEPS).fill(0);

  // Sort vehicles by tightness (least slack first) so constrained vehicles get priority
  const order = vehicles
    .map((v, idx) => {
      const connSteps = v.connectedMask.filter(Boolean).length;
      const reqKwh = Math.max(0, v.targetEnergyKwh - v.initialEnergyKwh);
      const maxKwh = connSteps * v.maxChargingPower * DT_HOURS * v.chargingEfficiency;
      return { idx, slack: maxKwh - reqKwh };
    })
    .sort((a, b) => a.slack - b.slack);

  for (const { idx } of order) {
    const v = vehicles[idx]!;
    let remainingEnergy = Math.max(0, v.targetEnergyKwh - v.initialEnergyKwh);
    if (remainingEnergy <= 1e-6) continue;

    const connSteps: number[] = [];
    for (let s = 0; s < STEPS; s++) if (v.connectedMask[s]) connSteps.push(s);
    if (connSteps.length === 0) continue;

    const stLimit = stationLimitsKw[v.stationId] ?? Infinity;
    const stArr = stationUsed[v.stationId]!;
    const stepChunkKw = Math.max(0.5, v.maxChargingPower / 8);

    // Water-filling in small power increments onto the lowest net-demand connected step
    let guard = 0;
    while (remainingEnergy > 1e-4 && guard < 4000) {
      guard++;
      let bestStep = -1;
      let bestNet = Infinity;
      for (const s of connSteps) {
        const vehRoom = v.maxChargingPower - charge[s]![idx]!;
        const stRoom = stLimit - stArr[s]!;
        if (vehRoom <= 1e-5 || stRoom <= 1e-5) continue;
        const net = baseDemandKw[s]! - renewableKw[s]! + aggEvCharge[s]!;
        if (net < bestNet) {
          bestNet = net;
          bestStep = s;
        }
      }
      if (bestStep === -1) break;
      const vehRoom = v.maxChargingPower - charge[bestStep]![idx]!;
      const stRoom = stLimit - stArr[bestStep]!;
      const maxByEnergy = remainingEnergy / (DT_HOURS * v.chargingEfficiency);
      const addKw = Math.min(stepChunkKw, vehRoom, stRoom, maxByEnergy);
      if (addKw <= 1e-6) break;
      charge[bestStep]![idx]! += addKw;
      stArr[bestStep]! += addKw;
      aggEvCharge[bestStep]! += addKw;
      remainingEnergy -= addKw * DT_HOURS * v.chargingEfficiency;
    }
  }
  return { charge, discharge };
}

/** V2G: extends V1G by discharging bidirectional vehicles during peak net demand & recharging in valleys. */
function scheduleV2G(
  vehicles: SimVehicle[],
  stationLimitsKw: Record<string, number>,
  baseDemandKw: number[],
  renewableKw: number[],
): { charge: number[][]; discharge: number[][] } {
  const { charge, discharge } = scheduleV1G(vehicles, stationLimitsKw, baseDemandKw, renewableKw);
  const stationChargeUsed: Record<string, number[]> = {};
  const stationDischargeUsed: Record<string, number[]> = {};
  for (const st of Object.keys(stationLimitsKw)) {
    stationChargeUsed[st] = new Array(STEPS).fill(0);
    stationDischargeUsed[st] = new Array(STEPS).fill(0);
  }
  const aggNetEv = new Array<number>(STEPS).fill(0);
  for (let s = 0; s < STEPS; s++) {
    for (let i = 0; i < vehicles.length; i++) {
      const p = charge[s]![i]!;
      stationChargeUsed[vehicles[i]!.stationId]![s]! += p;
      aggNetEv[s]! += p;
    }
  }

  const netAt = (s: number) => baseDemandKw[s]! - renewableKw[s]! + aggNetEv[s]!;
  const sortedNets = Array.from({ length: STEPS }, (_, s) => netAt(s)).sort((a, b) => a - b);
  const peakThreshold = sortedNets[Math.floor(STEPS * 0.72)] ?? 0;

  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i]!;
    if (!v.bidirectional || v.maxDischargingPower <= 0) continue;
    const stLimit = stationLimitsKw[v.stationId] ?? Infinity;
    const stChg = stationChargeUsed[v.stationId]!;
    const stDis = stationDischargeUsed[v.stationId]!;

    // Peak steps where vehicle is connected and not charging
    const peakSteps: number[] = [];
    for (let s = 0; s < STEPS; s++) {
      if (v.connectedMask[s] && netAt(s) > peakThreshold && charge[s]![i]! < 1e-4) {
        peakSteps.push(s);
      }
    }
    peakSteps.sort((a, b) => netAt(b) - netAt(a));

    for (const ps of peakSteps) {
      // Simulate current energy trajectory to check min-reserve headroom at ps
      let e = v.initialEnergyKwh;
      let minAfterPs = Infinity;
      for (let s = 0; s < STEPS; s++) {
        e = e + charge[s]![i]! * DT_HOURS * v.chargingEfficiency - (discharge[s]![i]! * DT_HOURS) / v.dischargingEfficiency;
        if (s >= ps) minAfterPs = Math.min(minAfterPs, e);
      }
      const availableBatteryKwh = Math.max(0, minAfterPs - v.minReserveEnergyKwh);
      if (availableBatteryKwh < 0.25) continue;

      // Try to schedule a modest discharge chunk at ps if we can recharge it at a strictly lower-net step
      const maxDisKw = Math.min(
        v.maxDischargingPower - discharge[ps]![i]!,
        stLimit - stDis[ps]!,
        (availableBatteryKwh * v.dischargingEfficiency) / DT_HOURS,
      );
      if (maxDisKw <= 0.25) continue;

      // Find lowest-net connected step before departure (ideally before ps or after ps) to replenish
      const batteryDeltaKwh = (maxDisKw * DT_HOURS) / v.dischargingEfficiency;
      const neededChargeKw = batteryDeltaKwh / (DT_HOURS * v.chargingEfficiency);

      // Pick cheapest connected steps with headroom to absorb neededChargeKw
      const valleySteps: number[] = [];
      for (let s = 0; s < STEPS; s++) {
        if (s !== ps && v.connectedMask[s] && discharge[s]![i]! < 1e-4 && netAt(s) + 5 < netAt(ps)) {
          valleySteps.push(s);
        }
      }
      valleySteps.sort((a, b) => netAt(a) - netAt(b));

      let remChargeKw = neededChargeKw;
      const plannedAdds: { s: number; kw: number }[] = [];
      for (const vs of valleySteps) {
        if (remChargeKw <= 1e-4) break;
        const room = Math.min(v.maxChargingPower - charge[vs]![i]!, stLimit - stChg[vs]!);
        if (room <= 1e-4) continue;
        const take = Math.min(remChargeKw, room);
        plannedAdds.push({ s: vs, kw: take });
        remChargeKw -= take;
      }

      if (remChargeKw > 1e-3) continue; // Cannot replenish without compromising target SOC

      // Tentatively apply and verify SOC stays within [minReserve, batteryCapacity] at every step
      let valid = true;
      let testE = v.initialEnergyKwh;
      const addMap = new Map(plannedAdds.map((a) => [a.s, a.kw]));
      for (let s = 0; s < STEPS; s++) {
        const cKw = charge[s]![i]! + (addMap.get(s) ?? 0);
        const dKw = discharge[s]![i]! + (s === ps ? maxDisKw : 0);
        testE = testE + cKw * DT_HOURS * v.chargingEfficiency - (dKw * DT_HOURS) / v.dischargingEfficiency;
        if (testE < v.minReserveEnergyKwh - 1e-4 || testE > v.batteryCapacity + 1e-4) {
          valid = false;
          break;
        }
      }
      if (!valid) continue;

      discharge[ps]![i]! += maxDisKw;
      stDis[ps]! += maxDisKw;
      aggNetEv[ps]! -= maxDisKw;
      for (const { s, kw } of plannedAdds) {
        charge[s]![i]! += kw;
        stChg[s]! += kw;
        aggNetEv[s]! += kw;
      }
    }
  }
  return { charge, discharge };
}

function evaluateSchedule(
  strategy: StrategyId,
  config: SimulationConfig,
  vehicles: SimVehicle[],
  profiles: ReturnType<typeof buildProfiles>,
  charge: number[][],
  discharge: number[][],
): StrategyResult {
  const energy = vehicles.map((v) => v.initialEnergyKwh);
  const steps: TimeStepResult[] = [];

  let totalChargingEnergyKwh = 0;
  let totalExportedEnergyKwh = 0;
  let totalRenewableKwh = 0;
  let renewableToEvKwh = 0;
  let renewableCurtailedKwh = 0;
  let gridViolations = 0;
  let sumGrid = 0;
  let maxGrid = -Infinity;
  let minGrid = Infinity;
  let sumAvgSoc = 0;

  for (let s = 0; s < STEPS; s++) {
    let evChargeKw = 0;
    let evDischargeKw = 0;
    let connectedCount = 0;
    let chargingCount = 0;
    let dischargingCount = 0;

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i]!;
      const conn = v.connectedMask[s]!;
      if (conn) connectedCount++;
      const pChg = conn ? Math.max(0, charge[s]![i]!) : 0;
      const pDis = conn ? Math.max(0, discharge[s]![i]!) : 0;

      // Exact energy update clamped strictly to physical bounds
      const nextE = energy[i]! + pChg * DT_HOURS * v.chargingEfficiency - (pDis * DT_HOURS) / v.dischargingEfficiency;
      energy[i] = Math.max(v.minReserveEnergyKwh, Math.min(v.batteryCapacity, nextE));

      evChargeKw += pChg;
      evDischargeKw += pDis;
      if (pChg > 0.01) chargingCount++;
      if (pDis > 0.01) dischargingCount++;
    }

    const base = profiles.baseDemandKw[s]!;
    const solar = profiles.solarKw[s]!;
    const wind = profiles.windKw[s]!;
    const renewable = solar + wind;
    const gridPower = base + evChargeKw - evDischargeKw - renewable;
    const avgFleetSOC =
      vehicles.reduce((sum, v, i) => sum + (energy[i]! / v.batteryCapacity) * 100, 0) / vehicles.length;

    // Renewable accounting without double-counting: base load first, surplus to EVs, rest curtailed
    const renToBase = Math.min(renewable, base);
    const renRem = Math.max(0, renewable - renToBase);
    const renToEv = Math.min(renRem, evChargeKw);
    const renCurt = Math.max(0, renRem - renToEv);

    const gridViolation = gridPower > config.maxGridCapacityKw + 1e-6;
    if (gridViolation) gridViolations++;

    totalChargingEnergyKwh += evChargeKw * DT_HOURS;
    totalExportedEnergyKwh += evDischargeKw * DT_HOURS;
    totalRenewableKwh += renewable * DT_HOURS;
    renewableToEvKwh += renToEv * DT_HOURS;
    renewableCurtailedKwh += renCurt * DT_HOURS;
    sumGrid += gridPower;
    maxGrid = Math.max(maxGrid, gridPower);
    minGrid = Math.min(minGrid, gridPower);
    sumAvgSoc += avgFleetSOC;

    steps.push({
      step: s,
      timeLabel: profiles.timeLabels[s]!,
      baseDemandKw: round1(base),
      solarKw: round1(solar),
      windKw: round1(wind),
      renewableKw: round1(renewable),
      evChargeKw: round1(evChargeKw),
      evDischargeKw: round1(evDischargeKw),
      gridPowerKw: round1(gridPower),
      avgFleetSOC: round1(avgFleetSOC),
      connectedCount,
      chargingCount,
      dischargingCount,
      renewableToEvKw: round1(renToEv),
      renewableCurtailedKw: round1(renCurt),
      gridViolation,
    });
  }

  const vehicleOutcomes: VehicleOutcome[] = vehicles.map((v, i) => {
    const finalSOC = round1((energy[i]! / v.batteryCapacity) * 100);
    const targetSOC = round1((v.targetEnergyKwh / v.batteryCapacity) * 100);
    const unmet = Math.max(0, v.targetEnergyKwh - energy[i]!);
    const connSteps = v.connectedMask.filter(Boolean).length;
    const maxDeliverable = connSteps * v.maxChargingPower * DT_HOURS * v.chargingEfficiency;
    const physicallyFeasible = v.targetEnergyKwh - v.initialEnergyKwh <= maxDeliverable + 1e-4;
    return {
      id: v.id,
      finalSOC,
      targetSOC,
      reachedTarget: unmet <= 0.25,
      unmetEnergyKwh: round2(unmet),
      physicallyFeasible,
    };
  });

  const vehiclesReachingTarget = vehicleOutcomes.filter((o) => o.reachedTarget).length;
  const unmetDepartureEnergyKwh = vehicleOutcomes.reduce((s, o) => s + o.unmetEnergyKwh, 0);
  const renewableUtilizationPct =
    totalRenewableKwh > 0 ? ((totalRenewableKwh - renewableCurtailedKwh) / totalRenewableKwh) * 100 : 0;
  const totalThroughputKwh = totalChargingEnergyKwh + totalExportedEnergyKwh;

  const metrics: StrategyMetrics = {
    maxGridDemandKw: round1(maxGrid),
    avgGridDemandKw: round1(sumGrid / STEPS),
    minGridDemandKw: round1(minGrid),
    peakReductionPct: 0,
    gridViolations,
    totalChargingEnergyKwh: round1(totalChargingEnergyKwh),
    totalExportedEnergyKwh: round1(totalExportedEnergyKwh),
    avgFleetSOC: round1(sumAvgSoc / STEPS),
    vehiclesReachingTarget,
    vehiclesFailingTarget: vehicles.length - vehiclesReachingTarget,
    unmetDepartureEnergyKwh: round1(unmetDepartureEnergyKwh),
    totalRenewableKwh: round1(totalRenewableKwh),
    renewableToEvKwh: round1(renewableToEvKwh),
    renewableCurtailedKwh: round1(renewableCurtailedKwh),
    renewableUtilizationPct: round1(renewableUtilizationPct),
    totalThroughputKwh: round1(totalThroughputKwh),
    additionalCycling: 0,
  };

  return { strategy, steps, metrics, vehicleOutcomes };
}

function buildSummary(results: Record<StrategyId, StrategyResult>): PerformanceSummary {
  const ids: StrategyId[] = ["uncontrolled", "v1g", "v2g"];
  const lowestPeakStrategy = ids.reduce((best, id) =>
    results[id].metrics.maxGridDemandKw < results[best].metrics.maxGridDemandKw ? id : best,
  );
  const bestRenewableStrategy = ids.reduce((best, id) =>
    results[id].metrics.renewableUtilizationPct > results[best].metrics.renewableUtilizationPct ? id : best,
  );
  const u = results.uncontrolled.metrics;
  const v1 = results.v1g.metrics;
  const v2 = results.v2g.metrics;

  const departureSummary = `Target SOC reached by ${u.vehiclesReachingTarget} (Uncontrolled), ${v1.vehiclesReachingTarget} (V1G), and ${v2.vehiclesReachingTarget} (V2G) vehicles; unmet energy: ${u.unmetDepartureEnergyKwh} / ${v1.unmetDepartureEnergyKwh} / ${v2.unmetDepartureEnergyKwh} kWh.`;
  const tradeoffSummary =
    v2.totalExportedEnergyKwh > 0
      ? `V2G exported ${v2.totalExportedEnergyKwh} kWh to shave peak demand by ${v2.peakReductionPct}% vs. Uncontrolled, adding ${v2.additionalCycling} equivalent battery cycles across the fleet.`
      : `Under the current configuration, V2G did not discharge (0 kWh exported), so it matched V1G with no additional battery cycling.`;

  return {
    lowestPeakStrategy,
    lowestPeakKw: results[lowestPeakStrategy].metrics.maxGridDemandKw,
    bestRenewableStrategy,
    bestRenewableUtilizationPct: results[bestRenewableStrategy].metrics.renewableUtilizationPct,
    v2gExportedKwh: v2.totalExportedEnergyKwh,
    departureSummary,
    tradeoffSummary,
  };
}

export function runSimulation(config: SimulationConfig): SimulationOutput {
  const errors = validateSimulationConfig(config);
  if (errors.length > 0) throw new Error(errors[0]);

  const profiles = buildProfiles(config);
  const { vehicles, stationLimitsKw } = buildSimFleet(config);
  const renewableKw = profiles.solarKw.map((s, i) => s + profiles.windKw[i]!);

  const uncSched = scheduleUncontrolled(vehicles, stationLimitsKw);
  const v1gSched = scheduleV1G(vehicles, stationLimitsKw, profiles.baseDemandKw, renewableKw);
  const v2gSched = scheduleV2G(vehicles, stationLimitsKw, profiles.baseDemandKw, renewableKw);

  const uncontrolled = evaluateSchedule("uncontrolled", config, vehicles, profiles, uncSched.charge, uncSched.discharge);
  const v1g = evaluateSchedule("v1g", config, vehicles, profiles, v1gSched.charge, v1gSched.discharge);
  const v2g = evaluateSchedule("v2g", config, vehicles, profiles, v2gSched.charge, v2gSched.discharge);

  const uncPeak = uncontrolled.metrics.maxGridDemandKw;
  const totalFleetCap = vehicles.reduce((sum, v) => sum + v.batteryCapacity, 0);
  for (const res of [uncontrolled, v1g, v2g]) {
    res.metrics.peakReductionPct = uncPeak > 0 ? round1(((uncPeak - res.metrics.maxGridDemandKw) / uncPeak) * 100) : 0;
    const extraKwh = Math.max(0, res.metrics.totalThroughputKwh - uncontrolled.metrics.totalThroughputKwh);
    res.metrics.additionalCycling = totalFleetCap > 0 ? round2(extraKwh / (2 * totalFleetCap)) : 0;
  }

  const results: Record<StrategyId, StrategyResult> = { uncontrolled, v1g, v2g };
  return { config, results, summary: buildSummary(results), executedAt: new Date().toISOString() };
}