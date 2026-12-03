import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PlaceholderBadge } from "@/components/layout/page-section";
import type { Vehicle } from "@/lib/vehicle-model";

export function VehicleDetails({ vehicle, onClose }: { vehicle: Vehicle | null; onClose: () => void }) {
  return (
    <Sheet open={vehicle !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {vehicle && <>
          <SheetHeader className="text-left">
            <SheetTitle className="font-mono">{vehicle.id} · Vehicle details</SheetTitle>
            <SheetDescription>{vehicle.connected ? `Connected to ${vehicle.stationId}` : "Disconnected · Scheduled connection"} · {vehicle.chargingStatus}</SheetDescription>
          </SheetHeader>
          <div className="mt-4"><PlaceholderBadge label="Simulated demo data" /></div>
          <section className="mt-6">
            <h3 className="text-sm font-semibold">Battery charge</h3>
            <div className="mt-4 flex items-baseline justify-between"><span className="font-mono text-3xl text-primary">{vehicle.currentSOC}%</span><span className="text-xs text-muted-foreground">Target {vehicle.targetSOC}%</span></div>
            <div className="relative mt-3 h-14 rounded-md border-2 border-muted-foreground/50 p-1" role="meter" aria-label="Battery charge" aria-valuenow={vehicle.currentSOC} aria-valuemin={0} aria-valuemax={100}>
              <div className="flex h-full overflow-hidden rounded-sm bg-muted"><span className="h-full bg-teal" style={{ flexBasis: `${vehicle.currentSOC}%` }} /></div>
              <div className="absolute inset-x-1 inset-y-0"><span className="absolute inset-y-0 w-px border-l border-dashed border-warning" style={{ left: `${vehicle.targetSOC}%` }} /></div>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground"><span className="text-warning">Dashed marker</span> · Target state of charge</p>
          </section>
          <section className="mt-6 border-t pt-5">
            <h3 className="text-sm font-semibold">Battery specifications</h3>
            <dl className="mt-3 space-y-3 text-sm">
              {[
                ["Battery capacity", `${vehicle.batteryCapacity} kWh`],
                ["Current SOC", `${vehicle.currentSOC}%`],
                ["Target SOC", `${vehicle.targetSOC}%`],
                ["Maximum charging power", `${vehicle.maxChargingPower} kW`],
                ["Current charging power", `${vehicle.currentChargingPower} kW`],
                ["Charging efficiency", `${Math.round(vehicle.chargingEfficiency * 100)}%`],
                ["Discharging efficiency", `${Math.round(vehicle.dischargingEfficiency * 100)}%`],
              ].map(([label, value]) => <div key={label} className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="shrink-0 font-mono text-xs">{value}</dd></div>)}
            </dl>
          </section>
          <section className="mt-6 border-t pt-5">
            <h3 className="text-sm font-semibold">Connection schedule</h3>
            <p className="mt-1 text-xs text-muted-foreground">Demonstration day · local time · Snapshot 14:00</p>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">{vehicle.connected ? "Arrival time" : "Scheduled arrival"}</dt><dd className="font-mono">{vehicle.arrivalTime}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Expected departure</dt><dd className="font-mono">{vehicle.departureTime}</dd></div>
            </dl>
          </section>
          <p className="mt-6 border-t pt-4 text-xs text-muted-foreground">Illustrative technical parameters only. No charging forecast or V1G/V2G optimisation is applied.</p>
        </>}
      </SheetContent>
    </Sheet>
  );
}