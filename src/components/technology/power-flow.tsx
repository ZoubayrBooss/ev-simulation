import { ArrowRight, ArrowRightLeft, Car, Factory, Home, PlugZap } from "lucide-react";

export function TechnologyPowerFlow({ code, bidirectional }: { code: string; bidirectional: boolean }) {
  const Flow = bidirectional ? ArrowRightLeft : ArrowRight;
  const Supply = code === "V2X" ? Home : Factory;
  const destination = code === "V2X" ? "Home / loads" : "Electricity grid";
  return (
    <figure className="border-y py-6" aria-label={`${code} conceptual energy and communication paths`}>
      <figcaption className="mb-5 text-sm font-semibold">Power &amp; control paths</figcaption>
      <div className="grid grid-cols-[1fr_28px_1fr_28px_1fr] items-center gap-1 text-center sm:gap-4">
        <div className="min-w-0"><Supply className="mx-auto size-8 text-primary" /><p className="mt-3 text-xs font-medium">{destination}</p></div>
        <Flow className="size-6 text-primary" aria-label={bidirectional ? "Bidirectional power" : "Power to EV"} />
        <div className="min-w-0"><PlugZap className="mx-auto size-8 text-teal" /><p className="mt-3 text-xs font-medium">{code === "V2X" ? "Compatible interface" : "Charging equipment"}</p></div>
        <Flow className="size-6 text-teal" />
        <div className="min-w-0"><Car className="mx-auto size-8 text-renewable" /><p className="mt-3 text-xs font-medium">EV battery</p></div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-2 border-t border-dashed pt-3 text-xs text-muted-foreground"><ArrowRightLeft className="size-4 shrink-0" />{code === "V2X" ? "Site / vehicle control depends on topology" : "Control data can flow both ways"}</div>
      <p className="mt-3 text-center text-[11px] text-muted-foreground">{code === "V2X" ? "Supply to loads is EV → site; recharge capability and grid connection vary by system." : "Conceptual topology—not a wiring or installation diagram."}</p>
    </figure>
  );
}