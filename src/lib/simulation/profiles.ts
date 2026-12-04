import { STATIONS, VEHICLES } from "@/lib/fleet-data";
import type { SimVehicle, SimulationConfig } from "./types";

export const STEPS = 96;
export const DT_HOURS = 0.25;

export const DEFAULT_SIMULATION_CONFIG: SimulationConfig = {
  vehicleCount: VEHICLES.length,
  avgBatteryCapacity: 68,
  initialSOC: 45,
  targetSOC: 85,
  minSOCReserve: 20,
  maxChargingPower: 11,
  maxDischargingPower: 11,
  chargingEfficiency: 92,
  dischargingEfficiency: 90,
  baseDemandPeakKw: 180,
  maxGridCapacityKw: 220,
  solarPeakKw: 95,
  windEnabled: false,
  windPeakKw: 30,
  durationHours: 24,
  resolutionMinutes: 15,
  startTime: "00:00",
};

export function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr ?? 0);
  const m = Number(mStr ?? 0);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return ((h * 60 + m) % 1440 + 1440) % 1440;
}

export function formatStepTime(startMinutes: number, step: number): string {
  const total = (startMinutes + step * 15) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function validateSimulationConfig(c: SimulationConfig): string[] {
  const errors: string[] = [];
  if (!Number.isInteger(c.vehicleCount) || c.vehicleCount < 1 || c.vehicleCount > 120) errors.push("Number of vehicles must be between 1 and 120.");
  if (c.avgBatteryCapacity < 10 || c.avgBatteryCapacity > 200) errors.push("Average battery capacity must be 10–200 kWh.");
  if (c.initialSOC < 0 || c.initialSOC > 100) errors.push("Initial SOC must be 0–100%.");
  if (c.targetSOC < 10 || c.targetSOC > 100) errors.push("Target SOC must be 10–100%.");
  if (c.minSOCReserve < 0 || c.minSOCReserve >= c.targetSOC) errors.push("Minimum SOC reserve must be below Target SOC.");
  if (c.maxChargingPower <= 0 || c.maxChargingPower > 150) errors.push("Max charging power must be 1–150 kW.");
  if (c.maxDischargingPower < 0 || c.maxDischargingPower > 150) errors.push("Max discharging power must be 0–150 kW.");
  if (c.chargingEfficiency < 50 || c.chargingEfficiency > 100) errors.push("Charging efficiency must be 50–100%.");
  if (c.dischargingEfficiency < 50 || c.dischargingEfficiency > 100) errors.push("Discharging efficiency must be 50–100%.");
  if (c.baseDemandPeakKw <= 0 || c.baseDemandPeakKw > 5000) errors.push("Base demand peak must be positive.");
  if (c.maxGridCapacityKw <= 0 || c.maxGridCapacityKw > 10000) errors.push("Max grid capacity must be positive.");
  if (c.solarPeakKw < 0 || c.solarPeakKw > 5000) errors.push("Solar peak must be 0 or greater.");
  if (c.windEnabled && (c.windPeakKw < 0 || c.windPeakKw > 5000)) errors.push("Wind peak must be 0 or greater.");
  if (!/^\d{2}:\d{2}$/.test(c.startTime)) errors.push("Start time must be in HH:mm format.");
  return errors;
}

// Normalized 24-hour residential/commercial feeder load shape (0.45 to 1.00)
function baseDemandFactor(hourOfDay: number): number {
  const morning = 0.22 * Math.exp(-Math.pow((hourOfDay - 9) / 2.6, 2));
  const evening = 0.48 * Math.exp(-Math.pow((hourOfDay - 19) / 2.8, 2));
  const base = 0.48 + 0.04 * Math.sin(((hourOfDay - 6) / 24) * 2 * Math.PI);
  return Math.min(1, base + morning + evening);
}

function solarFactor(hourOfDay: number): number {
  if (hourOfDay <= 6 || hourOfDay >= 20) return 0;
  return Math.max(0, Math.sin(((hourOfDay - 6) / 14) * Math.PI) ** 1.6);
}

function windFactor(hourOfDay: number): number {
  return 0.45 + 0.35 * Math.cos(((hourOfDay - 3) / 24) * 2 * Math.PI) + 0.15 * Math.sin(((hourOfDay - 15) / 12) * 2 * Math.PI);
}

export function buildProfiles(config: SimulationConfig) {
  const startMinutes = parseTimeToMinutes(config.startTime);
  const baseDemandKw: number[] = [];
  const solarKw: number[] = [];
  const windKw: number[] = [];
  const timeLabels: string[] = [];

  for (let s = 0; s < STEPS; s++) {
    const minuteOfDay = (startMinutes + s * 15) % 1440;
    const hour = minuteOfDay / 60;
    timeLabels.push(formatStepTime(startMinutes, s));
    baseDemandKw.push(Math.round(config.baseDemandPeakKw * baseDemandFactor(hour) * 10) / 10);
    solarKw.push(Math.round(config.solarPeakKw * solarFactor(hour) * 10) / 10);
    windKw.push(config.windEnabled ? Math.round(config.windPeakKw * Math.max(0, windFactor(hour)) * 10) / 10 : 0);
  }

  return { timeLabels, baseDemandKw, solarKw, windKw };
}

/** Reuses EV Charging fleet schedules and station structure, scaling cleanly to config. */
export function buildSimFleet(config: SimulationConfig): { vehicles: SimVehicle[]; stationLimitsKw: Record<string, number> } {
  const startMinutes = parseTimeToMinutes(config.startTime);
  const meanTemplateCap = VEHICLES.reduce((sum, v) => sum + v.batteryCapacity, 0) / VEHICLES.length;
  const capScale = config.avgBatteryCapacity / meanTemplateCap;
  const stationScale = Math.max(1, config.vehicleCount / VEHICLES.length);

  const stationLimitsKw: Record<string, number> = {};
  for (const st of STATIONS) {
    stationLimitsKw[st.id] = Math.round(st.ratedPowerKw * stationScale * 10) / 10;
  }

  const vehicles: SimVehicle[] = [];
  for (let i = 0; i < config.vehicleCount; i++) {
    const tpl = VEHICLES[i % VEHICLES.length]!;
    const st = STATIONS[i % STATIONS.length]!;
    const capacity = Math.round(Math.max(20, tpl.batteryCapacity * capScale) * 10) / 10;
    const arrMin = parseTimeToMinutes(tpl.arrivalTime);
    const depMin = parseTimeToMinutes(tpl.departureTime);

    const connectedMask: boolean[] = new Array(STEPS).fill(false);
    let lastConnectedStep = -1;
    for (let s = 0; s < STEPS; s++) {
      const m = (startMinutes + s * 15) % 1440;
      const isConn = depMin > arrMin ? m >= arrMin && m < depMin : m >= arrMin || m < depMin;
      connectedMask[s] = isConn;
      if (isConn) lastConnectedStep = s;
    }

    // Vary initial SOC gently around configured initialSOC using template spread
    const tplSpread = (tpl.currentSOC - 57.5) * 0.25;
    const initSoc = Math.max(config.minSOCReserve, Math.min(98, config.initialSOC + tplSpread));
    const targetSoc = Math.max(initSoc, config.targetSOC);

    vehicles.push({
      id: i < VEHICLES.length ? tpl.id : `EV-${String(i + 1).padStart(3, "0")}`,
      batteryCapacity: capacity,
      initialEnergyKwh: (initSoc / 100) * capacity,
      targetEnergyKwh: (targetSoc / 100) * capacity,
      minReserveEnergyKwh: (config.minSOCReserve / 100) * capacity,
      maxChargingPower: Math.min(config.maxChargingPower, tpl.maxChargingPower),
      maxDischargingPower: st.bidirectional ? Math.min(config.maxDischargingPower, tpl.maxChargingPower) : 0,
      chargingEfficiency: config.chargingEfficiency / 100,
      dischargingEfficiency: config.dischargingEfficiency / 100,
      stationId: tpl.stationId ?? st.id,
      bidirectional: st.bidirectional,
      connectedMask,
      lastConnectedStep,
    });
  }

  return { vehicles, stationLimitsKw };
}