<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep the shared navigation shell in the root route, with one typed leaf route per workspace; each page must be independently navigable.
- Keep illustrative datasets separate from presentation components so validated simulation outputs can replace them without changing the layout.
- Use Recharts for demand plots and a browser-safe vector schematic for the energy topology; this keeps the dashboard lightweight and SSR-compatible.
- Derive fleet KPIs and station occupancy from the same static snapshot, and apply table filters with pure functions; this prevents contradictory totals and keeps filter rules testable.
- Use the canonical vehicle model with kWh/kW, percentage SOC, ratio efficiencies and local HH:mm schedules throughout the fleet; this keeps engine inputs independent of display naming.
- Keep demonstration charging history in the analytics module, ending at the fleet snapshot and deriving headroom from rated capacity; this avoids implying forecasts or optimisation results.
- Derive Grid Analysis in a pure module from executed simulation outputs, with ramps in kW/h and energy integrated at the simulation interval; this keeps charts and totals consistent with the active scenario.
