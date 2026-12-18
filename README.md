# EV Grid Intelligence

An interactive engineering simulation platform modeling electric vehicle fleet charging strategies (Uncontrolled, V1G, and V2G), local renewable generation, and distribution feeder constraints in 15-minute intervals.


Website link : https://ev-simul.lovable.app/

<img width="1880" height="876" alt="image" src="https://github.com/user-attachments/assets/7b0ab76b-36ee-4203-9cfa-06cb203ba549" />

---

## Overview

![EV Grid Intelligence Overview Dashboard](docs/screenshots/overview.png)

As electric vehicle adoption surges, uncoordinated charging poses severe peak-demand risks to distribution grids. When hundreds of vehicles plug in simultaneously after the evening commute, local substation transformers risk thermal overload.

**EV Grid Intelligence** models how commercial and depot EV fleets interact with local solar arrays, building loads, and grid interconnection limits in real time. Rather than relying on static averages, it runs a deterministic 15-minute simulation engine enforcing strict mobility constraints, battery efficiencies, and feeder headroom.

---

## Key Capabilities

- **Executive Overview (`/`)**: High-level KPI telemetry (Net Peak, Feeder Headroom, Solar Utilization, Active Fleet Capacity) and an interactive 24-hour demand curve comparing Uncontrolled charging with managed profiles.
- **Fleet Infrastructure (`/ev-charging`)**: 12 commercial EV assets with individual battery capacities (50–120 kWh), maximum charge/discharge rates, dual round-trip efficiencies, and arrival/departure deadlines across 4 charging hubs.
- **15-Minute Simulation Engine (`/simulation`)**: Dynamic time-step simulation toggleable across three primary strategies:
  - **Uncontrolled**: Immediate maximum-rate charging upon arrival (worst-case coincidence factor).
  - **V1G (Smart Charging)**: Unidirectional rate modulation and load-shifting toward midday solar surplus and off-peak hours.
  - **V2G (Bidirectional)**: Vehicle-to-Grid discharge shaving building peak demand while honoring vehicle departure SOC targets.
- **Multi-Strategy Comparison (`/comparison`)**: Trade-off matrix evaluating peak reduction, renewable curtailment, energy costs, and battery degradation (Equivalent Full Cycles).
- **Grid Dynamics (`/grid-analysis`)**: Duck curve analysis, solar curtailment quantification, and MW/h ramp-rate metrics across distribution feeders.
- **Standards & Protocol Guide (`/technology`)**: Architecture reference detailing ISO 15118-20, OCPP 2.0.1, and V2X grid topologies.

---

## Engineering Formulation

### 1. Battery Energy Balance
For each vehicle $i$ at 15-minute time-step $t$ ($\Delta t = 0.25\,\text{h}$):

$$\text{SOC}_{i}(t) = \text{SOC}_{i}(t-1) + \frac{P_{\text{ch}, i}(t) \cdot \eta_{\text{ch}} - \frac{P_{\text{dis}, i}(t)}{\eta_{\text{dis}}}}{C_{\text{bat}, i}} \cdot \Delta t$$

Subject to:
$$\begin{aligned}
\text{SOC}_{\min} &\le \text{SOC}_{i}(t) \le \text{SOC}_{\max} \\
\text{SOC}_{i}(t_{\text{dep}, i}) &\ge \text{SOC}_{\text{target}, i}
\end{aligned}$$

### 2. Feeder Headroom
$$P_{\text{total}}(t) = P_{\text{building}}(t) + P_{\text{fleet, net}}(t) - P_{\text{solar}}(t)$$
$$\text{Headroom}(t) = P_{\text{transformer, rated}} - P_{\text{total}}(t)$$

---

## Tech Stack

- **Framework**: TanStack Start v1 (Full-stack React 19)
- **Styling**: Tailwind CSS v4 with semantic dark telemetry tokens
- **Charts**: Recharts with responsive SVG overlays
- **Icons**: Lucide React
- **Testing**: Vitest with React Testing Library

---
