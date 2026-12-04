export type StrategyId = "uncontrolled" | "v1g" | "v2g";

export type SimulationConfig = {
  vehicleCount: number;
  avgBatteryCapacity: number;
  initialSOC: number;
  targetSOC: number;
  minSOCReserve: number;
  maxChargingPower: number;
  maxDischargingPower: number;
  chargingEfficiency: number;
  dischargingEfficiency: number;
  baseDemandPeakKw: number;
  maxGridCapacityKw: number;
  solarPeakKw: number;
  windEnabled: boolean;
  windPeakKw: number;
  durationHours: 24;
  resolutionMinutes: 15;
  startTime: string;
};

export type SimVehicle = {
  id: string;
  batteryCapacity: number;
  initialEnergyKwh: number;
  targetEnergyKwh: number;
  minReserveEnergyKwh: number;
  maxChargingPower: number;
  maxDischargingPower: number;
  chargingEfficiency: number;
  dischargingEfficiency: number;
  stationId: string;
  bidirectional: boolean;
  connectedMask: boolean[];
  lastConnectedStep: number;
};

export type TimeStepResult = {
  step: number;
  timeLabel: string;
  baseDemandKw: number;
  solarKw: number;
  windKw: number;
  renewableKw: number;
  evChargeKw: number;
  evDischargeKw: number;
  gridPowerKw: number;
  avgFleetSOC: number;
  connectedCount: number;
  chargingCount: number;
  dischargingCount: number;
  renewableToEvKw: number;
  renewableCurtailedKw: number;
  gridViolation: boolean;
};

export type VehicleOutcome = {
  id: string;
  finalSOC: number;
  targetSOC: number;
  reachedTarget: boolean;
  unmetEnergyKwh: number;
  physicallyFeasible: boolean;
};

export type StrategyMetrics = {
  maxGridDemandKw: number;
  avgGridDemandKw: number;
  minGridDemandKw: number;
  peakReductionPct: number;
  gridViolations: number;
  totalChargingEnergyKwh: number;
  totalExportedEnergyKwh: number;
  avgFleetSOC: number;
  vehiclesReachingTarget: number;
  vehiclesFailingTarget: number;
  unmetDepartureEnergyKwh: number;
  totalRenewableKwh: number;
  renewableToEvKwh: number;
  renewableCurtailedKwh: number;
  renewableUtilizationPct: number;
  totalThroughputKwh: number;
  additionalCycling: number;
};

export type StrategyResult = {
  strategy: StrategyId;
  steps: TimeStepResult[];
  metrics: StrategyMetrics;
  vehicleOutcomes: VehicleOutcome[];
};

export type PerformanceSummary = {
  lowestPeakStrategy: StrategyId;
  lowestPeakKw: number;
  bestRenewableStrategy: StrategyId;
  bestRenewableUtilizationPct: number;
  v2gExportedKwh: number;
  departureSummary: string;
  tradeoffSummary: string;
};

export type SimulationOutput = {
  config: SimulationConfig;
  results: Record<StrategyId, StrategyResult>;
  summary: PerformanceSummary;
  executedAt: string;
};