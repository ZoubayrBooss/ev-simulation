export const TECHNOLOGIES = [
  {
    id: "v1g", code: "V1G", title: "Smart unidirectional charging", subtitle: "Control when and how fast an EV charges—not the direction of energy.",
    destination: "Grid", bidirectional: false,
    applications: ["Shift charging away from demand peaks", "Align charging with available solar generation", "Balance site load while meeting departure SOC"],
    hardware: "A controllable EVSE and compatible vehicle are sufficient; a bidirectional traction-battery inverter is not required.",
    control: "An energy manager adjusts charging power or schedules. Vehicle availability, charger limits and departure energy requirements constrain dispatch.",
    standards: "OCPP connects charge points to management systems; ISO 15118 covers vehicle–EVSE communication. Supported features depend on the versions and implementation, not the protocol name alone.",
    safety: "Site protection and connection limits still apply. Load control must preserve safe charging and user mobility needs.",
    limitation: "V1G cannot return traction-battery energy to the site or grid. It can reduce demand only by reducing or delaying charging.",
    model: "Modelled here as controlled charging with valley-filling and renewable alignment. Tariffs and communications are not simulated.",
  },
  {
    id: "v2g", code: "V2G", title: "Vehicle-to-grid", subtitle: "Coordinate charging and battery discharge to support the electricity system.",
    destination: "Grid", bidirectional: true,
    applications: ["Reduce site peak demand through battery discharge", "Provide contracted grid services where permitted", "Coordinate renewable uptake and battery flexibility"],
    hardware: "Both the vehicle and EVSE must support bidirectional operation. AC systems use a compatible onboard conversion path; DC systems typically use an offboard bidirectional converter.",
    control: "An energy manager or aggregator dispatches available power within SOC, departure, charger and grid constraints. Grid services also need suitable metering and service qualification.",
    standards: "ISO 15118-20 specifies communication features for bidirectional power transfer. OCPP supports charge-point management; neither by itself guarantees vehicle compatibility or grid approval.",
    safety: "Grid-connected inverters need applicable interconnection protection, anti-islanding and local approval. Battery warranties, cycling and owner consent matter.",
    limitation: "Discharge adds conversion losses and battery throughput. Available flexibility varies with connection schedules and mobility reserves; revenue is not guaranteed.",
    model: "Modelled here as peak-shaving discharge plus controlled charging. Frequency regulation, market revenue and electrochemical degradation are not simulated.",
  },
  {
    id: "v2x", code: "V2X", title: "Vehicle-to-everything", subtitle: "Supply a home, building or standalone load from the vehicle battery.",
    destination: "Home / loads", bidirectional: true,
    applications: ["V2H: home energy support or compatible backup", "V2B: building load support and demand management", "V2L: power compatible standalone appliances"],
    hardware: "V2H/V2B need compatible vehicles, conversion equipment and site integration. V2L commonly provides an onboard AC outlet or adapter and is not equivalent to a grid-connected charger.",
    control: "Site controls prioritise loads and battery reserves. Backup operation requires equipment designed to separate the site from the utility supply.",
    standards: "Applicable requirements depend on the electrical topology and region. Vehicle–EVSE communication standards do not certify a home backup installation.",
    safety: "Never backfeed a building through an ordinary outlet. Backup systems require approved isolation/transfer equipment and appropriate installation.",
    limitation: "V2X is an umbrella term, not a guarantee of grid export or whole-home backup. V2L must respect outlet ratings; V2H/V2B capabilities are product-specific.",
    model: "Reference only: the current simulator does not model home loads, outages, islanding or V2L appliances.",
  },
] as const;

export const COMPARISON_ROWS = [
  { name: "Energy direction", values: ["Grid → EV", "Grid ↔ EV", "EV → home/building/load; charging path varies"] },
  { name: "Primary purpose", values: ["Shift or reduce charging demand", "Charging flexibility + grid support", "Local energy support or backup"] },
  { name: "Hardware burden", values: ["Controllable charging equipment", "Compatible bidirectional EV + EVSE", "Outlet/adapter for V2L; site equipment for V2H/V2B"] },
  { name: "Conversion losses", values: ["Charging losses only", "Charging and discharging losses", "Discharge losses; full-cycle losses if recharged"] },
  { name: "Battery impact", values: ["Timing and SOC exposure change", "Additional cycling may occur", "Depends on discharge frequency and depth"] },
  { name: "Communications & security", values: ["Managed charging and protected control access", "Bidirectional dispatch, metering and protected remote control", "Local load coordination; topology-specific control"] },
  { name: "Grid value / compensation", values: ["Avoided peaks or tariff savings where applicable", "Potential contracted services; rules and eligibility vary", "Local savings or backup; grid payment not inherent"] },
  { name: "In this platform", values: ["Simulated", "Simulated peak-shaving", "Educational reference only"] },
] as const;

export const REFERENCES = [
  { name: "Open Charge Alliance — OCPP", url: "https://openchargealliance.org/protocols/", note: "Charge-point to management-system communication" },
  { name: "ISO — ISO 15118-20", url: "https://www.iso.org/standard/77845.html", note: "Vehicle–EVSE communication, including bidirectional transfer" },
  { name: "IEEE — IEEE 1547", url: "https://standards.ieee.org/ieee/1547/5915/", note: "US distributed-energy interconnection reference; local rules vary" },
] as const;