/** Units: capacity in kWh, power in kW, SOC in %, efficiency as a 0–1 ratio.
 * Schedule times are HH:mm on a single demonstration day, in local time.
 * No dispatch or optimisation is performed by this model.
 */
export type Vehicle = {
  id: string;
  batteryCapacity: number;
  currentSOC: number;
  targetSOC: number;
  maxChargingPower: number;
  chargingEfficiency: number;
  dischargingEfficiency: number;
  connected: boolean;
  chargingStatus: "charging" | "idle";
  arrivalTime: string;
  departureTime: string;
  stationId: string | null;
  currentChargingPower: number;
};