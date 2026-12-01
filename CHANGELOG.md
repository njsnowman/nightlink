# Changelog

## 0.8.28-rc.46 - local candidate

- Add optional local planning tools using independent project snapshots: point budget inspection, bounded boundary/exclusion terrain screening, sampled obstacle/path terrain imports and connected 3D, GPX/GeoJSON route classification, parametric antenna/profile experiments, local presets, and confirmed direct-measurement residuals. Study bundles include their source snapshot and observations; normal project backups remain unchanged. No CloudRF integration. See [#199](https://github.com/njsnowman/nightlink/issues/199) and [validation record](releases/0.8.28-rc.46.md).


## Unreleased

- macOS version (test builds): CI builds an unsigned, ad-hoc-signed universal app (Apple silicon and Intel, macOS 12+) as Nightlink-<version>-mac.dmg and .zip, with SHA256SUMS-mac.txt, and checks the bundle settings, both architectures and that the app starts. macOS additions: the standard application menu (so Copy, Paste and Undo work), reopening the window from the Dock, a black-and-white menu-bar icon with the unread count as its title, the unread count on the Dock icon, Bluetooth and location permission text, and update checks that offer the macOS .dmg verified against SHA256SUMS-mac.txt. The app is not notarized: macOS asks you to allow it once in System Settings > Privacy & Security. Windows builds are unchanged.
- Offline vector maps (owner request): the offline maps folder also reads PMTiles and vector MBTiles files. With a vector map on, Map style offers offline vector styles drawn on this computer: Light, Dark, Terminal (VGA 16-colour), Red light (red on black) and Military (olive). Auto picks the one that matches the interface or skin. They stay sharp at every zoom and need no Internet.
- Download an area (owner request): Settings > Data & updates > Offline maps > Download an area. Drag the corners of a box on a map, choose a source and detail level, and see the tile count and estimated size before downloading. Sources: Streets vector from the latest OpenStreetMap build by Protomaps (ODbL, attribution kept), and for U.S. areas USGS Topo and USGS NAIP aerial imagery (public domain). Downloads are saved as MBTiles in the maps folder, with progress and Cancel, up to 60,000 tiles per area. A cancelled or failed download leaves no partial file.
- Offline maps (owner request): raster MBTiles files in Documents\Nightlink Maps are read from disk instead of being copied into app storage, so there is no 100 MB or 12,000-tile limit. Several packs can be on at once; where they overlap, the most detailed pack is shown. Settings > Data & updates > Offline maps lists each pack with size, zoom range and attribution, with on/off, Add map file, Open maps folder and Remove (to the Recycle Bin). Vector or unattributed files are listed with the reason they cannot be used. Use offline maps first serves covered areas without an Internet request. The Planner's Offline maps style uses the same packs. The older single imported pack (Diagnostics > Maps) still works as a last fallback.
- Maps (owner request): one map style setting for the Network, Coverage, Tactical and Planner maps, on the Network map and in Settings > Data & updates > Map style. Styles: Streets (OpenStreetMap), Light and Dark (CARTO), Topo (OpenTopoMap), USGS topographic and shaded relief, Satellite (Esri World Imagery, online only), USGS aerial imagery and imagery + contours. MapTiler, Stadia Maps and Thunderforest styles appear after you enter that provider's API key; keys stay on this computer and are sent only to that provider. Auto uses the dark map in Terminal and the Tactical, Military and Red light skins. Imported offline packs still apply when offline.
- Planner storage: every operation now settles on transaction abort or error as well as on success. A connection dropped by another window's upgrade, or closed by the browser, reopens on the next operation; before, later operations failed until restart. Unsettled operations can be listed (`NightlinkPlanner.store.pending()`), and planner browser tests print them before closing to diagnose an intermittent CI hang ("Resulting promise was garbage collected").
- Direct Messages page (owner request): each conversation row has Delete beside Open DM. For a conversation with saved messages, it clears them from this computer after confirmation, with Undo. Messages already sent cannot be recalled from other radios. For a radio contact without saved messages, it opens the existing Remove from radio dialog.
- New logo (owner choice from four mockups): Mesh N, the letter N drawn as linked radio nodes, in cyan on a dark tile. It replaces the Signal Bridge mark in the Windows icon (all sizes; 16 to 24 px use a simplified pixel-grid N), About, the startup lock and the installer sidebar. The NIGHTLINK block wordmark is unchanged.

## 0.8.32 — 2026-11-29

- Contacts (owner report: "Radio rejected request (code 3)" adding KD9GUD-1): radio error codes now read in plain language (for example "Your radio's contact list is full (code 3)"); Contacts shows "N / max on the radio" from the radio's device info, amber near the limit and red when full; adding a contact to a full radio opens a dialog that explains it and offers Remove all except favorites.
- Contact Book: a public key can be added when editing an existing entry (validated, and refused if it belongs to another entry); each saved identity has Message (on the radio) or Add to radio (adds it with its saved name, then opens the DM).

- Fix (owner report): in Terminal with Text size Large or Extra large, the chat input was pushed below the window. The page height now accounts for the text zoom (`--t-zoom`), so the input, quick replies and key bar stay visible. Regression test: terminal-zoom-fit.
- Quick replies are off by default (owner choice); turn them on in Settings > Appearance > Quick replies. A stored choice is kept.

- Cards skin: Military (owner request): digital camouflage background (military-camo.svg, shipped with the app so the startup lock can load it), a faint camo texture inside panels, olive-drab frames with stencil-style headings, tan marking for your messages, blaze-orange mentions and an olive-tinted map. Chat, heading and menu text stays at 4.5:1 or better.

- Route control for direct messages (owner request): a Route chip beside the DM name shows the saved route (Flood, Direct, or N hops with repeater names) and opens an editor with Auto (learned route, flood fallback), Flood (clear the saved route now), Use last heard route (their latest message path, reversed) and Custom path (pick repeaters in order, reorder, remove; 1-, 2- or 3-byte hop IDs; warns when an ID is shared by several repeaters or unknown). Saving writes only the contact's path on the radio (CMD_ADD_UPDATE_CONTACT with the other stored fields kept) and reads it back. Optional per contact: do not fall back to flood. Terminal: /route, /route flood | auto | last | set A,B | lock on|off | edit.

- Delete messages from this computer (owner request): Delete on a message (Cards hover bar; Terminal message actions or /delete) with Undo for 8 seconds, and Clear this conversation for a DM or channel (Cards Messages > More; Terminal /clear) after confirmation. Pins of removed messages are removed. Messages already sent cannot be recalled from other radios.

- Tactical map (Cards > Skin: Tactical): crosshair markers on the local Radio map for your radio (red), contacts (cyan) and repeaters (yellow), each titled with bearing, distance (km and mi) and Maidenhead grid from your radio; a north arrow; and a readout of the grid, bearing and distance under the pointer.
- School / District extras: Plain wording (on by default) shows "Sent", "via 3 relays" and Connected / Receiving / Sending / Confirmed / Problem in place of radio terms, with the radio term in the tooltip. Simple menu hides Radio, Diagnostics, Contact Book and Operations. An admin PIN (4–12 digits, stored as a salted SHA-256 hash) locks Interface, Glass, Skin and the School settings until it is entered; it deters changes on shared PCs and does not protect saved data.
- Nodes: SNR history for the last 24 hours as a small sparkline beside LAST SNR, with the reading count, low, average and high in the tooltip. Readings below -10 dB are dimmed. Stored on this computer per radio, up to 48 readings per node.
- Coverage layer on the local Radio map: a Coverage button colours each located node by its average SNR over 24 hours (strong, good, fair, weak, poor) with a legend. Off by default; the choice is remembered.
- Quick replies: a row of short phrases above the message box in Cards chat, Terminal chat and DM windows. Clicking one puts the phrase in the box; nothing is sent until you press Enter or Send. Edit the list (up to 8) or hide it in Settings.
- Net check-in (Ctrl+P, Terminal More, Cards Tools): start a roll call on a channel from your favourites, all contacts or anyone who posts. People who post on that channel after the start are checked in; mark or undo by hand; copy the log or download CSV. The net survives a restart. Nothing is transmitted by the tool.
- Node alerts (Settings, off by default): a notice, an Activity entry and, when allowed, a desktop notification when a favourite node has not been heard for 30 min to 12 h, once per quiet spell with a recovery notice, and when your radio battery drops below 3.5 V.
- Fix: the "Live map needs the internet" note no longer stays over the local Radio map after choosing Radio map.
- Publish release workflow (`.github/workflows/publish-release.yml`, manual): publishes a draft candidate as `vX.Y.Z` latest with the title and notes from `releases/X.Y.Z.md`, only when package.json matches, the candidate's SHA-256 values and source commit are in the record and no checklist item is open; then checks that the in-app updater accepts the release.
- Tests: `navigation-flows` and `startup-connect` updated for channel tabs and the Settings Connection page, and added to the browser suite.

## 0.8.31 — 2026-11-28

- Cards skins (owner request): Settings > Interface > Skin offers Standard (default, with Glass), Tactical (grey-green field look with corner brackets), Red light (all red on black for night vision, including avatars, status lights and maps), Radio panel (brushed-metal panels with an amber display window) and School / District (light and plain, with a district name in the sidebar and a district colour; colours too light for white text are refused). Applies in the main window, detached DM and startup lock. Glass applies to Standard only. Terminal is unchanged.

## 0.8.30 — 2026-11-28

- Terminal style pass: Settings > Chat density (Normal, Compact, Roomy); Settings > Signal symbols adds ▲ ◆ ▼ to SNR badges and Nodes bars so quality is readable without colour; Settings > Retro animation (off by default; reduced motion always turns it off) blinks the Overview command cursor; Settings > Title bar banner replaces the page art with up to 24 characters; the Overview node box shows the last node heard directly (heard: name, SNR, age); shortened names show the full name on hover; the selected or hovered Nodes row is highlighted; page action buttons share one size.
- Cards glass (owner request): Settings > Interface > Glass offers Frosted (default), Liquid and Off. Frosted shows see-through, blurred panels with light edges over a soft colour glow; Liquid also bends what is behind each panel and uses more graphics power. The Windows transparency-effects setting (prefers-reduced-transparency) shows solid panels. Terminal is unchanged.
- Cards: a Reply, Copy and Path bar appears on message hover or focus; the battery tile shows a trend line for this session; the page subtitle that repeated the sync pill is hidden; Contacts shows an empty state with a Connect radio button; the Search button's tooltip names Ctrl+K and Ctrl+P.
- Cards design pass (owner request): sidebar Contact Book and Operations items get icons and match the main items; Settings checkbox rows use an aligned toggle layout; Activity becomes a timeline with event icons, a time column and filters (All, Connection, Radio, Messages, Problems); chat avatars are coloured per sender, with a ring for favourites, and consecutive messages from one sender are grouped; your own messages align right; the Overview signal tile shows good, fair or weak, and the messages tile a 12-hour sparkline; the Overview map shows a short explanation and a Radio map button when the internet is unavailable; the Signal Rail lights are larger and labelled; empty chats show an icon and a Connect radio button; the header clock is removed in Cards and the Search label hides on narrow windows.
- Terminal chat: day separators read Today, Yesterday or the date; favourite contacts (★ on Nodes) are marked with a star before their name, in both interfaces.

## 0.8.29 — 2026-11-28

- Nodes LAST SNR: nodes your radio does not hear directly show `relayed · N hops` (from the latest relayed advert this session) or `route · N hops` (known outbound route) instead of a bare dash. Owner feedback: only the three directly heard nodes had values.
- Fix (owner report on the 0.8.29 build): Nodes LAST SNR could be missing or appear on the wrong node. Rows were matched to contacts by position, but the favourites view, search and filters remove or hide rows, and only the first four rows were decorated outside View all. Rows now match by their contact index, and the column shows whenever the Nodes page is open.
- Overview last callers (owner report): the list refreshes as messages and adverts arrive while the Overview is open, and is ordered by when your radio heard each caller, not by the sender's clock. Incoming messages now store a local receive time. Nodes with clocks set in the future show `--:--` instead of staying pinned at the top. The name column is wider (up to 26 characters).
- Nodes LAST SNR also uses repeater and companion adverts your radio hears directly (zero hops, matched by full public key), so every node in direct radio range gets a reading, not only the final hop of messages. The newest reading wins; the tooltip says whether it came from an advert, a message's final hop or a direct packet. Owner report, 2026-11-27: only the owner's own nearby nodes showed values.
- First-run setup guide (new installs only: no saved radio profile): four steps (welcome, connect your radio with live sync status, first messages, finding your way around), each linking to the matching Help topics. Skip or finish once; reopen from Ctrl+P, More or Help > About > Setup guide. Not shown automatically to existing users.
- Report a bug / Request a feature: a short form that opens a pre-filled GitHub issue (labels bug or enhancement; version, platform and interface added; radio name, keys and messages not included). Nothing is sent from Nightlink and no webhook or secret ships in the app. Available from Ctrl+P, More, Help > About and the last setup step.
- Terminal: the RF indicator is no longer in the bottom bar (owner request); the Propagation monitor stays under More in the menu bar.
- Update notice no longer covers the message box (owner report, 2026-11-27). Terminal: it appears in the bottom status line as `UPD 0.8.28 ↗` (click to open the download; full text in the tooltip). Cards: it moved from the bottom right to the top right, under the header.
- Terminal consolidation (owner choice): the top strip (Focus, breadcrumb, Internet, sync, RF, Inbox, Search, Compact) is hidden. Internet and RF state appear in the status line; the link field opens the radio connection; Focus mode, Compact, Activity inbox and Radio connection are Ctrl+P entries. Each page's keys join the bottom F-key bar without repeats. The chat status bar no longer repeats the clock, node name, link or RF. A More menu in the menu bar lists Contact Book, Mesh Planner, Backup, Propagation and RX Log.
- Fix: Nodes LAST SNR showed `-` for repeaters. It now also uses the SNR your radio measured from the final hop of received messages (the repeater that delivered them), when that hop matches exactly one repeater. Values appear as messages arrive while connected; nodes not heard this way keep `-`.
- Pinned messages (terminal chat): /pin pins the selected message, or the latest when none is selected; /pins lists pins; /unpin [n] removes one or all. Up to five per window, shown in a [PIN] bar at the top of the log; selecting a pin scrolls to the message. Stored locally per radio identity; nothing is sent to the radio.
- Terminal status line shows auto-reconnect progress while the link is down: `retry N in Xs`, `reconnecting`, or `retry stopped`.
- Terminal chat split view: F6 opens a read-only pane with the latest 60 lines of another window beside the active one. Press F6 again for the next window, then off; the pane also has a close button. Below 1000 px the window list hides to make room.
- Settings > Custom colours (terminal): change body text, accent, highlight and bar colours. A colour is applied only if text keeps at least 4.5:1 contrast (text on black; white title text on the bar). Stored locally; Reset returns to VGA colours.
- Terminal page title bars show a one-line ANSI motif per page (decorative, hidden from screen readers, hidden below 900 px).
- Settings > Nick colours (terminal): Single colour (default; the owner-approved cyan) or By sender, which gives each chat nickname one of eight VGA colours chosen from its name. All eight are at least 4.5:1 on black.
- Settings > Sound pack adds Modem (FSK warble, 1070/1270 and 2025/2225 Hz) and BBS bells (triangle chimes) alongside Standard and Retro (PC speaker). Every sound is 0.6 s or shorter. Existing sound switches and quiet hours still apply.
- Terminal status line: `DM n` when direct messages are unread (a button that opens Direct Messages) and `NF x dBm`, the noise floor reported by the radio (hidden below 900 px).
- Fix: terminal dialog buttons that hold structured content (such as message-path repeater rows) could briefly take the grey key-cap style, at 1.0-2.3:1 contrast, before the rc.57 state classes updated. That one rule again uses `:has()` on the button itself, which applies immediately and showed no measurable cost (insert recalculation about 0 ms).
- Command palette: Ctrl+P (or ^P Go to in the terminal key bar) opens a Go to box listing pages, channels, contacts and common actions. Typing filters the list, the arrow keys choose and Enter opens. Works in both interfaces. Navigation only; nothing is sent to the radio. Ctrl+K remains message Search.
- Nodes page: the reported SNR column is shown again, as LAST SNR with four bars, and LAST ADVERT shows a relative age (for example 5m ago) with the exact time on hover. The SNR is the value from the last direct message received from that contact; it stays blank when none has been received. The column remains hidden on Overview and in compact mode.
- Terminal status line on the right of the key bar: node name, `✉ N unread` (a button that opens chat, highlighted when N > 0), battery voltage `BAT x.xx V` with `LOW` below 3.50 V, and the existing link state. Updates on sync, identity, battery and message events. Tracks [#227](https://github.com/njsnowman/nightlink/issues/227).
- Chat performance: CSS `:has()` selectors are replaced by state classes kept current by `has-state.js` (table in `has-state-rules.js`, generated by `scripts/replace-has-selectors.cjs`). Those selectors made Chromium restyle the whole document on every DOM insertion, about 50 ms with long histories. Terminal chat now appends new messages to the existing transcript instead of rebuilding it, when the window is followed to the end and nothing else changed. Simulated benchmark (3,000 stored messages, headless Chromium): median time per received message fell from about 110 ms to about 6 ms. Tracks [#207](https://github.com/njsnowman/nightlink/issues/207).
- Terminal design pass: older chat lines show `MM/DD HH:MM`; the message selected for reply or reaction is highlighted; floating menus share the dialog drop shadow; card-era greys in Device Center, Radio Tools, Nodes, Radio, Settings and Search map to the VGA palette; ANSI art for empty Search and Activity and beside Help topics; Settings > Text size (Normal, 115%, 130%) and Colour palette (Night, Daylight, High contrast); a NO CARRIER sign-off screen while the app quits, without changing quit timing. Tracks [#226](https://github.com/njsnowman/nightlink/issues/226).
- Remove a channel from the radio: Terminal chat shows × beside each removable channel and accepts /part (alias /leave); Cards lists the radio's channels with Remove in the Add channel dialog. A confirmation names the channel and slot. Nightlink clears the slot with an empty name and zero key, reads it back to verify, and keeps the channel listed if verification fails. Public (slot 0) cannot be removed. Saved messages stay in history. Physical-radio check pending. Tracks [#224](https://github.com/njsnowman/nightlink/issues/224).
- Terminal chat (MRC): received messages show the hop count and SNR on the nick line as one button to the message path, instead of a separate dim line. The hop badge is colour-coded by distance (direct green, 1-2 cyan, 3-4 yellow, 5+ magenta) and SNR by quality (>= 5 dB green, 0-5 yellow, < 0 red); the text always states the value. Messages get more vertical space, an 88-character line limit and a thin left rule (received blue, own grey, mention yellow). Own messages keep the delivery line. Tracks [#213](https://github.com/njsnowman/nightlink/issues/213).
- Startup sound: modem dial-up only (`startup-modem.wav`, 2.4 s): dial tone, touch-tone dialling, ringback, answer tone and handshake, then a fade-out. The rising tone and laser shot are removed. Settings and the startup screen now say "Modem dial-up". Tracks [#223](https://github.com/njsnowman/nightlink/issues/223).
- Restore each Operation's last map center and zoom from a separate local preference. Shared map styles and overlays remain independent. Tracks [#221](https://github.com/njsnowman/nightlink/issues/221).

- Add Focus Mode to hide the Cards sidebar or Terminal menu bar. Toggle it from the header or with Ctrl+B. The preference is stored locally. Tracks [#216](https://github.com/njsnowman/nightlink/issues/216).

## 0.8.28 — 2026-11-19

- Prepare the 0.8.28 stable Windows builds and validate the update and upgrade from 0.8.26. Tracks [#214](https://github.com/njsnowman/nightlink/issues/214) and the [stable release record](releases/0.8.28.md).

- Record the post-merge Windows package and offline MeshCore validation for the 0.8.28-rc.51 candidate. Tracks [#212](https://github.com/njsnowman/nightlink/issues/212) and the [candidate record](releases/0.8.28-rc.51-post-merge.md).

- Keep the chat transcript readable in short, narrow Cards Echo split views by putting conversation controls and Echo shortcuts in a collapsible section.

- Terminal chat displays matched reactions beneath the original message. Unmatched reactions retain expandable details. Tracks [#205](https://github.com/njsnowman/nightlink/issues/205) and the [candidate record](releases/0.8.28-rc.49.md).

- Remove the project, RF, and full engineering study report exports, the comparison field-visit sheet, and the simple site note. Full-study results are available in the workspace. Tracks [#209](https://github.com/njsnowman/nightlink/issues/209) and the [candidate record](releases/0.8.28-rc.51.md).

- Open CoreScope on demand in Terminal chat and reduce hidden transcript and reaction processing. Tracks [#207](https://github.com/njsnowman/nightlink/issues/207) and [candidate validation](releases/0.8.28-rc.50.md).

- Open contact cards from terminal chat nicknames and save chat senders to the offline Contact Book in either interface. Preserve available contact details and permit name-only entries for unlinked senders. Tracks [#203](https://github.com/njsnowman/nightlink/issues/203) and [candidate validation](releases/0.8.28-rc.48.md).

- Add local Compare sites with side-by-side common-grid coverage/backhaul cards, bounded tested mast heights, explicit coverage goal, lowest tested qualifying shortlist, unknown/stale/cancel guards and printable field-visit sheets with sampled path geometry. Source designs and physical evidence stay unchanged. Tracks [#201](https://github.com/njsnowman/nightlink/issues/201); [candidate record](releases/0.8.28-rc.47.md).


- Add Operations Map & layers with Streets, USGS aerial/topo/imagery-contour/relief and explicit offline pack choices, source-layer visibility and heatmap opacity. Preserve viewport, source data and calculation elevations; retain attribution and show U.S./zoom/imagery limitations. Tracks [#197](https://github.com/njsnowman/nightlink/issues/197); [candidate record](releases/0.8.28-rc.45.md).

- Explain location results with separate modeled link, coverage-gain and next-action sections. Distinguish unknowns, terrain/Fresnel constraints and budget shortfalls; display complete common-grid gain as percentage points. Reveal results after a run, keep assumptions expandable, link height/pin actions and require reruns after input changes. Tracks [#195](https://github.com/njsnowman/nightlink/issues/195); [candidate record](releases/0.8.28-rc.44.md).

- Align the Cards Operations main page with rounded shared panels, consistent primary actions, a separate backup/import row, balanced totals and saved-project rows with aligned name/status/date/count/Open positions. Preserve Terminal, actions and saved data. Tracks [#193](https://github.com/njsnowman/nightlink/issues/193); [candidate record](releases/0.8.28-rc.43.md).

- Align the Terminal Operations library with a three-step introduction, consistent main actions, separate backup/import utilities, compact totals and saved-project rows with aligned status/date/count/Open fields. Preserve search, filters, data and Cards behavior. Tracks [#191](https://github.com/njsnowman/nightlink/issues/191); [candidate record](releases/0.8.28-rc.42.md).

- Operations now starts with an occasional volunteer site idea: select a reference, plot a proposal, explicitly preview terrain and local coverage, then optionally keep an independent plan or export a site note. Detailed guided/engineering/installation records remain optional; source histories and acceptance validation are retained. Library, menu and 45-topic offline help use this workflow. Miles for maps and feet for heights. Tracks [#189](https://github.com/njsnowman/nightlink/issues/189); [candidate record](releases/0.8.28-rc.41.md).

- Explain saved LOS/coverage results, add view-only coverage filters, compare two source sites and summarize assumptions/unresolved review items. Add searchable Operations help, contextual task links and a reproducible 44-topic offline handbook covering the bundled app guide and Operations. Preserve unknown evidence, source gates and drafts. Tracks [#187](https://github.com/njsnowman/nightlink/issues/187); [candidate record](releases/0.8.28-rc.40.md).

- Refine guided Operations with plain task headings, inline project/site/radio inputs, linked completion counts, a fixed task navigation bar, map-linked site selection and a compact saved-project summary. Retain local drafts across site switches/restarts and reject stale/conflicting saves. Tracks [#185](https://github.com/njsnowman/nightlink/issues/185); [candidate record](releases/0.8.28-rc.39.md).

- Make guided planning the Operations project home. Lock later steps until saved prerequisite inputs and current models are complete, show required checklists and resume at the first unfinished step. Relock stale dependent calculations without deleting history; move optional tools under a disclosure. Tracks [#183](https://github.com/njsnowman/nightlink/issues/183); [candidate record](releases/0.8.28-rc.38.md).

- Add Project Command Center as the project home with Plan / Deploy / Verify / Handover, scoped next actions, source / approved / installed site comparisons, change impact and explicit selective source recalculation. Preserve the map across site/tab changes, frozen histories and format-8 backups. Maps use miles; AGL/heights remain feet. Tracks [#181](https://github.com/njsnowman/nightlink/issues/181); [candidate record](releases/0.8.28-rc.37.md).

- Add Deployment workspace: freeze current engineering scenarios, assign site work/gear/tasks, define and record field acceptance tests, derive a punch list and retain as-built revisions/handover records. Planner database/backup format 8 preserves deployments independently of later source-plan changes. Maps use miles; AGL/heights remain feet. Tracks [#179](https://github.com/njsnowman/nightlink/issues/179); [candidate record](releases/0.8.28-rc.36.md).

- Add Verify & refine with an ordered field-test queue, measured-versus-modeled point map, explicit mast what-if explanations, per-site deployment reviews and immutable project checkpoint/change reports. Include verification sections in full-study reports. Use miles for map scales/radii/horizontal distances and feet for heights/elevations. Planner database/backup format 7 retains reviews and checkpoints. Tracks [#177](https://github.com/njsnowman/nightlink/issues/177); [candidate record](releases/0.8.28-rc.35.md).

- Add Network Engineering Studio: bounded multi-repeater mast/equipment/cost comparison, explicit gateway connectivity, site/link/shared-power failures, sourced 3D LOS/Fresnel geometry, RF sensitivity, immutable deployment scenarios and installation packets. Optional Run full study collects inputs once and prepares all analyses plus a combined offline report. Planner database/backup version 6 retains engineering records. Tracks [#175](https://github.com/njsnowman/nightlink/issues/175); [candidate record](releases/0.8.28-rc.34.md).

- Add guided offline Field Survey with explicit device/map/manual location, direct-test observations, immutable model comparisons, follow-up priorities and feet-based exports. Preserve observations in planner database/backup version 5. Tracks [#173](https://github.com/njsnowman/nightlink/issues/173); [candidate record](releases/0.8.28-rc.33.md).

- Use feet for planner and RF input/output, terrain plots/CSV, map scales, hop distances and offline reports while retaining canonical model/backup units. Preserve unchanged saved assumptions when forms are reopened. Tracks [#171](https://github.com/njsnowman/nightlink/issues/171); [candidate record](releases/0.8.28-rc.32.md).

- Add ordered right-panel project guidance, selective terrain/model reuse, baseline/candidate comparisons, transmitter-outage simulations, nearby terrain screening and current matched field-test calibration previews. Tracks [#167](https://github.com/njsnowman/nightlink/issues/167); [candidate record](releases/0.8.28-rc.31.md).

- Restore live chat scrolling when incoming messages arrive before rendering. Sending from history resumes the latest messages in Terminal, Cards and detached direct messages; deliberate history scrolling retains its position. Tracks [#168](https://github.com/njsnowman/nightlink/issues/168); [candidate record](releases/0.8.28-rc.30.md).

- Replace the primary Operations workflow with a seven-stage RF project planner: study area, site roles, common radio assumptions, batch terrain/LOS, combined sampled coverage, gap-cluster candidates with incremental coverage/backhaul assessment, and deployment exports. Preserve legacy planning tools and migrate planner database/backups to version 4. Tracks [#165](https://github.com/njsnowman/nightlink/issues/165); [candidate record](releases/0.8.28-rc.29.md).

- Clarify Operations with purpose-grouped navigation, actionable setup checks, optional planning sections and contextual RF guidance from locations through terrain. Replace phase wording with status and omit empty progress ratios. Tracks [#163](https://github.com/njsnowman/nightlink/issues/163); [candidate record](releases/0.8.28-rc.28.md).

- Mount the startup frame before application markup can paint, then initialize sound and radio observers after settings are ready. Prevent chat flashing ahead of the intro in both interfaces. Tracks [#161](https://github.com/njsnowman/nightlink/issues/161); [candidate record](releases/0.8.28-rc.27.md).

- Restore the approved ANSI logo and modem-to-laser startup sequence in Cards as well as Terminal. Expose screen/sound settings in both interfaces and retain the audio-ended dismissal gate. Tracks [#159](https://github.com/njsnowman/nightlink/issues/159); [candidate record](releases/0.8.28-rc.26.md).

- Add explicit cached terrain retrieval, shared-assumption repeater comparison, sampled Bullington coverage, antenna-height optimization, immutable field-model comparisons and site deployment packets. Preserve Operations during background synchronization. Upgrade planner storage/backups to version 3. Tracks [#157](https://github.com/njsnowman/nightlink/issues/157); [candidate record](releases/0.8.28-rc.25.md).


- Add map-centered RF Planning in Operations: site RF assumptions/photos, bidirectional free-space budgets, sourced terrain CSV, sampled ray/Fresnel profiles, height scenarios, illustrative budget-radius overlays, manual field observations and printable RF reports. Upgrade planner storage/backups to preserve RF data. Tracks [#155](https://github.com/njsnowman/nightlink/issues/155); [candidate record](releases/0.8.28-rc.24.md).

- Add Mesh Operations Planner: operation library/templates, team assignments and manual check-ins, channel/location snapshots, site maps, tasks/equipment, journal, planning checks/timeline and printable briefing. Include independent transactional storage, revision conflicts and validated JSON backup/merge import. Tracks [#153](https://github.com/njsnowman/nightlink/issues/153); [candidate record](releases/0.8.28-rc.23.md).

- Add an independent offline Contact Book with selected radio-contact copies, personal fields/photos, linked mesh keys, stored-location maps and bounded channel/adverts observation history. Include separate book export/import. Tracks [#151](https://github.com/njsnowman/nightlink/issues/151); [candidate record](releases/0.8.28-rc.22.md).

- Show reconnect countdown/attempt, synchronization stage, conditional Retry and last observed live RF receive time in the existing header. Preserve chat focus, draft, reading position and map. Tracks [#150](https://github.com/njsnowman/nightlink/issues/150); [candidate record](releases/0.8.28-rc.22.md).
- Protect terminal drafts per radio/conversation across restart and send completion; add compact Ctrl+F search within the current chat, including older history and ANSI-visible text. Preserve map, draft and focus during search. Tracks [#148](https://github.com/njsnowman/nightlink/issues/148); [candidate record](releases/0.8.28-rc.21.md).
- Add terminal chat catch-up first (unread boundary, reading anchor and Jump to latest count), then local reply navigation, contextual message actions, consecutive sender grouping and conditional mention navigation. Preserve Clear Message colors and the connected map. Tracks [#146](https://github.com/njsnowman/nightlink/issues/146); [candidate record](releases/0.8.28-rc.20.md).
- Apply the owner-selected Clear Message treatment: cyan incoming usernames, white message bodies and yellow own name; align detached DM colors. Includes terminal reply and mapped hop-distance enhancements. Tracks [#143](https://github.com/njsnowman/nightlink/issues/143) and [#142](https://github.com/njsnowman/nightlink/issues/142); [candidate record](releases/0.8.28-rc.19.md).
- Enable click/keyboard reply on terminal chat message bodies using shared reply actions; preserve drafts and reply context across live renders, retain separate hop-map clicks. Tracks [#143](https://github.com/njsnowman/nightlink/issues/143); [validation](docs/terminal-click-reply.md).
- Add consecutive known-hop distances, a compact mapped-distance summary, mi/km units and hop popup details while retaining the approved path map. Missing locations are never bridged. Tracks [#142](https://github.com/njsnowman/nightlink/issues/142); [validation](docs/message-path-distances.md).
- Match the Windows installer to the blue ANSI terminal interface with the approved block wordmark, VGA16 artwork, Consolas text and numbered setup stages. Retain per-user installation and saved data. Tracks [#140](https://github.com/njsnowman/nightlink/issues/140); [candidate record](releases/0.8.28-rc.18.md).
- Play the approved original modem-to-laser WAV at startup by default and retain the loading screen until audio playback ends; keys and clicks cannot cut it short. Respect explicit sound-off and quiet hours, use a static screen under reduced motion, and handle autoplay denial, paused/failed/stalled playback. Tracks [#136](https://github.com/njsnowman/nightlink/issues/136); [candidate record](releases/0.8.28-rc.17.md).
- Preserve the active page when startup or manual radio synchronization completes; keep terminal Chat draft and input focus without rebuilding the page. Add a skippable BBS dial-up introduction with simulated typed modem commands, ANSI handshake graphics, separate actual radio status and opt-in modem tones respecting quiet hours. Tracks [#134](https://github.com/njsnowman/nightlink/issues/134).
- Terminal chat: open the compact CoreScope map at regional zoom 7 so the local view includes Cincinnati. Other map views retain their zoom. Tracks [#131](https://github.com/njsnowman/nightlink/issues/131); [candidate record](releases/0.8.28-rc.15.md).
- Terminal chat: replace the node sidebar with a compact, collapsible OKI Mesh CoreScope live map in an ANSI-style frame, without CoreScope menus or packet lists. Retain map attribution and provider visibility/offline behavior. Tracks [#131](https://github.com/njsnowman/nightlink/issues/131); [validation and limitations](docs/chat-corescope.md).
- Terminal chat: align message bodies below sender headers, keep technical details at base size, and add a persisted Small/Medium/Large chat-text selector shared with detached DMs. Tracks [#131](https://github.com/njsnowman/nightlink/issues/131). Simulated validation only.
- Terminal interface: the detached DM window shows MRC-style lines (`HH:MM <nick> text`, `>>>` on outgoing, hop count and delivery state as follow-ups); Help is a text-mode viewer with PgUp/PgDn between topics; an optional Retro sound pack (Settings > Sound pack, off by default) replaces the sent, direct-message and mention sounds with short synthesized square-wave patterns and adds a chirp when the radio synchronizes; empty Nodes and Direct Messages pages show decorative ANSI art; arrow keys move through the main menu and table rows and `/` opens search (or the MRC command line on Messages); MRC adds Tab completion of nicks and channels, `/whois <name>` and highlighted lines that mention you. Hidden header controls stay hidden (fixes rc.10). Candidate record: [0.8.28-rc.11](releases/0.8.28-rc.11.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131).
- Terminal interface: the header row shows status and controls as `[bracketed]` text fields without icons; a short start-up screen (boot log, logo, about two seconds) plays once per session before the main menu. It states that no radio is connected yet, any key or click skips it without triggering a hotkey, and it is skipped under reduced motion, under automation, or when Settings > Start-up screen is off. Candidate record: [0.8.28-rc.10](releases/0.8.28-rc.10.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131).
- Terminal interface: Settings categories form a DOS menu with `[A] [C] [N] [S] [D] [H]` hotkeys (active only when no field has focus); the Radio page status card is a plain double-framed panel and its tools are compact `»` rows; an empty MRC window shows a decorative antenna. Candidate record: [0.8.28-rc.9](releases/0.8.28-rc.9.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131).
- Terminal interface, Message path: the dialog opens near full screen and the street map takes the remaining height (about 920 x 470 at 1320 x 860, previously about 720 x 150); the summary is one line, the character map is collapsed under `[+] text map`, map tiles are night-tinted, and known route segments replay every 6 s while the dialog is open unless reduced motion is set. Owner report: the map was too small. Candidate record: [0.8.28-rc.8](releases/0.8.28-rc.8.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131).
- Terminal interface: Nodes, Search, Direct Messages and Activity pages use text-mode listings (cyan header row, dotted rules, blue row highlight, log-line prefix) and bracketed yellow section headings; the startup lock shows the NIGHTLINK logo on windows at least 800 x 700 px; the noise band under the main-menu logo is removed. Candidate record: [0.8.28-rc.7](releases/0.8.28-rc.7.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131).
- Terminal interface: the main menu draws the owner-supplied NIGHTLINK logo, converted to 240 x 39 VGA pixels (`terminal-logo-art.js`, generated by `art/ansi/make-logo-art.py`). The logo is also exported as CP437 ANSI at 240 and 80 columns. The chrome logo from rc.5 remains as a fallback. Candidate record: [0.8.28-rc.6](releases/0.8.28-rc.6.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131).
- Terminal interface: replace the 5x7 main-menu logo with a chrome NIGHTLINK logo (12-pixel letters, italic lean, chrome horizon ramp, dithered shadow) and export it as CP437 ANSI in `art/ansi/nightlink-chrome.ans` with a PNG preview. Candidate record: [0.8.28-rc.5](releases/0.8.28-rc.5.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131).
- Terminal interface BBS detail: per-nick colors, `***` join banners, day-change lines and framed pane headers in MRC; Turbo Vision-style dialog windows (title bar, [■] close, drop shadow, dithered backdrop) and buttons; ANSI maps with a box-drawing frame, north marker, distance scale and line-drawn segments. Automated audit still passes (contrast, names, focus). Candidate record: [0.8.28-rc.4](releases/0.8.28-rc.4.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131).
- Terminal interface: the card Overview no longer appears briefly when the main window starts. The main content area stays hidden until the BBS main menu renders, with fallbacks on window load and after 4 s. Reported by the owner on the installed 0.8.28-rc.2. Candidate record: [0.8.28-rc.3](releases/0.8.28-rc.3.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131).
- Terminal interface accessibility: hotkey letters on the grey bars are black, bold and underlined (VGA red on grey measured 3.34:1); the header breadcrumb separator meets 4.5:1; fields always show a focus ring, including date fields; focus rings no longer fade in; the embedded CoreScope and MeshMapper maps show the focus ring when they hold focus. Add `terminal-audit.browser.test.cjs` (contrast, accessible names and focus across 19 terminal screens, the detached DM and the startup lock). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131); automated checks in headless Chromium, not a screen-reader session.
- Terminal interface: add text-mode windows for Radio, Settings, Help, Nodes, Network map, Activity, Direct Messages and Search (window title bar and key line), an ANSI node map on the Network map page (located contacts and your radio; no links drawn), and title bars for the detached DM window and startup lock, and for every dialog, including Device Center and Propagation Monitor (sticky title bar and key line). Add an ANSI path view to the Message path dialog that names resolved hops, shows unresolved hops by hash and plots located points on a character map; it uses only stored path evidence. Cards mode is unchanged. Candidate record: [0.8.28-rc.1](releases/0.8.28-rc.1.md). Tracks [#131](https://github.com/njsnowman/nightlink/issues/131); simulated browser tests only.
- Save RF Propagation Monitor state before the app quits through the tray Quit path (bounded wait of 2 s) and immediately on radio disconnect, so baseline hours and alert history are not lost when Nightlink restarts. In the 0.8.27-rc.4 hardware record, a relaunch showed 0 baseline hours. Verified with simulated storage and reload tests; the native Windows quit path needs a physical check. Tracks [#120](https://github.com/njsnowman/nightlink/pull/120).
- Add BBS/ANSI graphics: a night-blue ANSI logo shown in the connection dialog, Help > About and the sidebar wordmark, with source art in `art/ansi/` (CP437 `.ans`, ASCII, mIRC and PNG, reproducible with `make-art.py` and `render-ansi.cjs`); a composer text art picker in the main window and detached DM that disables items exceeding the remaining 133-byte budget; an optional Terminal color scheme (colors and monospace fonts only); and styled rendering of ANSI SGR and mIRC formatting codes in chat and DM messages, with markup kept as text. Inbox previews, reply quotes, notifications and search snippets still show raw codes. The main composer now states the 133-byte limit. CI attaches each same-repository pull-request candidate to a draft pre-release. Tracks [#130](https://github.com/njsnowman/nightlink/issues/130); simulated tests only.
- Vertically align the conversation header channel name with its radio synchronization status, and use the shared ready green for Overview metric values while keeping their labels and descriptions unchanged. Tracks [#127](https://github.com/njsnowman/nightlink/issues/127).
- Center the successful-radio synchronization message in the connection console; style the #echo !test, !spam, !echo and !yolo shortcuts with the shared Nightlink secondary-button treatment; and show Radio status Frequency, TX power and Firmware values in the same green as the ready connection state. Preserve shortcut send guards and behavior. Tracks [#126](https://github.com/njsnowman/nightlink/issues/126).
- Refine the RF Propagation monitor with coverage progress, aligned live readouts, grouped evidence and trend sections, and compact route/flag indicators. Group Internet reachability, radio synchronization, RF-monitor and inbox status in the main header; Internet reports online only after a successful connectivity probe. Center the sync timestamp over its Ready / Bluetooth-or-USB state and make the inbox control icon-only with an accessible label. Tracks [#125](https://github.com/njsnowman/nightlink/issues/125); physical RF acceptance remains tracked separately in [#120](https://github.com/njsnowman/nightlink/pull/120).

- Save RF Propagation Monitor history immediately on radio disconnect and wait (up to 2 s) for the write to finish before the application quits, so daily quit and reopen keeps the learned baseline and event history.

- Keep the RF monitor indicator visible as Monitor off when monitoring is disabled, unless its indicator preference is off; preserve collapsed Conversations across immediate rerenders. Fixes found during [rc.3 validation](https://github.com/njsnowman/nightlink/pull/120).

- Show radio-reported counters in Radio Health: packets sent and received since radio start, raw TX/RX airtime and uptime values, and when they were read; firmware without radio statistics shows Unavailable. No additional radio commands. Synthetic tests only.

- Show the expected SHA-256 for an available update when the GitHub asset digest and the release SHA256SUMS.txt agree, with copy buttons and the PowerShell Get-FileHash command; warn and withhold the download link when they disagree, and warn when either is missing. Nightlink still opens downloads in the browser and does not hash the downloaded file.

- Add a passive RF Propagation Monitor: a header indicator, a Radio > Observe & diagnose panel with evidence, trend, observations and event history, and settings under Settings > Notifications. It compares received packets with a per-radio local baseline and reports "Possible RF opening" or "Strong RF anomaly" with hysteresis and cooldown. It never transmits, enables RX logging or uses the network, and does not claim an atmospheric cause. Thresholds are untested hypotheses; synthetic tests only.

## 0.8.26 — 2026-10-31

- Update in-app Help for 0.8.26 features (Device Center, contact removal, Signal Rail and Outbox, delivery details, #echo commands and layouts, Overview divider, map visibility, reading position, support report) and regenerate all nine Help screenshots with demonstration data. The previous message-path image showed real place names. Remove a stale version from the unsigned-download note and correct the single-removal progress text.

- Device Center: after a local companion change, update the Live, Radio page and Radio Tools views through a separate identity-updated event that does not reset sessions, using the device's readback even when verification fails. Require a value for a cleared numeric field even when the inspected value is 0. Inspect core settings only unless optional settings are explicitly requested. Export the verified device key for Direct USB instead of a placeholder, and warn when staging a file exported from a different or unidentified device. Keep integer fields and the retryable core-read allowlist in one place each. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Verify each radio-contact removal with an exact-key lookup (CMD_GET_CONTACT_BY_KEY expecting not found) instead of a full contact-list readback whose frame count must match exactly. Advertisements that add other contacts during verification no longer fail removal, and bulk removal no longer reads the entire roster per deletion. Lookup failures now report the underlying error. Synthetic tests only; physical revalidation remains required. Tracks [#104](https://github.com/njsnowman/nightlink/issues/104).

- During core-read recovery, consume one late reply per earlier transmission before releasing serialization, instead of a fixed quiet window that could pass a late reply to the next command. Quarantine the target when recovery is stopped or a session guard fails while a command is outstanding. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Refuse to record package provenance when packaged sources differ from HEAD. On pull-request CI, also record the pull-request head and base commits, because HEAD is a synthetic merge commit.

- Keep an open Message delivery dialog synchronized with attempts, ACK/failure state and cancellation availability; clear stale actions when the radio changes or the dialog is replaced. Tracks [#115](https://github.com/njsnowman/nightlink/issues/115).

- Add independent CoreScope and MeshMapper visibility controls under Settings > Data & updates. Hidden providers unload and stay hidden across restarts; local Radio maps remain available, including #echo fallback. Tracks [#114](https://github.com/njsnowman/nightlink/issues/114).

- Redesign the main Radio landing page with the approved shared card design, live identity summary, nine grouped tool actions and expandable data/device details; preserve original tools and offline guards. Tracks [#113](https://github.com/njsnowman/nightlink/issues/113).

- Extend the approved design through nested submenus, terminal/discovery/inbox surfaces and expandable panels. Add matching decorative line icons to submenu headers and action lists while preserving labels, handlers and confirmations. [#112](https://github.com/njsnowman/nightlink/issues/112).

- Apply the approved Radio Tools visual standard across workspace pages, menus, dialogs, Settings, detached DMs and the startup lock through a shared final design layer. Persist the design rules in repository guidance and verify their inclusion in all documents. [#112](https://github.com/njsnowman/nightlink/issues/112).

- Redesign Radio Tools with grouped action cards, consistent SVG icons, current radio context, a separate contact-maintenance action and responsive layouts. Refresh contact-exchange and advert controls while preserving all nine tool destinations and their guards. [#111](https://github.com/njsnowman/nightlink/issues/111).

- Speed up remote settings inspection by skipping unnecessary timestamp waits after the companion clock advances, and display settings progressively while keeping incomplete inspections unavailable for writes. Direct core reads recover from missed replies using the reported route timing instead of a fixed 30-second minimum. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Retry only allowlisted core configuration reads up to three times after a missed reply; drain queued replies and wait for duplicate replies to settle before advancing. Configuration writes and optional commands never retry automatically. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Load core repeater radio settings independently of optional firmware-specific queries. Read optional settings individually, preserve staged edits and retain the core snapshot on an optional read failure. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Add a session-only remote administration diagnostic panel with request phases, route mode, reply budgets and inbound message metadata; exclude credentials and payloads. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Use paced companion-RTC timestamps for remote CLI commands, honor bounded companion reply estimates after acceptance, and report inspection progress and the failing setting. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Center Device Center headings, form controls and action groups, with equal action columns, consistent control heights and responsive alignment. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Refine Device Center with explicit primary/secondary button surfaces, connection and setting groups, visible focus/disabled states and responsive spacing. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Add Device Center for companion configuration, authenticated repeater / room administration and direct text-CLI USB setup, with staged differences, session guards, readback verification and settings export/import. Preserve companion repeating during RF changes and hide sensitive terminal output. [#109](https://github.com/njsnowman/nightlink/issues/109).

- Reconcile UI spacing/Echo controls and DM draft fixes with all current chat/contact features; require complete feature assets and rendered UI coverage before packaging. [#107](https://github.com/njsnowman/nightlink/issues/107).

- Add #echo-only !test, !spam, !echo and !yolo send buttons with connection/busy checks and composer-draft preservation. [#105](https://github.com/njsnowman/nightlink/issues/105).

- Add a previewed and confirmed bulk radio-contact removal action that preserves Nightlink favorites, uses sequential verified deletions, and reports partial progress when stopped or interrupted. [#104](https://github.com/njsnowman/nightlink/issues/104).

- Ignore late DM focus and close notifications after their native window or WebContents is destroyed, preventing a main-process shutdown exception. [#103](https://github.com/njsnowman/nightlink/issues/103).

- Add Contact card > More > Remove from radio with confirmation, full-key targeting and verified contact-list readback. Retain saved messages and personal contact details. [#102](https://github.com/njsnowman/nightlink/issues/102).

- Add active/unconfirmed Outbox review, intentional reading-position memory in main and detached chats, a resizable Overview split and a local support report with allowlisted operational metadata. [#101](https://github.com/njsnowman/nightlink/issues/101).

- Keep RX activity independent of outgoing TX/ACK state so fast #echo replies remain visible during active sends and repeated screen refreshes. Burst replies extend the receive indication. [#100](https://github.com/njsnowman/nightlink/issues/100).

- Distinguish transport connection, queue catch-up and completed synchronization in the existing radio control; show the last successful full-sync time for this session. Add an activity inbox for unread DMs, mentions and sends needing review, with source-message navigation and protection against marking chats read behind a dialog. [#99](https://github.com/njsnowman/nightlink/issues/99).

- Add Signal Rail activity indicators to channel chats and DM windows, with distinct receive, sending, awaiting ACK, recipient confirmation, radio acceptance and error states. Respect reduced motion and suppress saved-history activity flashes. [#97](https://github.com/njsnowman/nightlink/issues/97).

## 0.8.24 � 2026-10-27

- Animate awaiting-ACK badges with reduced-motion support; add a once-per-message completion sound with mute/quiet-hours controls. Restore native DM presentation for hidden windows and retain explicit open/focus intent during startup. [#96](https://github.com/njsnowman/nightlink/issues/96).

- Reconcile exact-key contact removal notifications and rejected DM recipients with the current radio list. Preserve history/cards and drafts; distinguish an unaccepted send from a missing ACK, and show missing-contact availability separately from Bluetooth connection. [#95](https://github.com/njsnowman/nightlink/issues/95).

- Recognize received MeshCore One emoji reactions in channels and DMs. Match retained originals by exact message text/timestamp and conversation; display deduplicated reaction chips or an explicit unmatched notice instead of a raw hash line. Preserve stored wire text and ordinary messages. [#94](https://github.com/njsnowman/nightlink/issues/94).

## 0.8.23 — 2026-10-27

- Refresh documentation for the public 0.8.22 release, current radio tools, update behavior and validation limits. Expand bundled Help source; published 0.8.22 binaries remain unchanged. Package as 0.8.23 under [#93](https://github.com/njsnowman/nightlink/issues/93). [#92](https://github.com/njsnowman/nightlink/issues/92).

## 0.8.22 — 2026-10-27

- Distinguish absent, unrelated and invalid trace response frames after a companion-accepted timeout. Retain counters only, without packet contents or automatic retries. This does not establish a physical trace fix. [#89](https://github.com/njsnowman/nightlink/issues/89).

- Add Copy public ID to Radio status and shared-contact export. Copy the full public key with a selectable fallback when clipboard access is unavailable. [#91](https://github.com/njsnowman/nightlink/issues/91).

- Add a bundled two-tone mention chime and Notifications test control. Animate consecutive located message hops with replay and reduced-motion support; unknown location gaps remain unconnected. [#90](https://github.com/njsnowman/nightlink/issues/90).

- Emphasize exact radio-name mentions with a contrasting border and Mentioned you badge in channels, Overview and detached DMs; match case-insensitive bracketed and simple mention forms without prefix/substring matches. Notification and read rules remain unchanged. [#90](https://github.com/njsnowman/nightlink/issues/90).

- Consolidate Radio connection/sync status, session-specific completion time, distinct new-message/queue-frame counts and guarded Refresh/Reconnect/Diagnostics controls. Keep storage errors and recovery notices explicit. [#91](https://github.com/njsnowman/nightlink/issues/91).

- Distinguish outgoing messages with an accent edge, tinted body and You badge across channel chats, Overview and detached DMs. Redesign message paths with larger numbered hop cards and explicit evidence/location gaps. [#90](https://github.com/njsnowman/nightlink/issues/90).
- Make repeater-name selection and visual forwarding routes primary; place raw hashes under Advanced. Show companion queue acceptance separately from returned trace and use a bounded firmware-based reply deadline. [#89](https://github.com/njsnowman/nightlink/issues/89).

- Omit the originating companion from generated trace forwarding routes; companions with repetition disabled must receive the completed trace rather than forward it. [#89](https://github.com/njsnowman/nightlink/issues/89).

- Add a consolidated Radio workbench with manual trace, offline geometric planning, RX observations, noise-floor reads, discovery and CLI. Physical Heltec USB checks confirmed synchronization, noise/battery reads, discovery, RX observations and one returned direct repeater trace. Earlier trace timeouts remain unexplained; multihop performance is unverified. [#89](https://github.com/njsnowman/nightlink/issues/89).

- Use the asynchronous Windows protected-storage provider for startup-lock reads and atomic writes. Add real Windows process-restart coverage for enrollment, recovery replay protection, disabling and readable legacy ciphertext. Unreadable existing settings remain locked and unchanged; this does not recover a lost encryption key. [#87](https://github.com/njsnowman/nightlink/issues/87)

- Add About purpose statement explaining MeshCore-based off-grid core messaging without an internet connection, cloud account or online service; distinguish optional internet features. [#86](https://github.com/njsnowman/nightlink/issues/86)

- Add bundled Help & About with 19 searchable task guides, eight application screenshots using fictional demonstration data, installed version, support links and bundled library notices. Keep guide scrolling within its content pane and provide a Tools shortcut. [#85](https://github.com/njsnowman/nightlink/issues/85)

- Support installed candidate versions when comparing with approved stable releases; retain stable-only feed selection and restricted download URLs. Hide stale update banners after failed checks. [#84](https://github.com/njsnowman/nightlink/issues/84)

- Simplify Messages navigation with Channels and Direct Messages as primary destinations, secondary Search/Browse/Add channel actions under More, and channels-first sidebar entry. Preserve explicit direct-conversation actions. [#83](https://github.com/njsnowman/nightlink/issues/83)

- Add manual direct-range node discovery under Contacts and Radio Tools, with type filters, tagged responses, signal readings, bounded scan/cooldown and explicit contact addition. Add local saved-contact filtering by name, nickname, key and type. Discovery identities are not automatically trusted or saved; no background scans. [#82](https://github.com/njsnowman/nightlink/issues/82)

- Simplify radio loading to a compact status card and one motion-aware ring; remove visible terminal, counters and phase tracker. Preserve transport choice, cancel/retry, error details and automatic Overview entry. [#81](https://github.com/njsnowman/nightlink/issues/81)

- Replace legacy cyan installer branding with Switchboard black/amber artwork, custom welcome/options/completion pages and matching native-page colors. Preserve per-user setup, optional shortcut and retained app data. Installer visual/lifecycle acceptance remains separate from compilation. [#80](https://github.com/njsnowman/nightlink/issues/80)

- Separate message interactions: body selects a reply with local context and channel sender mention, hop badge opens route details/map, and sender opens contact/DM actions. Preserve drafts and nested link/mention actions; detached-DM route requests are checked against that window’s message snapshot. Reply context is local, not protocol threading. [#79](https://github.com/njsnowman/nightlink/issues/79)

- Restore explicit MeshMapper recentering when Windows returns unchanged coordinates; coalesce repeated clicks and ignore late location completion after navigation. [#78](https://github.com/njsnowman/nightlink/issues/78)

- Bound mounted conversation rows to 120 with archive paging and search navigation; retain unchanged detached-DM content and suppress duplicate snapshots. Reuse unchanged map frames, pause hidden health probes, retain unchanged signal/chart controls, and add session phase timings in Radio Health. Timings distinguish page loading from live feed readiness. [#78](https://github.com/njsnowman/nightlink/issues/78)

- Keep a loaded CoreScope page open during health-only failures, warn without claiming a live feed, and allow up to 120 seconds for initial page loading. Offline and frame-error fallback remain available. [#77](https://github.com/njsnowman/nightlink/issues/77)

- Retry the selected remote map automatically after transient fallback; require consecutive failed health checks and allow a bounded longer initial embed load. [#77](https://github.com/njsnowman/nightlink/issues/77)

- Group existing Settings controls by task and align contact cards, map selectors and messaging controls with Switchboard. Preserve providers and radio behavior. [#76](https://github.com/njsnowman/nightlink/issues/76)

- Implement the Switchboard interface with amber defaults, compact channel navigation, flat message rows, and a passive signal summary. Preserve saved accents and radio behavior. Tracking: [#75](https://github.com/njsnowman/nightlink/issues/75).

Release scope and validation gates: [#74](https://github.com/njsnowman/nightlink/issues/74), [release readiness](RELEASE_READINESS.md). Stable 0.8.22 was published under the owner-approved exception recorded in release readiness. Installer lifecycle/multiple-DPI checks and production lock re-enrollment remain unverified; neither is represented as passed.

- Consolidate navigation under Overview, Messages, Network, Contacts and Radio; group secondary tools and unify top-right actions. Start maximized on Overview while preserving session compact controls. [#55](https://github.com/njsnowman/nightlink/issues/55), [#57](https://github.com/njsnowman/nightlink/issues/57), [#64](https://github.com/njsnowman/nightlink/issues/64)
- Apply Signal Bridge icons and installer artwork; default workspace and detached DMs to Dark black, retain Blue-black console and four independent accents. [#63](https://github.com/njsnowman/nightlink/issues/63), [#73](https://github.com/njsnowman/nightlink/issues/73)
- Open Overview directly with CoreScope loading, independent of Network selection. CoreScope/Radio map default to radio-centered zoom9. MeshMapper uses Windows PC location at zoom12 with green/red coverage layers, saved region and labeled fallback. Preserve automatic local-map fallback and the echo-only split. [#58](https://github.com/njsnowman/nightlink/issues/58), [#62](https://github.com/njsnowman/nightlink/issues/62), [#68](https://github.com/njsnowman/nightlink/issues/68), [#71](https://github.com/njsnowman/nightlink/issues/71), [#72](https://github.com/njsnowman/nightlink/issues/72)
- Add bounded image/Giphy and webpage previews in channel/Overview/DM messages, with preview opt-out and native URL/fetch limits. [#60](https://github.com/njsnowman/nightlink/issues/60), [#66](https://github.com/njsnowman/nightlink/issues/66)
- Add opt-in startup password/authenticator lock, recovery codes and post-login vault transition. This does not encrypt existing message history. [#65](https://github.com/njsnowman/nightlink/issues/65), [#69](https://github.com/njsnowman/nightlink/issues/69), [#70](https://github.com/njsnowman/nightlink/issues/70)
- Add bounded opt-in startup connection to the last synchronized device, session-only radio CLI and restored Add channel actions. [#56](https://github.com/njsnowman/nightlink/issues/56), [#61](https://github.com/njsnowman/nightlink/issues/61)
- Include identity comparisons, passive RF trends, private map points and queue-notification catch-up changes; physical nonempty M1 backlog recovery was verified in the recorded M1 test; queues remain finite and can be consumed by another client. [#54](https://github.com/njsnowman/nightlink/issues/54), [#49](https://github.com/njsnowman/nightlink/issues/49)
- Complete packaged web-asset serving in development preview, include validated MeshMapper region/webpage-preview choices in backup exports, and add isolated payload-upgrade checks for history, cards, drafts, preferences and security state. [#74](https://github.com/njsnowman/nightlink/issues/74)


## 0.8.22-rc.1 — local candidate

- Add full public-key comparison records and identity QR display/import, with familiar-name/different-key warnings and explicit channel-name authentication limits.
- Add passive RF Trends with time buckets, SNR medians/ranges, observation counts and data-gap/last-link limitations.
- Add private local map points with editable coordinates/notes, safe rendering and backup merge support.
- Refine the angular Signal Console surfaces, focus states and compact dialogs across all accent palettes. Tracked in [#54](https://github.com/njsnowman/nightlink/issues/54).
- Integrate the queue-notification catch-up fix and prevent stopped/replaced queue fetches from reporting stale completion. Physical nonempty M1 backlog confirmation remains pending under [#49](https://github.com/njsnowman/nightlink/issues/49).

## 0.8.21-rc.8 — local candidate

- Center CoreScope on valid radio-reported coordinates at zoom 11, use a labeled regional fallback at zoom 9, and provide Recenter in Overview, Network and #echo. Reposition on radio identity/location changes without resetting on ordinary messages. Tracked in [#51](https://github.com/njsnowman/nightlink/issues/51).

## 0.8.21-rc.7 — local candidate

- Open an adjustable chat/CoreScope split only for the selected #echo channel, with Chat/Map/Split controls, regional observer map, and local street-map fallback offline. Observer activity remains separate from delivery status. Tracked in [#51](https://github.com/njsnowman/nightlink/issues/51).

## 0.8.21-rc.6 — local candidate

- Use ice blue as the default display accent, with persistent amber, emerald and violet options in Settings. Apply the selection to native DMs and use angular panel corner accents while preserving semantic status colors. Tracked in [#51](https://github.com/njsnowman/nightlink/issues/51).

## 0.8.21-rc.5 — local candidate

- Release native DM window ownership while a workspace dialog is open so contact cards, secondary menus and delivery details can appear in front. Restore normal ownership on dismissal. Tracked in [#53](https://github.com/njsnowman/nightlink/issues/53).

## 0.8.21-rc.4 — local candidate

- Open only the compact DM window from contact actions, preserving the main page and reusing the existing window for that person.
- Re-resolve channel sender identity when opening a contact card or starting a DM. Saved companion, prior link and unique name/nickname matches open the addressed DM directly. Replace the companion chooser with inline one-time full-key setup for unresolved senders.
- Present contact portrait, displayed/advertised name, node type, local received-message evidence, last advert, stored route and read-only notes; keep editing and full identity secondary. Track in [#53](https://github.com/njsnowman/nightlink/issues/53).
- Serve the new theme/message helper in browser preview and update integration checks for boxed hop/portrait placement.


## 0.8.21-rc.3 — local candidate

- Match Signal Console message anatomy across Overview, Messages and direct messages: circular contact image, name/time/hop label header and message bubble below. Keep contact-card and channel route actions; preserve delivery controls and use unknown/outgoing labels when no received hop count exists. Tracked in [#51](https://github.com/njsnowman/nightlink/issues/51).


## 0.8.21-rc.2 — local candidate

- Apply the approved cyan glass theme, original SVG navigation icons, readable message bubbles, compact icon rail and a connection-state signal indicator. Match native direct-message surfaces. Retain dedicated Radio tools, regional CoreScope start and no outer workspace scrolling. Tracked in [#51](https://github.com/njsnowman/nightlink/issues/51).
- Presentation changes only; no reconnect fix or physical-radio validation claim.


## 0.8.21-rc.1 — local candidate

- Move device status and maintenance controls to a main Radio page. Remove radio and contacts panels from Overview; prioritize messages beside a compact map, with expandable map preview at smaller widths.
- Start CoreScope over the Batesville–Cincinnati–Indianapolis region on Overview and Network. Tracked in [#51](https://github.com/njsnowman/nightlink/issues/51).
- This layout candidate does not include the pending reconnect patch in #50.


## 0.8.19 — 2026-10-17

- Add a compact Diagnostics workspace with per-radio recorded event replay, raw RX packet field inspection, passive placement comparisons and reception summaries. Evidence and map packs use separate IndexedDB storage.
- Import attributed raster MBTiles or JSON packs, show coverage and open the downloaded area. Fall back from CoreScope to local maps when offline or initial frame loading fails; coverage depends on the imported pack.
- Add optional local whisper.cpp dictation with transcript review and local-system-voice DM reading. Runtime and model are configured separately.
- Track implementation and validation in [#43](https://github.com/njsnowman/nightlink/issues/43). Validation is recorded in releases/0.8.19.md.

## 0.8.18 — 2026-10-17

- Open Overview and main Messages at the newest message and follow incoming messages without requiring Jump to latest. [#47](https://github.com/njsnowman/nightlink/issues/47)

## 0.8.17 — 2026-10-17

- Keep one top-right connection action with connected status, fit discovery controls above progress without scrolling, and enter Overview automatically after successful synchronization. [#45](https://github.com/njsnowman/nightlink/issues/45)

## 0.8.16 — 2026-10-16

- Keep the desktop radio session running when closing to the tray; add unread DM/mention counts, native conversation notifications, local quiet hours and explicit disconnect-on-quit. Tracked in [#40](https://github.com/njsnowman/nightlink/issues/40).

## 0.8.15 — 2026-10-16

- Add black technical artwork and cyan and ice blue accents to the Windows installer while preserving installation-folder and shortcut options. [#39](https://github.com/njsnowman/nightlink/issues/39)

- Add USB serial companion connections alongside Bluetooth, explicit connection selection, bounded serial parsing and disconnect/reconnect handling. Tracked in [#37](https://github.com/njsnowman/nightlink/issues/37).

- Add the OKI Mesh CoreScope online view as the default Overview and Network map, with a radio-map switch, remote-content isolation and offline guidance. Tracked in [#35](https://github.com/njsnowman/nightlink/issues/35).

- Finish advert actions with an explicit result and Done button; clear the busy cursor on success and error. Physical M1 testing confirmed command acceptance for local and flood adverts.

- Add manual local/flood adverts and signed contact sharing/import by link and QR image. Imports require radio contact readback; exports omit local contact-card data. Tracked in [#33](https://github.com/njsnowman/nightlink/issues/33).

## 0.8.14 — 2026-10-16

- Consolidate sidebar navigation, bound channel/recent-chat shortcuts, add searchable conversation browsing and fit the application frame within the window with contained panel scrolling. Tracked in [#30](https://github.com/njsnowman/nightlink/issues/30).

## 0.8.13 — 2026-10-16

- Add weekly local backup reminders with snooze and distinguish confirmed desktop saves from browser export starts. Tracked in [#27](https://github.com/njsnowman/nightlink/issues/27).

## 0.8.12 — 2026-10-16

- Preserve per-radio conversation drafts and DM reading anchors, add DM navigation to newest messages, and keep active mention selection during background renders. Tracked in [#24](https://github.com/njsnowman/nightlink/issues/24).

## 0.8.11 — 2026-10-16

- Add Radio Health with session connection uptime, successful reconnections, synchronization activity and separate local-history and radio-queue counts. Tracked in [#21](https://github.com/njsnowman/nightlink/issues/21).

## 0.8.10 — 2026-10-16

- Clarify message delivery states and add guarded retry confirmation in main and DM windows. Radio acceptance of a channel broadcast does not imply recipient acknowledgement. Tracked in [#18](https://github.com/njsnowman/nightlink/issues/18).

## 0.8.9 — 2026-10-16

- Add per-user Windows installer and optional update checks with signed-in GitHub fallback for private releases. Retain the portable build and existing user-data location. Tracked in [#15](https://github.com/njsnowman/nightlink/issues/15).

## 0.8.8 — 2026-10-16

- Add local backup export and restore preview, message deduplication, contact/preference preservation, and interrupted-restore recovery. Tracked in [#12](https://github.com/njsnowman/nightlink/issues/12).

Contact storage upgrades to IndexedDB version 2. Older Nightlink versions requesting version 1 may not open upgraded contact cards.

## 0.8.7 — 2026-10-15

- Add local message search with contact, channel, date and mention filters, and navigation to matching messages. Tracked in [#8](https://github.com/njsnowman/nightlink/issues/8).

## 0.8.6 — 2026-10-15

- Add persistent unread counts, reading positions and new-message dividers for channels and direct messages. Add per-channel mute controls, independent DM and mention sounds, and conversation notification actions. Tracked in [#5](https://github.com/njsnowman/nightlink/issues/5).

## 0.8.5 — 2026-10-15

### Changed
- Add a terminal-style radio connection window with event-driven discovery, verification, synchronization, ready/error states, cancellation, queue counts, and reduced-motion support. [#3](https://github.com/njsnowman/nightlink/issues/3)
- Increase default message text to 16 px, raise secondary text sizes and contrast, and add persistent Standard/Large/Extra large text settings shared by DM windows. [#2](https://github.com/njsnowman/nightlink/issues/2)

### Fixed
- Retain the BLE command lock until both the GATT write and companion response complete. Prevent notifications arriving before write completion from starting overlapping writes during handshake or channel synchronization. [#1](https://github.com/njsnowman/nightlink/issues/1)
- Retry transient GATT disconnects during initial service discovery with fresh service and characteristic handles; stop after three attempts and honor cancellation. [#1](https://github.com/njsnowman/nightlink/issues/1)
- Pause automatic reconnect after an initial synchronization command failure, with the failed command shown for manual retry. [#1](https://github.com/njsnowman/nightlink/issues/1)
- Prevent errors from an obsolete synchronization attempt from overwriting a newer connection state.

### Validation
- User reported more than four hours of continuous Bluetooth connection and successful retained-message recovery after reconnect on the tested radio. [#1](https://github.com/njsnowman/nightlink/issues/1)
- DM retry/flood behavior remains simulation-tested; no new physical two-radio verification is claimed.

### Maintenance
- Require an issue, changelog, validation record, matching source commit, and artifact checksum before Nightlink release publication.
- Consolidate repository documentation around supported behavior and explicit limitations.

## 0.8.4 — 2026-10-15 (local build)
- Serialize background polling and retain reconnect backoff until the connection is stable.
- Retrieve queued messages before contact and telemetry refresh, with no 1,000-frame catch-up cutoff.
- Disable desktop background timer throttling and record command failures in diagnostics.
- Known issue: connection cycling during initial synchronization; see issue #1.

## 0.8.0 — 2026-10-14 (GitHub preview)
- Add bounded DM retries, flood fallback, cancellation, and delivery details.
- Add compact contact popups, local favorites, and Overview message scrolling improvements.

## 0.7.1 — 2026-10-14 (GitHub preview)
- Initial published Windows preview with Bluetooth messaging, contact cards, maps, and local history.

- Add the local, read-only Nightlink Live Codex bridge for sanitized RF-monitor status and cursor-paged events. Tracks [#128](https://github.com/njsnowman/nightlink/issues/128).
