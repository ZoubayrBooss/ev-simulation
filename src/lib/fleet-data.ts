/** Static simulated demonstration snapshot — not measured data or model output. */
import type { Vehicle } from "./vehicle-model";
export type { Vehicle } from "./vehicle-model";

export type Station = { id: string; connectors: number; ratedPowerKw: number; type: string; bidirectional: boolean; operationalStatus: "operational" | "offline" | "maintenance" };

export const STATIONS: Station[] = [
  { id: "CS-01", connectors: 4, ratedPowerKw: 44, type: "AC · Type 2", bidirectional: false, operationalStatus: "operational" },
  { id: "CS-02", connectors: 4, ratedPowerKw: 44, type: "AC · Type 2", bidirectional: false, operationalStatus: "operational" },
  { id: "CS-03", connectors: 4, ratedPowerKw: 44, type: "DC · CCS2", bidirectional: true, operationalStatus: "operational" },
  { id: "CS-04", connectors: 4, ratedPowerKw: 44, type: "DC · CCS2", bidirectional: true, operationalStatus: "operational" },
];

export const VEHICLES: Vehicle[] = [
  { id: "EV-001", batteryCapacity: 60, currentSOC: 24, targetSOC: 80, maxChargingPower: 11, stationId: "CS-01", chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "08:00", departureTime: "17:00", connected: true, chargingStatus: "charging", currentChargingPower: 11 },
  { id: "EV-002", batteryCapacity: 75, currentSOC: 46, targetSOC: 90, maxChargingPower: 22, stationId: "CS-01", chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "08:30", departureTime: "18:30", connected: true, chargingStatus: "charging", currentChargingPower: 22 },
  { id: "EV-003", batteryCapacity: 40, currentSOC: 18, targetSOC: 80, maxChargingPower: 7.4, stationId: "CS-02", chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "09:00", departureTime: "16:15", connected: true, chargingStatus: "charging", currentChargingPower: 7.4 },
  { id: "EV-004", batteryCapacity: 82, currentSOC: 68, targetSOC: 80, maxChargingPower: 50, stationId: "CS-03", chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "07:45", departureTime: "19:00", connected: true, chargingStatus: "charging", currentChargingPower: 11 },
  { id: "EV-005", batteryCapacity: 64, currentSOC: 35, targetSOC: 85, maxChargingPower: 50, stationId: "CS-04", chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "10:15", departureTime: "17:45", connected: true, chargingStatus: "charging", currentChargingPower: 22 },
  { id: "EV-006", batteryCapacity: 58, currentSOC: 80, targetSOC: 80, maxChargingPower: 11, stationId: "CS-02", chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "08:15", departureTime: "16:30", connected: true, chargingStatus: "idle", currentChargingPower: 0 },
  { id: "EV-007", batteryCapacity: 90, currentSOC: 92, targetSOC: 90, maxChargingPower: 50, stationId: "CS-03", chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "07:30", departureTime: "20:00", connected: true, chargingStatus: "idle", currentChargingPower: 0 },
  { id: "EV-008", batteryCapacity: 52, currentSOC: 61, targetSOC: 80, maxChargingPower: 22, stationId: "CS-04", chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "09:30", departureTime: "18:00", connected: true, chargingStatus: "idle", currentChargingPower: 0 },
  { id: "EV-009", batteryCapacity: 45, currentSOC: 29, targetSOC: 80, maxChargingPower: 7.4, stationId: null, chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "15:30", departureTime: "17:30", connected: false, chargingStatus: "idle", currentChargingPower: 0 },
  { id: "EV-010", batteryCapacity: 77, currentSOC: 59, targetSOC: 90, maxChargingPower: 22, stationId: null, chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "16:00", departureTime: "19:30", connected: false, chargingStatus: "idle", currentChargingPower: 0 },
  { id: "EV-011", batteryCapacity: 70, currentSOC: 79, targetSOC: 85, maxChargingPower: 11, stationId: null, chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "16:30", departureTime: "18:15", connected: false, chargingStatus: "idle", currentChargingPower: 0 },
  { id: "EV-012", batteryCapacity: 100, currentSOC: 100, targetSOC: 100, maxChargingPower: 50, stationId: null, chargingEfficiency: 0.92, dischargingEfficiency: 0.90, arrivalTime: "17:00", departureTime: "21:00", connected: false, chargingStatus: "idle", currentChargingPower: 0 },
];

export const SOC_RANGES = [
  { id: "all", label: "All SOC levels", min: 0, max: 100 },
  { id: "low", label: "Low · 0–29%", min: 0, max: 29 },
  { id: "medium", label: "Medium · 30–59%", min: 30, max: 59 },
  { id: "high", label: "High · 60–79%", min: 60, max: 79 },
  { id: "full", label: "Ready · 80–100%", min: 80, max: 100 },
] as const;

export type FleetFilters = { search: string; connection: string; charging: string; soc: string };
export const DEFAULT_FILTERS: FleetFilters = { search: "", connection: "all", charging: "all", soc: "all" };

export function filterVehicles(vehicles: Vehicle[], filters: FleetFilters): Vehicle[] {
  const range = SOC_RANGES.find((r) => r.id === filters.soc) ?? SOC_RANGES[0];
  return vehicles.filter((v) =>
    v.id.toLowerCase().includes(filters.search.trim().toLowerCase()) &&
    (filters.connection === "all" || (filters.connection === "connected" ? v.connected : !v.connected)) &&
    (filters.charging === "all" || (filters.charging === "charging" ? v.chargingStatus === "charging" : v.chargingStatus === "idle")) &&
    v.currentSOC >= range.min && v.currentSOC <= range.max,
  );
}

export function stationMetrics(station: Station, vehicles: Vehicle[]) {
  const assigned = vehicles.filter((v) => v.connected && v.stationId === station.id);
  const occupied = assigned.length;
  const loadKw = Math.round(assigned.reduce((sum, v) => sum + v.currentChargingPower, 0) * 10) / 10;
  return { occupied, available: station.connectors - occupied, loadKw, charging: assigned.filter((v) => v.chargingStatus === "charging").length };
}

export function fleetMetrics(vehicles: Vehicle[], stations: Station[]) {
  const installedPowerKw = stations.reduce((sum, s) => sum + s.ratedPowerKw, 0);
  const chargingPowerKw = Math.round(vehicles.reduce((sum, v) => sum + v.currentChargingPower, 0) * 10) / 10;
  return {
    registered: vehicles.length,
    connected: vehicles.filter((v) => v.connected).length,
    charging: vehicles.filter((v) => v.chargingStatus === "charging").length,
    batteryKwh: vehicles.reduce((sum, v) => sum + v.batteryCapacity, 0),
    installedPowerKw,
    chargingPowerKw,
    availablePowerKw: Math.round((installedPowerKw - chargingPowerKw) * 10) / 10,
  };
}
