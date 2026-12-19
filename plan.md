# Frontend redesign plan

## Implemented direction

The homepage combines the area finder (C) with the illustrated local guide (A). The rent map (B) offers a second way to explore. The budget calculator comes next in the navigation, followed by analytics.

1. Start at `/`. Search by neighbourhood or filter by 1BHK rent, metro line or the price of a meal for two. The first six cards show featured areas. “Show more areas” reveals additional locations from the price records.
2. Open `/?area=Indiranagar`. The area name doubles as a selector. Show a local introduction, transit where known, restaurant examples, rent and a comparison with the median of the available 1BHK area estimates. A small sample means fewer than five observations. Keep gaps visible when a local rent is missing.
3. Open “Check my budget” to add other monthly expenses to rent. The detailed calculator opens with the area and housing type when available. The quick check keeps spending inputs in memory.
4. Open `/explore?area=Indiranagar` to locate the neighbourhood. The map starts with ward boundaries and metro corridors. Disable wards for a street map. Selecting a marker or list entry updates the area panel.
5. Keep the original price explorer, voice search, category filters, contributions and recent prices below the guide. Searching this section leaves the rent comparison unchanged.

Eight profiles include editorial descriptions and example meals drawn from the project datasets. Other neighbourhoods use their local price records and restaurant lookup. Keep these descriptions and metro tags under review as coverage changes. The top bar includes language and theme controls. The menu retains access to all routes.

## Original brief

The notes below record the initial dashboard proposal. The implemented direction above supersedes its sidebar, home layout and scope.

Scope: design tokens, app shell, Dashboard page. Other pages inherit tokens.
Direction: refined editorial, dark + light themes, keep saffron accent.

## Findings (why redesign)
- Every section is the same bordered card, so nothing leads the eye.
- System font only; no typographic personality.
- Dark only (`<html class="dark">`, `color-scheme: dark`); no light theme or toggle.
- Sidebar brand is plain text; 9 ungrouped nav items.
- Hard-coded hex in `Analytics.tsx` (`chartText`, `chartGrid`, stroke `#f59e0b`) and `LifestyleCalculator.tsx` (`COLORS`).
- 166-line footer on every page, with 4 placeholder social links (x.com, instagram.com, linkedin.com root URLs).

Keep: warm graphite + saffron palette, `tnum` numerals, focus ring, lazy routes, Radix primitives.

## 1. Tokens and fonts (`src/index.css`, `index.html`)
1. Install self-hosted fonts (CSP allows `'self'`):
   `pnpm add @fontsource-variable/besley @fontsource-variable/hanken-grotesk`
   Import both in `src/main.tsx`.
2. Add to `@theme inline`: `--font-display: "Besley Variable", Georgia, serif;` and `--font-sans: "Hanken Grotesk Variable", ui-sans-serif, system-ui, sans-serif;`
3. Split `:root` into light (default) and `.dark`. Remove `color-scheme: dark` from `:root`; set `color-scheme: light` on `:root` and `dark` on `.dark`.
   - Light "jacaranda mist": background `270 20% 97%`, card `0 0% 100%`, foreground `265 25% 12%`, border `268 14% 86%`, muted-foreground `266 10% 40%`, primary `31 95% 36%` with white foreground (saffron text passes contrast on light).
   - Dark: keep the current values.
4. Add chart tokens `--chart-1..5` for both themes: saffron, metro purple, metro green, metro blue, muted. Expose as `--color-chart-1..5`.
5. `index.html`: remove `class="dark"`; add an inline script before `<div id="root">` that reads `localStorage.theme` (fallback `prefers-color-scheme`) and toggles `dark` on `<html>`. CSP already allows inline script.
6. Type scale: h1 `font-display` 2.5-3.5rem, tracking -0.02em, leading 1.05; h2 `font-display` 1.25rem; body Hanken 15px/1.6; numerals `tabular-nums`. Body line length under 75ch.

## 2. Theme toggle
- `src/hooks/use-theme.ts`: state `light|dark`, persist to `localStorage.theme`, toggle the `dark` class on `document.documentElement`.
- `src/components/layout/ThemeToggle.tsx`: ghost icon button (Sun/Moon from lucide), `aria-label="Switch to dark theme"` / `"Switch to light theme"`.
- Place it at the bottom of `Sidebar` and in `Topbar` (mobile).

## 3. Shell
- `Sidebar.tsx`
  - Brand mark: 28px rounded square, `bg-primary`, a "₹" in `font-display`; wordmark "Bengaluru" (display) with "cost explorer" muted underneath.
  - Group nav, sentence-case muted group labels (no all-caps tracking):
    - Explore: Dashboard, Rent map, Real estate, Restaurants
    - Compare: Area battle, Lifestyle calculator, Analytics
    - Project: About us, Contact
  - Active item: `bg-muted` plus a 2px `bg-primary` bar on the left. Drop the border box.
- `Topbar.tsx`: use the same brand mark, add `ThemeToggle` on the right.
- `Footer.tsx`: shrink to one row. Left: "© year Cost of Living in Bengaluru". Middle: Privacy, Terms, Cookies. Right: GitHub link only. Remove the 4 placeholder social links and the duplicated Explore column (the sidebar has it).
- `DashboardLayout.tsx`: keep the structure; main `max-w-[1200px]`, padding `px-5 md:px-10 py-8`.

## 4. Dashboard (`src/pages/Index.tsx` + `components/dashboard/*`)
Wireframe:
```
Living in [ Indiranagar v ]        <- display h1, area picker inline in the headline
One-line sample/source note

+---------------------------+   2BHK rent     Rs 42,000 / month
|  1BHK rent / month        |   Matching prices  118 of 640
|  Rs 28,500                |   Categories     9
+---------------------------+   (hairline-separated list, no cards)

[ Search by item or category ........ ]  [Clear filters]

[ Prices by category ]        [ Contribute a price ]
[ Recent prices ]
```
- `NeighborhoodSelector.tsx`: add `variant="headline"`: trigger styled as large display text with a 2px primary underline and chevron. Pass `<SelectValue>{area === "All Areas" ? "Bengaluru" : area}</SelectValue>` so the headline reads "Living in Bengaluru". Keep the aria-label.
- Hero readout (new `components/dashboard/RentReadout.tsx`): bordered panel, label in muted text, value `font-display text-5xl md:text-6xl tabular-nums`, "/ month" unit. Shows the 1BHK average; falls back to "No data".
- `StatCard.tsx`: remove the 4-up grid-of-cards. Render the remaining stats as a `<dl>` with `divide-y`, label left, value right.
- `CostDistributionChart.tsx`: bar height `h-1.5`; first bar `bg-chart-1`, the rest `bg-chart-2/60`; move the median hint into a `title` attribute.
- `RecentContributions.tsx`: fix light-theme contrast: `text-amber-700 dark:text-amber-400` and `border-amber-600/40` on the thin-sample badge.
- Contribute panel: drop the card background (`bg-muted/40`, no border) so it reads as secondary.
- Motion: none on load. Only a 150ms colour transition on interactive elements. Respect `prefers-reduced-motion`.

## 5. Light-theme fallout (small fixes outside scope)
- `Analytics.tsx`: `chartText = "hsl(var(--muted-foreground))"`, `chartGrid = "hsl(var(--border))"`, line stroke `hsl(var(--chart-1))`.
- `LifestyleCalculator.tsx` `COLORS`: replace with `chart-1..5` via `hsl(var(--chart-n))`.
- `ExploreMap.tsx`: check the Leaflet tile layer and marker borders in light mode.
- `grep -rn "text-amber\|text-emerald\|text-red-\|bg-black" src` and add `dark:` variants where a colour is only readable on dark.

## 6. Verify
1. `pnpm install && pnpm lint && pnpm build`
2. `pnpm dev`, check each route in both themes at 375px, 768px and 1280px.
3. Contrast: body text >= 4.5:1, `text-primary` on background >= 4.5:1 in both themes (check with browser devtools).
4. Keyboard: tab through the sidebar, the headline picker and the theme toggle; focus ring visible.
5. Reload with `localStorage.theme` set to each value; confirm there is no flash of the wrong theme.

## Not changing
Data hooks, Supabase client, routes, `lib/*`, other pages' layouts.
