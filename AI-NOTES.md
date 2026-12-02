# AI-NOTES — read this first (for any AI or developer continuing this project)

Owner: Danial (architect, construction project manager). Works on an iPad (Safari) and Windows (Chrome).
Talks in Persian; reply in English is fine. **Rule: after every working session, update this file with what changed,
the design decisions and anything that speeds up the next session.**

## What this repo is
- AIDE · Executive Desk — secretary / CEO calendar desk. Static site (GitHub Pages) + Cloudflare Worker API
  `aide-api` (D1 database). Live: https://danialmor.github.io/aide/
- A **copy** of this repo lives in `danialmor/VERTEX` at `VERTEX/aide/`, synced by the VERTEX workflow
  `.github/workflows/sync-aide.yml` (every 5 min, or run "Sync Aide copy" by hand). Edit here, review in the VERTEX copy.
- In the VERTEX copy there is **no Aide login page**: people sign in on the VERTEX control panel (`VERTEX/admin/`);
  it signs them into Aide (`aideSso` in VERTEX `admin/index.html`, token stored as `localStorage['aide.tok']`).
  The standalone site keeps its own login. Session token is kept in localStorage because the API's cookie is third-party.

## Working method the owner wants
- Go **one template / one change at a time**; show it, wait for approval, then the next.
- Review happens in a Claude **artifact preview** (copy of the site with the API stubbed in-page; nothing is saved).
  Owner instruction 2026-12-01: bug reports are authorization to fix and publish to `main` (live) without a separate confirmation; preserve unrelated changes and verify the release. Design proposals still follow review before publishing.
- Design language is **English** (base); Persian is a layer applied at the end (Settings → Language: فارسی).
  Design in Gregorian first; Shamsi and other calendars are added at the end.
- Finger-friendly: touch targets ≥ 44px.

## Layout standard (approved)
- Reference = the **Roadmap** tab framing: content ~26px from the menu, ~32px from the right edge, 24px top/bottom,
  the main card fills the page height; small templates (no big card) are centred.
- No page title/description/top bar on tabs, no outer frame around the content area.
- **Navigation is a top bar** (from the owner's "Talmo" video): brand left · one rounded pill with all sections
  (scrolls sideways), active section = filled dark pill · search pill · icon circles on the right. CSS block
  "Top navigation" in `index.html` (desktop ≥ 821px; phones keep the bottom tab bar).

## Templates (Moxen) — `templates/<slug>/`
- 15 date/time templates run unchanged inside an iframe per tab (`js/template-frames.js`, tab ids `tpl-<slug>`).
  Tab names English; Persian names come from the interface dictionary (`/* template tabs */` in lang-dict).
- `templates/fa.js` is the bridge loaded by every template: (1) fit into AIDE — transparent page backdrops,
  decorative blobs hidden, dark full-page backdrops kept as cards, layout standard above; (2) translation
  Spanish → English (base) or → Persian when the desk language is fa; (3) theme bridge `MAP` — maps a template's
  own CSS variables to the site theme tokens `--t-*` (done: `lunario`; add one template at a time).
- Removed on purpose: "Time tools" combined tab (owner rejected), Layouts tab, the old rebuilt template tabs.
- Known leftovers: a few Spanish strings (Time dial sample text, Repeat-rule name, Year-to-day month names).

## Themes
- `A.THEMES` in `index.html`; 12 themes were added from the Moxen templates (Convite, Época, Esfera, Estadía,
  Franjas, Itinerario, Lunario, Parangón, Puntual, Rueda, Solape, Vencimientos).

## Release checklist
- Bump `VERSION` in `sw.js`; bump `?v=` on changed scripts in `index.html` and `fa.js?v=` in template pages.
- AIDE is the sole source of truth: edit and publish application files only in `danialmor/AIDE` on `main`. Never edit `VERTEX/aide/` directly, including its `.aide-source` marker. The VERTEX "Sync Aide copy" GitHub Actions workflow alone copies the source into VERTEX; verify the marker and workflow result after publishing. The schedule requests every five minutes but GitHub may delay execution. Only VERTEX-owned release metadata and integration files may be maintained in VERTEX itself.

## 2026-11-22 (later)
- Talmo theme is the approved default (light `talmo`, dark `talmo-night`); other themes selectable in Themes.
- Menu layout setting (Themes page → "Menu layout"): `top` (default, Talmo top bar) or `side` (previous side menu);
  stored as `settings.navLayout`, applied as `html[data-nav]`.
- Top bar round buttons: theme switch, Requests bell, Themes, Users (admin only), Settings, profile, lock, language, sign-out, New.
- Templates: only the main accent, neutrals and shadows follow the theme; decorative colours stay. Shamsi conversion in
  `templates/fa.js` (section 4) when `calSystem === 'jalali'`; day grids of Monthly calendar / Date picker / Book a time
  still need per-template conversion.
- Page titles hidden on: repeats, roadmap, tpl-lunario, tpl-epoca, tpl-turno, tpl-estadia, tpl-itinerario, tpl-recurrencia, tpl-convite.
- CEO view (step 3): `ceo.html` = read-only page for the CEO, opened by a private link `ceo.html#k=<48-hex token>` (no login).
  Worker endpoints: `POST/DELETE/GET /api/ceo-link` (secretary creates/revokes; stored in `system_settings` as
  `ceolink:<sha256(token)>` → workspace owner) and `GET /api/ceo/:token` (events, open tasks, name, calSystem, lang).
  Secretary tab `ceo-view` (`js/ceo-view.js`) creates/copies/revokes the link and previews the page.
  **Needs the updated `cloudflare/worker.js` deployed to the `aide-api` Worker.**
- AI (step 4): `js/ai-bridge.js` loads the VERTEX assistant (`shared/ai/ai.js`) and sets `window.VX_CTX` with the desk's events, tasks, requests and people.
- Team (step 5): `js/team.js` tab `team`: members of the VERTEX subscription (hub `GET /team/members`), per-member upcoming events (`event.for`), reminders (`task.forCode`), meetings and notices sent with hub `POST /notify`. VERTEX shows them in a bell on every platform (`shared/notify.js`, loaded by auth.js).
- Lock = flip clock: `js/flipclock.js` intercepts the Lock buttons and shows a full-screen flip clock (time, Shamsi/Gregorian date, next meeting); tap to return, no sign-out.

## 2026-11-22 — Brand "A" menu (top bar)
- In top-bar mode, Settings, Themes, language (EN/فا) and Sign out are hidden from the bar and shown in a vertical drop-down under the brand "A" (`.tb-drop`, script near end of index.html). Side-menu mode is unchanged.
- Pending (owner request): secretary keeps this full calendar; other users get an independent calendar per platform in their own desk; secretary can pick any user to view their work calendar.

## 2026-11-22 — Original FlipClock
- Lock now shows the owner's original FlipClock (flipclock/, from FlipClock-main.zip by imvbh) in a full-screen iframe. Sidebar, external icon fonts and social links removed; ✕ button posts `aide-flip-close` to return. Double-tap = full screen (original behaviour).

## 2026-11-22 — Smart tiles
- `js/smart-tiles.js` (window.AideSmart), used by index.html and ceo.html:
  - projects: reads public `VERTEX/msp-bi/data/store/pinfo.json` (Project Control). planned % = elapsed share of start→finish; state late (<-15 pts), watch (<-5), ok, soon (not started), done.
  - brief: one-line day summary (meetings, next, overlaps, requests, overdue/due tasks, free slot, projects behind).
- Today board: new cards `brief` and `projects` (in the Widgets picker and manager board). A single tap on any card now opens its page (was double-click only); Projects opens VERTEX Project Control.
- CEO page: Smart brief at the top and Project control at the bottom; the secretary turns each on/off in the CEO view tab (`settings.ceoTiles`). Worker returns `ceoTiles` (needs worker redeploy).

## 2026-11-22 — CEO page layout (phone / desktop)
- CEO view tab: Phone | Desktop switch. Per mode the secretary ticks which tiles show (stats, brief, today, next, reminders, projects), reorders with arrows; desktop also full width vs 1 column. Stored in `settings.ceoLayout`; worker returns it (redeploy needed).
- ceo.html picks phone layout under 700px, desktop above; the preview passes the layout in the hash (`&pv=`) so it updates at once. Phone preview is a 410px phone frame beside the settings.

## 2026-11-23 — About
- Brand A menu has "About": loads VERTEX shared/about.js (versions from VERTEX shared/releases.json, platform executive-desk). Aide version lives there now (1.39.0); bump it and add features (AD-xxx) there on every release.


## 2026-12-01 — Today board resize stability (review only)
- Branch `review/tile-resize-stability` starts from current main, rather than overwriting the older review/template-framing branch. Owner approved publishing on 2026-12-01; verify main and VERTEX mirror after release.
- Acomodo: resize uses initial dimensions + pointer delta; preview shows the packed destination; real cards and their saved dimensions are unchanged until release. Pointer cancellation restores the previous size; final pointer coordinates select the size. Width/height snap with data-tam, positions retain the spring animation.
- Tile content uses independent CSS grids for 1x1, 2x1, 2x2. Minimum row height 136px; narrower boards may scroll instead of crushing content. Compact cards omit lists/secondary badges where they cannot fit. Smart tiles no longer force absolute positions at every size.
- Guard pointer IDs, cancel interactions if the board width changes, remove resize-triggered full route redraw, and disconnect the observer/document listeners on view destruction.
- Validation: Acomodo JS parsed; 16,380 simulated resize/packing combinations at 13 board widths passed size selection, column bounds and non-overlap assertions. Browser-level Chrome/Safari/iPad gesture and visual verification still needed before release.
- Keep existing data, board preference keys and API unchanged. Before merging, update sw.js VERSION and VERTEX release metadata per release checklist, then sync the VERTEX copy. 

## 2026-12-02
- Bug fix: the top-bar section pill (`.side .nav`) did not scroll with the mouse wheel on desktop. Added a `wheel`
  listener at the end of `index.html` that turns vertical wheel into sideways scroll (RTL-aware; off when `data-nav=side`).
  sw.js VERSION bumped.
- Slim top bar (owner request): nav pill items 32px tall / 13px text, circles 38px; bell (Requests), Users and the
  profile avatar circle are hidden on the desktop top bar (Requests stays in the nav pill). CSS block "Slim top bar".
- Wheel fix v2: listener now on `window` (capture) and matches `.side .nav` via `closest`, so it survives the nav being rebuilt.
- One control standard: `--ctl-h: 38px`, `--ctl-fs: 13px`, `--ctl-shadow`; applied to top bar, page action buttons
  (`.topbar .btn`), quick-add input, and the board's Reset / Saved pills (`.ac-acciones`). CSS block "One control standard".
- Settings → Appearance: the Settings card (sintonia) now sits in the start corner and the tab list sits beside it
  (`.aide-look-grid`, both 580px tall; stacks under 1100px). Tab list redesigned in `js/customizable-tabs.js`:
  38px pill rows with switch toggles, count badge, short intro, "نمایش همه". Rows wrap in a responsive grid.
- Settings split into 7 tabs so each fits one screen (no scroll): Appearance · Language · Calendar · Holidays ·
  Profile · Schedule & security · Storage & backup. `js/settings-tabs.js` wraps the final settings render, sets the
  base tab through `A._settingsTab` (exposed in the settings view) and keeps only that tab's cards; the recovery card
  now shows only under Storage & backup. Compact rows (hints clamped to 2 lines); `.page` overflow hidden on settings
  for desktop ≥1100×700.
- Fix: Settings → Profile/data tabs crashed with "V is not defined" (data render used the vault's private `V`); now `A.vault`.
- CEO view tab: settings column (private link + layout list, compact 44px rows) beside a phone-frame live preview
  sized to the viewport (`.ceo-pair`); page does not scroll on desktop ≥901×700.
- Digits are ALWAYS Latin (owner rule): `D.dig` returns Latin, the Digits setting row was removed, and
  `js/global-fixes.js` rewrites any Persian/Arabic-Indic digit in text, attributes and inputs (MutationObserver),
  also inside template iframes (`templates/fa.js` calls `parent.AideLatinDigits`) and on `ceo.html`.
- Today: the board header (hint + Reset/Saved) is moved into the page top bar beside the title (`.ac-cab-in-top`).
- Digits v2: removed Persian-digit output at the source (D.faNum, templates/fa.js FD/num, ceo.html n/hm) and added -nu-latn to every fa-IR Intl format; the observer and the template translator were fighting.
- Safety: every Reset/بازنشانی/Restablecer/data-reinicia button (main page + all template iframes) asks for confirmation first (AideDocEnhance in js/global-fixes.js; timer page excluded). Right-click on an item opens its editor (focus + dblclick + F2/Enter); tested on Semana.
- Owner rule: NO reset buttons anywhere (hidden by AideDocEnhance; timer countdown reset kept). Hint/explanation texts (*-pista, .ac-hint, .topbar .sub, settings row hints, intros) are hidden; their text is a hover tooltip only when the guide (S.faOn) is on. Right-click menu everywhere: Edit · New · Delete (Delete key / delete button, with confirm). Tested on Semana.
- Fix: global-fixes.js used an undefined RXG and a /g regex with .test(); the digit walker threw on the first Persian digit, which in template iframes also stopped the right-click menu. Now RX (no g) + RXG, and templates/fa.js calls AideDocEnhance and AideLatinDigits in separate try blocks. Tested Solape in an iframe.
- CEO view redesigned: link bar (copy/open/share/turn off/new), card with two tabs: Card layout (phone/desktop, switches, width chip, reorder, default layout) and Display settings (theme light/dark/auto, privacy 'Busy', default filter, show filter buttons, density, auto-refresh 1–15 min, greeting). Options live in settings.ceoLayout.opts (worker already returns ceoLayout) and ceo.html honours them; preview updates via pv=.
- CEO page: 9 new tiles computed on the device (insights, free time, next meeting, week load, conflicts, people, travel/away, overdue, AI assistant that lazy-loads VERTEX local AI shared/ai/ai.js). Respect privacy option. Registered in js/ceo-view.js; layout editor list is a 2-column grid.
- Dates audit: templates used fixed demo 'today' (Oct/Nov 2026). Now real today/now in Semana (now line real-time), Recurrencia, Estadia, Parangon, Rueda, Epoca, Franjas, Vencimientos (current month), Lunario (current month), Turno (+ browser time zone). Shamsi in templates (fa.js): conversion now runs before translation, case-insensitive, day ranges (4 – 6 Dec), Spanish 'de' forms, and split month/year headers. g2j verified against Intl for 2020–2031 (0 mismatches). Still Gregorian: day-number grids inside Lunario/Vencimientos/Rueda/Recurrencia/Parangon month grids, Epoca year view; Solape shows its sample .ics week; Itinerario/Convite are fixed sample plans.
- Availability: preset buttons (Weekdays 10–12 & 14–16, Copy Monday → Fri, Clear all with confirm) moved to the page top bar beside Block dates; grid hint removed (now the heading's tooltip). Guide tooltips no longer attach to <main> (they piled up across pages).
- Solape: hint footer hidden, frame tightened (fits 720px). CEO page: thin subtle scrollbar; none inside the Aide preview frame.
