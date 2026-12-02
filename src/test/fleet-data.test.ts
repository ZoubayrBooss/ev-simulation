import { describe, expect, it } from "vitest";
import { DEFAULT_FILTERS, filterVehicles, fleetMetrics, stationMetrics, STATIONS, VEHICLES } from "@/lib/fleet-data";

describe("Demonstration fleet", () => {
  it("contains at least ten unique demonstration vehicles", () => {
    expect(VEHICLES.length).toBeGreaterThanOrEqual(10);
    expect(new Set(VEHICLES.map((v) => v.id)).size).toBe(VEHICLES.length);
  });
  it("aggregates coherent fleet capacity and power", () => {
    expect(fleetMetrics(VEHICLES, STATIONS)).toEqual({ registered: 12, connected: 8, charging: 5, batteryKwh: 813, installedPowerKw: 176, chargingPowerKw: 73.4, availablePowerKw: 102.6 });
  });
  it("counts connected idle vehicles as occupied connectors", () => {
    const station = STATIONS.find((s) => s.id === "CS-02");
    if (!station) throw new Error("Missing station");
    expect(stationMetrics(station, VEHICLES)).toEqual({ occupied: 2, available: 2, loadKw: 7.4, charging: 1 });
  });
  it("keeps charging within vehicle and station limits", () => {
    for (const vehicle of VEHICLES) {
      expect(vehicle.currentChargingKw).toBeLessThanOrEqual(vehicle.maxChargingKw);
      expect(vehicle.soc).toBeGreaterThanOrEqual(0);
      expect(vehicle.soc).toBeLessThanOrEqual(100);
      if (vehicle.charging) expect(vehicle.stationId).not.toBeNull();
    }
    for (const station of STATIONS) {
      expect(stationMetrics(station, VEHICLES).loadKw).toBeLessThanOrEqual(station.ratedPowerKw);
      expect(stationMetrics(station, VEHICLES).available).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("Vehicle filters", () => {
  it("finds vehicles by ID, ignoring case and surrounding whitespace", () => {
    expect(filterVehicles(VEHICLES, { ...DEFAULT_FILTERS, search: " ev-005 " }).map((v) => v.id)).toEqual(["EV-005"]);
  });
  it("filters connected vehicles", () => {
    expect(filterVehicles(VEHICLES, { ...DEFAULT_FILTERS, connection: "connected" }).map((v) => v.id)).toEqual(["EV-001", "EV-002", "EV-003", "EV-004", "EV-005", "EV-006", "EV-007", "EV-008"]);
  });
  it("filters disconnected vehicles", () => {
    expect(filterVehicles(VEHICLES, { ...DEFAULT_FILTERS, connection: "disconnected" }).map((v) => v.id)).toEqual(["EV-009", "EV-010", "EV-011", "EV-012"]);
  });
  it("filters charging vehicles", () => {
    expect(filterVehicles(VEHICLES, { ...DEFAULT_FILTERS, charging: "charging" }).map((v) => v.id)).toEqual(["EV-001", "EV-002", "EV-003", "EV-004", "EV-005"]);
  });
  it("filters connected idle vehicles by combining filters", () => {
    expect(filterVehicles(VEHICLES, { ...DEFAULT_FILTERS, charging: "idle", connection: "connected" }).map((v) => v.id)).toEqual(["EV-006", "EV-007", "EV-008"]);
  });
  it.each([
    ["low", ["EV-001", "EV-003", "EV-009"]],
    ["medium", ["EV-002", "EV-005", "EV-010"]],
    ["high", ["EV-004", "EV-008", "EV-011"]],
    ["full", ["EV-006", "EV-007", "EV-012"]],
  ])("filters the %s SOC range including its endpoints", (soc, ids) => {
    expect(filterVehicles(VEHICLES, { ...DEFAULT_FILTERS, soc }).map((v) => v.id)).toEqual(ids);
  });
  it("returns no matches for contradictory filters", () => {
    expect(filterVehicles(VEHICLES, { ...DEFAULT_FILTERS, charging: "charging", connection: "disconnected" })).toEqual([]);
  });
  it("reset restores the whole fleet", () => {
    expect(filterVehicles(VEHICLES, DEFAULT_FILTERS)).toEqual(VEHICLES);
  });
});
