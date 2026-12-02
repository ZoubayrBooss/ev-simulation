/** Static simulated demonstration snapshot — not measured data or model output. */
export type Vehicle = {
  id: string;
  batteryKwh: number;
  soc: number;
  targetSoc: number;
  maxChargingKw: number;
  stationId: string | null;
  departure: string;
  charging: boolean;
  currentChargingKw: number;
};

export type Station = { id: string; connectors: number; ratedPowerKw: number; type: string; bidirectional: boolean };

export const STATIONS: Station[] = [
  { id: "CS-01", connectors: 4, ratedPowerKw: 44, type: "AC · Type 2", bidirectional: false },
  { id: "CS-02", connectors: 4, ratedPowerKw: 44, type: "AC · Type 2", bidirectional: false },
  { id: "CS-03", connectors: 4, ratedPowerKw: 44, type: "DC · CCS2", bidirectional: true },
  { id: "CS-04", connectors: 4, ratedPowerKw: 44, type: "DC · CCS2", bidirectional: true },
];

export const VEHICLES: Vehicle[] = [
  { id: "EV-001", batteryKwh: 60, soc: 24, targetSoc: 80, maxChargingKw: 11, stationId: "CS-01", departure: "17:00", charging: true, currentChargingKw: 11 },
  { id: "EV-002", batteryKwh: 75, soc: 46, targetSoc: 90, maxChargingKw: 22, stationId: "CS-01", departure: "18:30", charging: true, currentChargingKw: 22 },
  { id: "EV-003", batteryKwh: 40, soc: 18, targetSoc: 80, maxChargingKw: 7.4, stationId: "CS-02", departure: "16:15", charging: true, currentChargingKw: 7.4 },
  { id: "EV-004", batteryKwh: 82, soc: 68, targetSoc: 80, maxChargingKw: 50, stationId: "CS-03", departure: "19:00", charging: true, currentChargingKw: 11 },
  { id: "EV-005", batteryKwh: 64, soc: 35, targetSoc: 85, maxChargingKw: 50, stationId: "CS-04", departure: "17:45", charging: true, currentChargingKw: 22 },
  { id: "EV-006", batteryKwh: 58, soc: 80, targetSoc: 80, maxChargingKw: 11, stationId: "CS-02", departure: "16:30", charging: false, currentChargingKw: 0 },
  { id: "EV-007", batteryKwh: 90, soc: 92, targetSoc: 90, maxChargingKw: 50, stationId: "CS-03", departure: "20:00", charging: false, currentChargingKw: 0 },
  { id: "EV-008", batteryKwh: 52, soc: 61, targetSoc: 80, maxChargingKw: 22, stationId: "CS-04", departure: "18:00", charging: false, currentChargingKw: 0 },
  { id: "EV-009", batteryKwh: 45, soc: 29, targetSoc: 80, maxChargingKw: 7.4, stationId: null, departure: "17:30", charging: false, currentChargingKw: 0 },
  { id: "EV-010", batteryKwh: 77, soc: 59, targetSoc: 90, maxChargingKw: 22, stationId: null, departure: "19:30", charging: false, currentChargingKw: 0 },
  { id: "EV-011", batteryKwh: 70, soc: 79, targetSoc: 85, maxChargingKw: 11, stationId: null, departure: "18:15", charging: false, currentChargingKw: 0 },
  { id: "EV-012", batteryKwh: 100, soc: 100, targetSoc: 100, maxChargingKw: 50, stationId: null, departure: "21:00", charging: false, currentChargingKw: 0 },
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
    (filters.connection === "all" || (filters.connection === "connected" ? v.stationId !== null : v.stationId === null)) &&
    (filters.charging === "all" || (filters.charging === "charging" ? v.charging : !v.charging)) &&
    v.soc >= range.min && v.soc <= range.max,
  );
}

export function stationMetrics(station: Station, vehicles: Vehicle[]) {
  const assigned = vehicles.filter((v) => v.stationId === station.id);
  const occupied = assigned.length;
  const loadKw = Math.round(assigned.reduce((sum, v) => sum + v.currentChargingKw, 0) * 10) / 10;
  return { occupied, available: station.connectors - occupied, loadKw, charging: assigned.filter((v) => v.charging).length };
}

export function fleetMetrics(vehicles: Vehicle[], stations: Station[]) {
  const installedPowerKw = stations.reduce((sum, s) => sum + s.ratedPowerKw, 0);
  const chargingPowerKw = Math.round(vehicles.reduce((sum, v) => sum + v.currentChargingKw, 0) * 10) / 10;
  return {
    registered: vehicles.length,
    connected: vehicles.filter((v) => v.stationId !== null).length,
    charging: vehicles.filter((v) => v.charging).length,
    batteryKwh: vehicles.reduce((sum, v) => sum + v.batteryKwh, 0),
    installedPowerKw,
    chargingPowerKw,
    availablePowerKw: Math.round((installedPowerKw - chargingPowerKw) * 10) / 10,
  };
}