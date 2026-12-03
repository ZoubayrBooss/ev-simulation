import { useState } from "react";
import { Search, RotateCcw, Zap, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DEFAULT_FILTERS, filterVehicles, SOC_RANGES, VEHICLES } from "@/lib/fleet-data";
import type { FleetFilters, Vehicle } from "@/lib/fleet-data";
import { cn } from "@/lib/utils";
import { VehicleDetails } from "./vehicle-details";

function FleetSelect({ label, value, onChange, options }: {
  label: string; value: string; onChange: (value: string) => void; options: { id: string; label: string }[];
}) {
  return (
    <div className="min-w-0">
      <label className="mb-1 block text-[11px] text-muted-foreground">{label}</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

export function VehicleTable() {
  const [filters, setFilters] = useState<FleetFilters>(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const vehicles = filterVehicles(VEHICLES, filters);
  const active = Object.keys(DEFAULT_FILTERS).some((key) => filters[key as keyof FleetFilters] !== DEFAULT_FILTERS[key as keyof FleetFilters]);
  const update = (key: keyof FleetFilters, value: string) => setFilters((previous) => ({ ...previous, [key]: value }));
  return (
    <section className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><h2 className="text-sm font-semibold">Vehicle fleet</h2><p className="mt-0.5 text-xs text-muted-foreground">Departure times refer to the demonstration day · local time</p></div>
        <span role="status" className="font-mono text-xs text-muted-foreground">{vehicles.length} / {VEHICLES.length} vehicles</span>
      </div>
      <div className="mb-4 grid grid-cols-2 items-end gap-3 md:grid-cols-[minmax(180px,1.4fr)_1fr_1fr_1fr_auto]">
        <div className="col-span-2 md:col-span-1">
          <label htmlFor="vehicle-search" className="mb-1 block text-[11px] text-muted-foreground">Vehicle ID</label>
          <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input id="vehicle-search" placeholder="Search vehicle ID…" value={filters.search} onChange={(e) => update("search", e.target.value)} className="pl-9" /></div>
        </div>
        <FleetSelect label="Connection" value={filters.connection} onChange={(v) => update("connection", v)} options={[{ id: "all", label: "All connections" }, { id: "connected", label: "Connected" }, { id: "disconnected", label: "Disconnected" }]} />
        <FleetSelect label="Charging status" value={filters.charging} onChange={(v) => update("charging", v)} options={[{ id: "all", label: "All statuses" }, { id: "charging", label: "Charging" }, { id: "idle", label: "Idle" }]} />
        <FleetSelect label="SOC range" value={filters.soc} onChange={(v) => update("soc", v)} options={[...SOC_RANGES]} />
        <Button variant="outline" size="icon" title="Reset filters" aria-label="Reset filters" disabled={!active} onClick={() => setFilters(DEFAULT_FILTERS)}><RotateCcw /></Button>
      </div>
      <div className="overflow-hidden rounded-md border bg-panel">
        <Table className="min-w-[940px] text-xs" aria-label="Demonstration vehicle fleet">
          <TableHeader><TableRow className="bg-muted/30">
            <TableHead>Vehicle ID</TableHead><TableHead>Battery (kWh)</TableHead><TableHead>SOC</TableHead><TableHead>Target SOC</TableHead><TableHead>Max power (kW)</TableHead><TableHead>Connection</TableHead><TableHead>Departure</TableHead><TableHead>Charging status</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {vehicles.map((v) => (
              <TableRow key={v.id} onClick={() => setSelected(v)} className="cursor-pointer" data-state={selected?.id === v.id ? "selected" : undefined}>
                <TableCell className="font-mono font-medium text-primary"><Button variant="link" size="sm" className="h-auto p-0 font-mono text-xs" aria-label={`View ${v.id} details`} onClick={(event) => { event.stopPropagation(); setSelected(v); }}>{v.id}</Button></TableCell>
                <TableCell className="font-mono tabular-nums">{v.batteryCapacity}</TableCell>
                <TableCell>
                  <div className="flex w-28 items-center gap-2">
                    <div role="meter" aria-label={`${v.id} state of charge`} aria-valuenow={v.currentSOC} aria-valuemin={0} aria-valuemax={100} className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <span className={cn("h-full", v.currentSOC < 30 ? "bg-warning" : v.currentSOC >= 80 ? "bg-renewable" : "bg-teal")} style={{ flexBasis: `${v.currentSOC}%` }} />
                    </div>
                    <span className="w-8 text-right font-mono">{v.currentSOC}%</span>
                  </div>
                </TableCell>
                <TableCell className="font-mono">{v.targetSOC}%</TableCell>
                <TableCell className="font-mono">{v.maxChargingPower}</TableCell>
                <TableCell><span className={cn("flex items-center gap-1.5", v.connected ? "text-renewable" : "text-muted-foreground")}><span className={cn("size-1.5 rounded-full", v.connected ? "bg-renewable" : "bg-muted-foreground")} />{v.connected ? "Connected" : "Disconnected"}</span>{v.connected && <span className="ml-3 font-mono text-[10px] text-muted-foreground">{v.stationId}</span>}</TableCell>
                <TableCell className="font-mono">{v.departureTime}</TableCell>
                <TableCell><span className={cn("inline-flex items-center gap-1 rounded border px-1.5 py-0.5", v.chargingStatus === "charging" ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground")}>{v.chargingStatus === "charging" ? <Zap className="size-3" /> : <Pause className="size-3" />}{v.chargingStatus === "charging" ? "Charging" : "Idle"}</span></TableCell>
              </TableRow>
            ))}
            {vehicles.length === 0 && <TableRow><TableCell colSpan={8} className="h-32 text-center"><p className="font-medium">No matching vehicles</p><p className="mt-1 text-muted-foreground">No vehicles match the selected ID and filters.</p><Button variant="link" size="sm" onClick={() => setFilters(DEFAULT_FILTERS)}>Reset filters</Button></TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Max power is the vehicle limit, not its current draw. Filters affect the table only; fleet totals and station occupancy remain unchanged.</p>
      <VehicleDetails vehicle={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
