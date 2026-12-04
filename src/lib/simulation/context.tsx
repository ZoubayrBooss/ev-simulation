import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_SIMULATION_CONFIG, validateSimulationConfig } from "./profiles";
import { runSimulation } from "./engine";
import type { SimulationConfig, SimulationOutput, StrategyId } from "./types";

type SimContextValue = {
  config: SimulationConfig;
  setConfig: (next: SimulationConfig) => void;
  output: SimulationOutput;
  selectedStrategy: StrategyId;
  setSelectedStrategy: (s: StrategyId) => void;
  selectedStep: number;
  setSelectedStep: (step: number) => void;
  isRunning: boolean;
  errors: string[];
  execute: (nextConfig?: SimulationConfig) => void;
  resetDefaults: () => void;
};

const SimulationContext = createContext<SimContextValue | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_SIMULATION_CONFIG);
  const [output, setOutput] = useState<SimulationOutput>(() => runSimulation(DEFAULT_SIMULATION_CONFIG));
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyId>("v2g");
  const [selectedStep, setSelectedStep] = useState<number>(74); // 18:30 evening peak
  const [isRunning, setIsRunning] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const execute = (nextConfig?: SimulationConfig) => {
    const target = nextConfig ?? config;
    const errs = validateSimulationConfig(target);
    setErrors(errs);
    if (errs.length > 0) return;
    setIsRunning(true);
    setTimeout(() => {
      setOutput(runSimulation(target));
      setIsRunning(false);
    }, 120);
  };

  const resetDefaults = () => {
    setConfig(DEFAULT_SIMULATION_CONFIG);
    setErrors([]);
    setOutput(runSimulation(DEFAULT_SIMULATION_CONFIG));
  };

  const value = useMemo(
    () => ({ config, setConfig, output, selectedStrategy, setSelectedStrategy, selectedStep, setSelectedStep, isRunning, errors, execute, resetDefaults }),
    [config, output, selectedStrategy, selectedStep, isRunning, errors],
  );

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error("useSimulation must be used within SimulationProvider");
  return ctx;
}