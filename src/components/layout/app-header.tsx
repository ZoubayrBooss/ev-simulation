import { useRouterState } from "@tanstack/react-router";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { pageTitleFor } from "@/lib/navigation";

export function AppHeader() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  return (
    <header className="sticky top-0 z-20 flex h-12 items-center gap-3 border-b bg-background/85 px-3 backdrop-blur">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-5" />
      <div className="flex min-w-0 items-baseline gap-2 text-sm">
        <span className="hidden text-muted-foreground sm:inline">EV Grid Intelligence</span>
        <span className="hidden text-muted-foreground sm:inline">/</span>
        <h1 className="truncate font-medium">{pageTitleFor(path)}</h1>
      </div>
      <div className="ml-auto flex items-center gap-2 rounded border px-2 py-1 font-mono text-[11px] text-muted-foreground">
        <span className="size-1.5 rounded-full bg-renewable" />
        <span className="hidden sm:inline">Educational model · Synthetic data</span>
        <span className="sm:hidden">Synthetic data</span>
      </div>
    </header>
  );
}
