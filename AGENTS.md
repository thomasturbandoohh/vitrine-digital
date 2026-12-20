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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The platform name lives only in `src/config/site.ts` (`PLATFORM_NAME`); never hard-code it elsewhere. Why: the official name is still undecided and must be swappable in one place.
- Landing page sections are one component each in `src/components/landing/`, assembled in `src/routes/index.tsx`; later phases add new route files instead of growing the landing. Why: keeps phase 1 isolated from future dashboards and auth.
- Demo stores and products live in `src/data/catalog.ts`; region state and demo price formatting live in `src/hooks/use-region.tsx`. Why: one source for sample content and for the Angola/Portugal/Brasil selector.
- Actions that belong to later phases call `comingSoon()` from `src/components/landing/coming-soon.ts` instead of navigating. Why: phase 1 has no auth, payments, real chat or extra pages.
- Colours, shadows, glass and motion are tokens and utilities in `src/styles.css`; components use them, never raw colour classes. Why: single visual identity.
