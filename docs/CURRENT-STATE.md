## 2026-11-30 — Post-workout template review and calibration, 0.66.106 (212)

- A changed full-program workout now shows a Template Review on the completion/PR screen. It lists movements that were added, removed, replaced, or reordered and offers two explicit choices: Today only or Update [day]. Accepting creates a new program revision while preserving the active week, program identity, history, and prior revisions.
- The first GZCLP exposure may use ascending calibration sets. Instead of treating different loads as an incomplete attempt and falling back to the first set, LFMS chooses the conservative lower-median load among sets that met the tier's base reps, then prescribes one fixed working load. Cory's first A1 therefore resolves to 120 lb front squat, 110 lb incline press, and 90 lb pulldown.

## 2026-11-30 — Preloaded GZCLP physique plan, 0.66.105 (211)

- Program Library now includes GZCLP · Strength + Visible Muscle automatically on existing and new installations. Its four scheduled days, calibrated opening loads, full T1/T2/T3 progression instructions, and two optional bike/accessory routines require no file import. The current active plan and all workout history remain unchanged until the user taps Activate.

## 2026-11-29 — Private training plans, 0.66.104 (210)

- Settings → Program library imports a training plan with starting loads and optional accessory/bike sessions. Switching to it is a separate action. Program workouts use their recorded equipment, rep range and prior sets to prescribe the next session. The bike timer cues work and recovery phases and saves actual minutes.

## 2026-11-24 — Vacation Full Body B, 0.66.103 (209)

- The Grand vacation program now uses a complete 45–60 minute Tuesday session built around upper chest, upper back/lats, side and rear delts, arms, and lower-body maintenance. It includes two easy face-pull opening sets followed by 23 main sets.
- The same workout is available on demand as The Grand · Full Body B under Train → Extra Routines. Existing installations receive the updated seeded vacation program without changing its start date or prior workout history.
- Standalone routines now retain an explicitly prescribed equipment method and display name, so the incline press opens as a machine movement rather than reverting to the barbell default.

## 2026-11-14 — Fuel meal assignment, 0.66.102 (208)

- Fuel’s Log page and saved-food serving picker let you assign an entry to Breakfast, Lunch, Dinner or Snacks. Logging from a meal section preselects that section for manual entries and imports.
- Open a logged meal’s three-dot menu and use Move to to change its meal category. The Fuel dashboard and history use that same assignment.

## 2026-11-14 — Hanging knee raises, 0.66.101 (207)

- Today offers hanging knee raises as an eight-rep task on two separate days each week. Reps add to the selected day through the Daily log.

## 2026-11-14 — 45-second hangs, 0.66.100 (206)

- Today tracks one continuous 45-second dead hang on two days each week. Dead bugs are retired from the Daily log. Prior entries still round-trip in backups.

## 2026-11-14 — Pull-ups, dead hangs, and dead bugs, 0.66.99 (205)

- Today → Daily log adds 5 pull-ups daily, a 60-second continuous hang twice a week, and 5 dead bugs per side twice a week as an optional core habit.

## 2026-11-14 — Daily push-ups, 0.66.98 (204)

- Today → Daily log tracks 30 push-ups per day. Tap +15 reps, or open the row to log 30 at once or enter another set size. Sets add to the same day's total. The habit is complete at 30 reps.

## 2026-11-14 — Foot Mobility instructions, 0.66.97 (203)

- Foot Mobility shows the full Form Focus instructions for each stretch. Photo sources and the plantar fascia image license are listed under Settings → Credits.

## 2026-11-13 — The Grand · Isolation Week, 0.66.92 (198)

- The Program Library includes a one-week machine plan with Sunday, Tuesday, and Thursday sessions. Set it active when ready. Two extra machine workouts are available on demand in Train.
- Ten machine exercises have offline reference images in the Exercise Library and workout logger. Availability-dependent stations appear in their full workouts and are excluded from required plan work.

## 2026-11-13 — Correct logged sets, 0.66.90 (196)

- Edit an individual set from the workout recap or Progress → Log. Corrections update saved measurements, workout volume, and the exercise’s derived records. The workout date, set identity, and plan attribution are retained.
- The set check asks for confirmation when a comparable weight PR rises by at least 20% and 10 lb. Volume PRs in the recap show their total explicitly.

## 2026-11-13 — Workout preview, 0.66.89 (195)

- The preview opens at the top and centers between equal side margins in unfolded Duo. The exercise list scrolls below the header while Start stays visible. Back returns to the previous position on Train.

## 2026-11-12 — Visible LFMS actions, 0.66.88 (194)

- Daily log quick actions, workout logging, cardio, and shared secondary buttons use a distinct blue fill and edge. Today Save and planner Save use solid electric blue.

## 2026-11-11 — Shared LFMS controls and surfaces, 0.66.87 (193)

- Shared controls and fallback panels use electric blue, navy, and ice blue in both appearances. Today and Fuel use the shared primary and secondary buttons for the open-food-log reminder. Custom exercise saves use the shared primary style across Train, workouts, and Program Builder.

## 2026-11-10 — Installed app update delivery, 0.66.86 (192)

- Version 192 ships the Duo workout changes from 191 with a fresh offline asset cache. The update revalidates navigation and reads from the active release's cache, so an older cache cannot supply the workout UI.

## 2026-11-10 — Duo workout controls and spacing, 0.66.85 (191)

- Exit, Pause/Resume, Minimize, Calculator, and Finish share the sidebar glass capsule and circular highlight. Holding reveals labels underneath the icons and blocks text selection and the native callout.
- The unfolded Duo header sits in flow with the movement progress and workout panels. Set logging and the inline rest timer keep their existing behavior.

## 2026-11-09 — Beach Cut plan score, 0.66.84 (190)

- Beach Cut grades adherence to the prescribed sets and rep minimums plus completion of this week’s training days. Strength and working-set trends remain visible for context. Comparisons use weeks graded with the same rules, and the starting week counts scheduled days from activation.
- Set matching checks the exercise or documented substitution alongside the slot index. Older logs can still find the right exercise when slots were reordered. The adherence detail shows which planned sets remain unmatched and how many logged sets fall outside the matched totals.

## 2026-11-07 — Restore saved pre-sweeper launch, 0.66.83 (189)

Restore startup animation files exactly from backup/lfms-before-glass-sweep-20261106 (ff6d3c2): IGNITION mountain, original text swoops, red brand lock and real Today header handoff. Keep all later Fuel, Progress, workout and data changes. Restore its launch acceptance checks and capture timing. Retired sweeper assets remain removed.

## 2026-11-07 — Quiet launch, 0.66.82 (188)

Remove the rejected sweeper, animated WebP and glass impact. Official logo fades in and the overlay fades out over the real app after a 900 ms minimum; reduced motion skips the hold and fade. Keep post-launch recap, boot failsafe and all stored data behavior.

## 2026-11-07 — Emoji sweep launch, 0.66.81 (187)

- Ship the reviewed friendly emoji man with face, clothes and rounded proportions as a transparent rendered sweep asset. Keep the genuine mountain impact, cracks, and shared-element Today header landing.
- Each launch creates a fresh local blob URL so a cached animation cannot remain on its blank final frame. Precache the asset and player for offline use; bound asset loading and retain reduced-motion, brand fallback, eight-second boot failsafe and post-splash recap.
- Presentation only. No storage, bootstrap, workout, nutrition, program or health-data changes.

## 2026-11-07 — Optional Fuel 7-day average, 0.66.80 (186)

- A compact Fuel shortcut opens the same neon dashboard with average daily calories, meal allocation and macros against current targets. The default window is the seven calendar days ending yesterday; arrows browse earlier windows.
- Closed calorie days are the default denominator. A separate All recorded days view flags partial logs. Missing days/nutrients are excluded, sample counts and all seven daily records remain visible, and tapping a record returns to its existing daily dashboard. Viewing averages never changes goals or logs.

## 2026-11-06 — Visible three-stroke glass sweep, 0.66.78 (184)

- Fix the production glass-sweep regression where the animated SVG group reported visible geometry but did not paint on the splash. The rounded white figure now lives in its own foreground SVG layer above the glass pile.
- Give the broom an explicit reach, lift and reset between three pushes while the shard pile advances with each floor contact. Keep the approved figure, official LFMS artwork, shared-element Today handoff, reduced-motion path and all local data unchanged.

## 2026-11-06 — Approved glass-sweep launch, 0.66.77 (183)

- The LFMS mountain lands, cracks the glass, and sends shards into a floor pile. The rounded white figure clears it in three broom pushes before the logo lands on the actual Today header.
- Reduced motion skips the sequence. The startup failsafe, offline shell and post-splash recap remain in place. Rollback branch: `backup/lfms-before-glass-sweep-20261106`.

## 2026-11-06 — AI-authored interactive ChatGPT report prompt and clean clipboard, 0.66.75 (181)

- Keep **Open HTML report** untouched: it is the existing deterministic, read-only on-device viewer and must not be advertised as AI analysis. The separate secondary Progress action is now **Copy prompt + data** and copies a detailed one-paste request for ChatGPT to independently analyze the complete LFMS snapshot and generate a new **interactive HTML dashboard artifact**, with clickable tabs and actual evidence-based AI insights. If HTML generation isn't available in ChatGPT, the prompt requests a rich native interactive report or concise fallback and an honest limitation.
- The prompt now specifies LFMS dark/navy/blue/red design, responsive 7/14/30/90 comparisons, actual dated weight charts, lift drill-downs, confidence-evidenced personalized recommendations, conservative calorie decision, supplement coverage, recovery caveats, and a measurable 14-day plan. The model should verify metrics rather than blindly restate deterministic LFMS statuses. The paste is a **point-in-time export** made when tapped, not a live ChatGPT API connection or background sync.
- Do not append blank lines, blank paragraphs, Markdown fences, or whitespace to the clipboard. The full minified JSON of all saved daily history, training sets, habits and training-score evidence remains the final line ending exactly in "}". The copy action defensively trims the end. Node and browser acceptance enforce complete JSON round-trip, no consecutive newlines, no trailing whitespace and fewer than 25 physical lines. No changes to local records, workout plans, targets or the built-in HTML report.

## 2026-11-06 — Live local HTML Progress Intelligence viewer, 0.66.74 (180)

- Progress / Overview now offers **Open HTML report** as its primary action, plus compact **Copy AI analysis** and the existing weekly recap. The new five-tab navy/blue LFMS HTML report displays current locally derived weight, nutrition, habit, training, lifting and evidence metrics with sample counts, confidence caveats and a two-week plan; it supports printing and **Save HTML** from an in-app full-screen viewer.
- The HTML is **generated entirely on the device** at tap time from the existing read-only Progress Intelligence payload. No user-specific health data is committed to the GitHub Pages repository, no remote requests are made, and the HTML viewer does not edit history, goals or programs. Saved HTML may contain private records and should be handled accordingly.
- AI clipboard export still carries the complete compact JSON and Markdown prompt for the separate ChatGPT conversational analysis. The local HTML brief is a deterministic in-app report, not AI-generated prose. The new generator is offline precached and versioned in the service worker; tests cover sanitized names, complete tabs, local no-fetch semantics and viewer opening/closing.

## 2026-11-06 — Restore graded training score to compact AI report, 0.66.73 (179)

- Extended the comprehensive Progress clipboard JSON with the last graded training week, numeric score and grade, component percentages and weights, exact plan-adherence and consistency formulas, skipped/away weeks, current-week counts and concise score explanations. This restores evidence lost when LFMS replaced the original five-line copy with full-history intelligence.
- Kept the same one-button blue/navy UI and no-blank-lines compact text output. Updated the old browser score harness to verify structured JSON rather than searching for retired prose, and added focused clipboard coverage. No writes to app data or changes to training goals. The version bump refreshes the installed PWA service worker.

## 2026-11-06 — Dense clipboard and analysis output, 0.66.72 (178)

- The Progress copy action no longer includes wide-spaced headings, empty paragraphs or an overly repetitive multi-page instruction prelude. The prompt uses tight single-line sections with no blank lines and directs ChatGPT to use compact plain Markdown (not cards/charts/callouts or excessive vertical whitespace) when producing the report.
- All original nutrition days, 7/14/30/90 comparisons, habits, lift summaries and raw recorded training sets remain inside a minified JSON payload; no source data is dropped. Unit/browser acceptance checks validate compactness and full JSON round-trip. No storage migrations or writes.

## 2026-11-06 — Compact Progress analysis action, 0.66.71 (177)

- Removed the off-brand orange AI Progress Intelligence header, verbose explanation, extra download button and privacy paragraph from Progress Overview. Replaced with one in-theme `Copy progress analysis` action; `Last week's recap` remains a compact, separate text link. Short clipboard status only. The underlying full-history 7/14/30/90-day analytics and AI prompt remain unchanged.
- Uses existing Progress navy/blue color tokens instead of Train orange, no hard-coded color. No data writes, migrations, or changes to goal/training logic. Backup branch `backup/progress-report-before-compact-20261106`.

## 2026-11-06 — Full-data Progress Intelligence analysis report, 0.66.70 (176)

- The Progress / Overview old five-line clipboard summary becomes a ChatGPT-ready evidence-based report containing ALL locally stored daily observations (food calories/protein/macros and individual meals, weight and body measurements, creatine/other supplements and other daily habits, step/sleep/water/cardio/recovery readings) plus ALL completed training sessions with exercise, sets, reps, effective loads, routine and duration. Never exports user photo data, arbitrary profile data, or writes user history.
- Deterministic cross-window 7, 14, 30, 90-day current and previous comparisons distinguish observed calories from closed-day calories, sample counts vs calendar days, protein goal and actual, weight observations and defensible lb/week trend, activity and recovery samples. Missing logs are never zero. Supplement checkoff denominators only include dates after 2026-11-04 when the new checkboxes existed, and checkmarks cannot prove biological ingestion.
- Like-for-like lift x method time series compare the last three comparable session best estimates against the previous three (when enough exposures), with insufficient-evidence, not-recent, flat-candidate, improving and declining categories. Effective load, e1RM and method limitations explained.
- New AI prompt explicitly requests ranked evidence and confidence, a conservative keep/adjust/insufficient calorie decision, lift-specific plateau recommendations, supplement consistency, and an actionable 14-day plan. The app itself changes no targets. Both Copy and local Download (.txt) options for large payloads; privacy copy asks user to review before sharing. Existing Weekly Recap remains.
- Rollback branch: `backup/progress-before-intelligence-20261106`. GitHub Pages and offline cache updated. No data schema changes.

## 2026-11-06 — Historical days stay in modern Fuel dashboard, 0.66.69 (175)

- Replaced the main Food 2 weekly calendar's old `tempered:open-nutrition` legacy-overlay behavior with inline selected-date navigation. Choosing a past weekday keeps the exact same neon Fuel dashboard, existing food shortcuts, macros and meal journal while fetching that day's canonical `dayLogs` and actual per-day goals.
- A compact date toolbar displays the actively selected date, supports week-back/week-forward, native direct date selection and explicit Return to Today. Highlight follows the selected day, not today's date. Never selects future dates. The logging form, Food Library serving picker, water additions, Close Day and meal photo/meal history actions all target the selected day; date selection alone writes nothing. Historical weight display looks backward as of the selected date.
- Existing embedded meal runtime receives the date and labels previous-day meals correctly; its obsolete "earlier day" legacy-overlay link is removed only inside Food 2. Backfilled serving timestamps carry the chosen calendar date with a local time. Today / Train / Progress and legacy Fuel fallback remain unchanged.
- No migrations, no data reset, no reclassifying historical entries. Browser and Node regression coverage checks same dashboard, historical meals, custom/saved food and water entry, Close Day, week traversal, date picking and Today restoration. Rollback: `backup/fuel-before-date-aware-dashboard-20261106`. GitHub Pages only.

## 2026-11-04 — LFMS IGNITION launch, 0.66.65 (171)

- Replaces the prior underwhelming double-red-beam splash with a more cinematic opening. The real mountain art zooms down from an oversized cinematic frame while top/bottom letterbox bars retract. The actual brand wordmark halves retain their original, long opposite-edge swoops; a single sharp crimson diagonal lands on their impact instead of two overlapping flashes.
- The breakthrough is a REAL **shared-element handoff**: after the wordmark and tagline settle (~3.35s minimum), a temporary clone of the existing mountain flies from the splash into the precise position of the **real Today header mountain** while the already-rendered Today dashboard is exposed. No fake dashboard, torn canvas, weight, screenshot overlay, or invented graphics; fallback is a short crossfade when a real header isn't available.
- Keep the gradient fully isolated inside the splash; do not change Duo solid charcoal app root or right status gutter. Preserve reduced-motion immediate reveal, eight-second boot failsafe, weekly recap after launch, and cached offline support. New animation module is service-worker precached. No workout, food, supplement, profile, or local IndexedDB data changes.
- Phone and Duo browser harnesses now verify actual clone travel and landing on the ready app header, original wordmark motion, viewport coverage, and safe fallback. Rollback: `backup/lfms-before-ignition-20261104`. GitHub Pages only.

## 2026-11-04 — LFMS red brand-lock splash + Creatine / Other supplements habits, 0.66.64 (170)

- Strengthened Kinetic LFMS beyond a long idle logo hold: the genuine mark and full-viewport opposite-side word swoops remain, but a contained broad red speed-beam now passes *behind* the brand, the lettering makes a precise lock-in movement, and a thin red underbar resolves and stays for the hero moment. Gradient shifts slightly, without restoring a physical weight, tear, or weird white wire. The finished dashboard is already rendered; splash duration roughly 4.2s including the exit. Supports reduced motion and full-width Duo.
- **Two separate Daily Log habits:** `Creatine` and `Other supplements` (one-tap marked items, independent calendar-day fields `creatineTaken` and `otherSupplementsTaken` and individual icons). They appear daily by default even on existing profiles whose legacy daily ID list predates them, but explicit OFF or weekly settings are respected. Checkmarks count as daily-habit completion only; no dose or clinical effect is inferred, and no XP is silently generated.
- No stored dayLogs overwritten; no migration, clearing, or change to logged workouts, nutrition or profile settings. Node + browser tests cover independent storage, re-render and previous day. Rollback: `backup/lfms-before-supplement-habits-20261104`. GitHub Pages only.

## 2026-11-04 — Longer Kinetic LFMS word swoops, 0.66.63 (169)

- Responding to direct feedback that 0.66.62's kinetic launch was too brief and lacked drama, restored the **original long opposite-edge word swoops** (LESS FAT enters from far left, MORE STRONG from far right with skew, blur, overshoot and settle). Mountain entrance is more deliberate, then one red streak completes the lockup; all original official LFMS SVG artwork is retained.
- Intro now holds for at least 3.56s before a 0.32–0.34s fade to the fully loaded real Today dashboard, allowing a clear full-logo hero moment. The splash-only charcoal-to-navy gradient, full Duo viewport coverage, reduced-motion bypass, 8s failsafe, and post-splash weekly recap remain intact.
- Pure presentation change; no stored workout, nutrition, rest history or settings altered. GitHub Pages only. Rollback branch: `backup/lfms-before-long-swoops-20261104`.

## 2026-11-04 — Kinetic LFMS gradient splash, 0.66.62 (168)

- Shipped the approved Kinetic LFMS direction: actual brand mountain snaps into place, actual split wordmark lines enter from opposite directions, one vivid red streak passes behind the artwork, and TRAIN · FUEL · RECOVER resolves. Real Today dashboard is already loaded when a short fade begins (minimum 1.82s, exit 240ms).
- Splash stage has its own charcoal-to-navy gradient; Duo root and right hardware gutter remain stable solid charcoal. No barbell, fake paper tear, animated plates, secondary logo, white zipper or repeated UI layer. Obsolete barbell markup and the unused tear module removed.
- Presentation-only change; workouts, food, local IndexedDB, program and recovery data untouched. Reduced-motion bypass and weekly recap sequencing preserved. Backup: `backup/lfms-before-kinetic-gradient-20261104`. GitHub Pages only. Solid-red, no-aura resting figure retained.

## 2026-11-04 — Replace rejected V8 splash with calm fallback; solid-red sleeping icon, 0.66.61 (167)

- After user and family feedback rejected the V8 screen tear, disable the entire visible barbell, plates, fold and tear choreography. Replace the launch with a short 560ms fade-and-rise of the **original LFMS mountain and wordmark**, hold until real app bootstrap and at least 1.6s, then crossfade to the existing app in 260ms. Do not introduce a new concept into production without motion review. The older experimental source remains dormant for reference only.
- Correct the Today weekly calendar resting figure: pure saturated red `rgb(255,57,78)` matching Food's red accent; **no halo, radial gradient, drop shadow, text glow or background tile**. Rest classification and all canonical logs untouched.
- Reduced-motion static fallback, eight-second launch fail-safe, and deferred weekly recap preserved. GitHub Pages only, local IndexedDB data unchanged.

## 2026-11-04 — LFMS V8 cinematic splash + red rest figure, 0.66.60 (166)

- Replaced the six separate splash plate drops with one rigid loaded Olympic barbell landing (1.06–1.76s) and a single V8 pull that reveals the already-rendered real Today dashboard (starts after bootstrap and at least 2.05s, duration 1.01s). The narrow skin fold shares the barbell's animation progress. No false black screen, white zipper, second logo, or oversized flying panel; preserve original split lettering and center grip. Reduced motion remains static.
- Today weekly workout calendar's sleeping/rest figure glows Fuel Close Day red, using scoped icon CSS only; no rest/day classification changes, no habit/workout history edits, and no altered interaction.
- GitHub Pages-only release; new reveal runtime precached in the offline PWA, existing data model untouched. Rollback branch: `backup/lfms-before-v8-red-rest-20261104`.

## 2026-11-01 — Food one-tap serving + clean glass rail, 0.66.13 (119)

- Removed the permanent Food Library Log Cart; library takes available full width. + immediately opens a compact, scroll-locked one-meal serving picker with 0.25/0.5/0.75/1/1.5/2/3/4 presets and numeric custom 0.05–20. Calories and protein preview update before explicit save, which uses the existing canonical daily.addNutrition; no writes on cancel. Previously partially logged meals normalize back to per-serving values before repeating.
- Quick Log's recent food choices and Meal History's repeat action use the same serving picker, not a side cart. Manual nutrition form and user meal photos remain.
- Duo rail now has a single subdued dark capsule and borderless 44px icon buttons, with one selected liquid lens. Eliminated remaining rail backdrop/filter stripe; app body fills full canvas with safe internal right padding, avoiding an isolated painted rail column.
- Added four original editable vector glyphs on a common 24px grid; no raster or third-party asset dependency. Original hold/slide label interaction remains in place.
- Backed up previous live main at `backup/lfms-before-serving-glass-icons-2026-11-01`. No changes to user food/workout data schema.

## 2026-11-01 — Glass rail single-navigation correction, 0.66.12 (118)
- Verified deployed 0.66.11 screenshot evidence shows unified Today, Train, Food and Progress gradients and compact floating glass selector.
- Found and corrected double dispatch: iOS pointerup and click were both initiating `show()` for one ordinary touch. Standard taps now use click only; press-and-hold/drag gestures use pointerup and consume the following click.
- Added browser regression with synthetic pointer+click sequences for both tap and hold, asserting exactly one screen-shown event per gesture. No canonical data changes, no altered routes or visual geometry.
- Backup for the broader changes: `backup/lfms-before-unified-canvas-glass-nav-2026-11-01`.

## 2026-11-01 — Screenshot follow-up to 0.66.11
- Visual QA caught a Train-only legacy gray sticky header, now moved to a navy frosted surface matching the continuous canvas. Pointer-capture is reserved for real trusted touch/pointer events; synthetic regression tests exercise preview without throwing an invalid-pointer exception.

## 2026-11-01 — LFMS 0.66.11 (117): unified Duo canvas, floating liquid-style navigation, low-flicker switching

- Compared user recordings with LFMS. Current video showed gray/navy exterior changing between Today, Train, Food and Progress; initial navigation used a shaded full-height rail, and iOS-style reference used a compact centered vertical pill with circular selection and label reveal.
- All four primary tabs now share a stable blue-black full-viewport gradient behind their transparent screen backgrounds. The old gray exterior is removed. The navigation rail becomes transparent; just a centered frosted capsule with four circles floats at right, with selected-icon glow and press/hold/drag label preview. Full native Apple Liquid Glass rendering is unavailable to PWAs; CSS approximates its visual/motion behavior.
- Tab button nodes persist across navigation instead of being torn down twice. Screens are replaced after asynchronous refresh only if the navigation request is still current, preventing stale refreshes overwriting newer tabs. This specifically targets flicker while tapping fast between tabs.
- Splash safe-edge background and full-viewport painted edge are aligned to the same launch background color; branded mark reveal preserved. The iOS status indicator area is OS-owned.
- No storage/schema changes. Safety backup at `backup/lfms-before-unified-canvas-glass-nav-2026-11-01`.

## 2026-11-01 — Video bug sweep: glass, splash edges, overlay scrolling, fractional servings — 0.66.10 (116)
- Reproduced user Duo 76s screen recording. Splash had gray edge, right rail and control pills were visually opaque, legacy nutrition panel appeared in Quick Log, sheet interactions could scroll underlying app, and repeating previous portioned meals could double scale calories.
- Scoped release: full-viewport splash background through safe edges, tangible translucent glass highlights on Duo rail icons and Food floating actions; portaled Food sheets to document.body (outside scroll container), freeze underlying app while a modal is up, preserve internal sheet scroll. Browser fallback remains readable with reduced transparency.
- Cart now offers explicit quarter-serving selections from 0.25–5, shows scaled totals BEFORE save, and keeps canonical ledger via daily.addNutrition. Historical repeat divides already-consumed values by logged portion before staging, preventing double multiplication. Quick Log goes to portion review rather than surprising jump to library. No existing nutrition data rewritten.
- Pre-change backup branch: `backup/before-ui-sweep-2026-11-01`.

## 2026-11-01 — Food Macro Journal + optional user meal photos + glass controls, 0.66.9 (115)
- Implemented first video-inspired Food pass only: Macro Journal below live Fuel totals, with Breakfast/Lunch/Dinner/Snacks groups, user-saved meal rows, photos, per-meal quick-log actions, and a More link to existing date-aware Meal History. All values come from canonical dayLogs.
- Added real local photo attachment/replacement/removal on each already-logged meal. Photos are resized and JPEG compressed to a hard size cap and saved in the same canonical dayLog under `mealPhotos[entry.id]`, so they stay available offline and travel with existing backup exports; no server upload or AI nutrition inference. Existing public-domain thumbnails remain illustration fallback.
- Applied glass-like translucency, blur and reflective edges to Food's navigation pills, floating Quick Log, bottom sheet, and section actions, retaining opaque data cards for legibility. Respects reduced transparency/motion. Food-only Duo navigation rail uses a subtle matching material.
- Today/Train/Progress and app data models unchanged. Pre-release backup branch: `backup/lfms-before-food-glass-journal-2026-11-01`.

## 2026-11-01 — LFMS Today Recover color + rail spacing refinement, 0.66.8 (114)

- User validated the overall Today-only navy canvas and identified two residual mismatches in a real Duo screenshot: the orange Recover score ring and the navigation icons hugging the rail divider.
- Today Readiness now uses the approved blue progress ring with a navy center and track, blue headline and blue low-signal status. Numerical score, Recover classification, explanations, and imported Health values are unchanged.
- In Duo Today only, add 10px left padding to the navigation button stack, moving its center approximately 5px away from the left divider. Preserve existing rail width, page geometry and >=44px tap targets, and leave Train, Food and Progress alone.
- Browser acceptance seeds real Health history to render a Recover state, validates new computed colors, and checks the icon-to-divider distance. Backup: `backup/lfms-before-readiness-rail-polish-2026-11-01`.

## 2026-11-01 — Today-only Duo continuous background trial, 0.66.7 (113)

- User reported the gray outer canvas below/around the redesigned blue-black Today content made it look disconnected.
- Trial only on Today when Duo layout is enabled: one LFMS navy/black gradient sits behind the entire app, both columns and center gutter; Today content background is transparent so it no longer appears like a separate rectangle. The right navigation rail blends with a subtle dark translucent navy treatment and blue active state.
- Other tabs (Train, Food, Progress) retain their existing styling until explicit visual approval. Ordinary phone layout remains unchanged.
- Scoped CSS uses `html[data-layout="duo"]:has(.app__body > .today--fuel-style)` and does not alter routing, storage, service worker behavior or data. New visual regression checks confirm correct Today activation and removal on other tabs.
- Backup branch: `backup/lfms-before-today-canvas-2026-11-01`.

## 2026-11-01 — Single Meal History and visible calorie/protein targets, 0.66.6 (112)

- Removed redundant top-level History shortcut from Food. That shortcut opened the outdated full-screen nutrition UI while Meal History opened a separate new-style journal.
- Meal History is now the canonical Food-styled timeline with previous/next-day controls and a date picker. It shows day totals, logged meals grouped by meal type, empty states, and accurate historical deletion/Undo using the selected date. The advanced nutrient editing path remains reachable from 'Track other nutrients'.
- Added explicit calorie and protein goal labels to the two hero metrics alongside the existing percentages, using the saved target calculations, not fixed figures.
- No changes to nutrition storage or session metrics. Preserve right-side Duo tab rail and existing backup, with a new pre-update branch: `backup/lfms-before-fuel-goals-2026-11-01`.

## 2026-11-01 — Health paste and Food navigation correction, 0.66.5 (111)

- Accept the exact `TEMPERED_HEALTH_V1` snapshot as either nine separate lines or a single whitespace-flattened line, matching iOS Duo clipboard behavior. Bound individual fields before extracting numbers; blank Steps and Sleep stay absent and never overwrite existing logs. Preview and import remain explicit, local-first and date-aware.
- Fix Food 2.0 shortcut routing: Quick Log opens the editable entry sheet, Meal History opens the current-day Food Journal, and History opens the full dated nutrition timeline. The previous Quick Log and Meal History both embedded the same form under different headings.
- History opens on saved meals, with previous-day navigation and original edit/delete/undo functionality. Preserve the Food Journal's canonical deletion/undo and existing photo and library routes.
- Regression tests reproduce the screenshot's one-line snapshot and verify blank preservation, Health preview/enabled submit, and distinct Food history vs logging destinations. No migrations or canonical data restructuring.
- Backup branch: `backup/lfms-before-health-paste-fix-2026-11-01`.

## 2026-11-01 — LFMS splash animation and four-tab finish, 0.66.4 (110)

- Replaced the old static, duplicated splash caption with two independent transparent vectors derived from the user-approved LFMS logo: original mark and cropped wordmark. The wordmark no longer sits under the opaque full-logo image.
- Staggered mark, accent rule, wordmark and tagline entrances; holds the fully loaded composition on screen for a 2.6-second minimum, then fades over 480ms after bootstrap. A stalled bootstrap still releases the overlay by eight seconds. Motion-reduction preferences skip entrances.
- Applied a narrow finishing pass to all four redesigned tabs: 44px primary chip/food action touch targets, visible Food search keyboard focus, horizontally scrollable chip rails, gentle press feedback, and constrained narrow-layout text.
- No changes to IndexedDB, measurements, nutrition, sessions, navigation, timer or backups. Offline precache includes the two new presentation files. Backup: `backup/lfms-before-splash-polish-2026-11-01`.
- Added regression checks for splash composition, animation, geometry, and offline assets; release remains gated on browser, visual, native and GitHub Pages checks.

## 2026-10-30 — Manual workout timer Pause / Resume, 0.64.0 (98)

- Active session header shows a 44px Pause / Resume control beside the elapsed
  time on ordinary phones and Duo (including Half-fold). Pause freezes the
  active workout clock and releases the screen wake lock; Resume picks up from
  that value without counting the interruption.
- timerPaused and timerPauseUsed are optional fields in the existing v1
  localStorage checkpoint. Minimize, cold launch, iOS background/foreground, and
  reopening preserve a manually paused timer. Older checkpoints resume as
  before, and checked sets remain authoritative in IndexedDB.
- A minimized paused workout is labelled Paused; opening it does not
  automatically start its clock. The separate inter-set rest timer continues
  to use its established wall-clock deadline.
- When the explicit pause was used, the finished session's duration is the
  active elapsed timer rather than a potentially inflated set-timestamp span.
  Unpaused workouts keep their existing duration inference. History can still
  be corrected manually; existing saved sessions are unchanged.
- Regression coverage exercises pause, elapsed exclusion, cold relaunch,
  resumed timing, duration on finish, and Half-fold behavior. Physical iOS
  standalone/hinge QA is still needed to confirm placement and wake lock.

## 2026-10-29 — Food macro targets and meal-photo handoff, 0.63.3 (97) (candidate)

- Food macro rings now use one consistent interpretation: protein completes at
  its configured gram goal; fat targets 30% of calorie budget where feasible;
  carbohydrates use the rest after protein and fat; fiber is independent.
  4/4/9 gram-derived targets reconcile to the calorie target. The app does not
  edit food entries or force historical calorie/macro estimates to reconcile.
- Each ring labels its actual gram target. Remove duplicated remaining-calorie
  text, unnecessary quick-action subtitles, and redundant beach image caption.
- Frequent Meals uses four most-logged items instead of reserving a fourth slot.
- Meal photo once again copies the prompt and opens ChatGPT as a native external
  link; Health continues to use its separate safe share/copy pathway. Device
  validation is needed for iOS standalone browser handoff.
- Tests cover gram-target reconciliation, four frequent meals, and the external
  Meal photo affordance. No migrations, backup changes, or entry edits.

## 2026-10-25 — Duo layout and Half-fold, 0.59.0 (87)

- Duo workouts offer a Half-fold button. The upper half shows the selected
  movement's existing exercise reference, cue, targets and real set progress;
  the lower half has movement selection and the canonical set/rest controls.
  Full screen restores all cards. The choice and selected movement survive
  minimize/resume, while a new workout starts in the standard view.
- Half-fold is manual, so no unverified hinge-angle detection is required.
  Keyboard resizing temporarily contracts the split into the visible viewport.
  No domain logic, prescriptions or existing logs are migrated.
- The half-fold acceptance journey passes 86 checks at four Duo sizes/themes
  and an ordinary phone, including preservation, rest timing, keyboard, resume
  and finish. It rejects the prior build, which has no Half-fold control.
- The opt-in rail is narrower, shares the canvas background, and accounts for the
  right safe inset once. The operating system retains its own status area.
- Train's sticky title paints to the top edge and across the content gutters;
  scrolling cards cannot peek above the header.
- Expanded Today places the daily log beside the workout/recovery overview.
  Train, Fuel, and Progress use independent semantic card stacks, removing
  empty grid rows caused by pairing cards of different heights. Ordinary phone
  card order and bottom navigation stay unchanged through transparent groups.
- Session header/rest controls align to the wider form. Folded layouts remain
  single-column; full-screen flows still hide navigation.
- Pages now stages the Duo manifest required by the offline precache.
- Local proof: 741 Node regressions and 45 Duo geometry assertions pass; all
  197 JavaScript files pass syntax checks. Core-tab, ordinary-phone light/dark,
  and expanded-session logging/rest controls were visually inspected.
- Hosted release gates pass: 897 checks across all 47 browser harnesses,
  both Node 22/24 regression jobs, the native iOS build, and the expanded
  light/dark visual matrix. The recap harness passes in official CI.
- Cory authorized publication on 25 Oct.
- Browser acceptance exercises 932×656, 890×626, 466×678, 626×890, simulated
  top/right safe insets, and both ordinary phone widths. Physical iOS status-area,
  keyboard, and fold/unfold behavior still need confirmation on Cory's device.

## 2026-10-21 — iPhone Duo opt-in layout candidate (unreleased)

- Settings > Appearance now has an opt-in "Foldable / Duo layout" checkbox
  (off by default on ordinary installations). It changes immediately and
  persists across launches within that installation. The switch can be
  reversed without changing user logs or installing another app.
- `?layout=duo` remains the optional installation entry for Home Screen
  orientation support; the Settings checkbox cannot retroactively alter
  a portrait-only installation manifest. The user-facing text explains this.
- Planned physical QA viewports: 466×678 cover, 890×626 inner, plus normal
  390×844 and 430×932 captures.

- Branch-only: install from `/?layout=duo` to use a distinct foldable PWA
  manifest and opt-in right-side four-tab navigation. The default install
  and its portrait-only orientation remain unchanged.
- The rail works on both cover and expanded displays; expanded viewports use
  two-column cards for the main Today, Train, and Fuel surfaces. Tab-hidden
  session, program builder, and summary views keep the full canvas.
- Runtime portrait lock does not run on this explicit Duo installation;
  the ordinary phone flow is unchanged. CSS responds to screen resizing.
- Release gate: inspect physical iOS Duo fold/unfold, Safari vs Home Screen,
  orientation and safe-area behavior, live session/dock, all tabs, overlays,
  calendar, and keyboard before merging. This candidate is not yet deployed.

## 2026-10-17 — Weekly launch recap, 0.58.0 (85)

- First safe launch/foreground after the Monday reset opens the completed prior week's recap once. An active or resumable workout defers it; fresh users receive no pre-tracking recap.
- Reuses the exact prior-week Training score, components and explanation from Progress, with away/unscored states. Completed training totals and available daily recovery, steps, nutrition and activities are read-only summaries with sample-day counts.
- Done/Escape dismisses. Progress Overview → Last week's recap reopens it. The profile stores the last displayed week through the existing adapter and backup format.
- Phone check: reopen after updating to see last week's report, dismiss and relaunch to confirm it stays dismissed, then reopen it from Progress. Confirm dates, scrolling, score explanation, keyboard focus and Done at the top. Next Monday's first safe foreground should show the next recap.

## 2026-10-15 — Plate calculator, 0.57.0 (84)

- Calculator icon in Train and its detail headers, plus the fixed active-workout header. The tool is available without starting a session and stays accessible while scrolling.
- Weight → plates and Plates → weight, adjustable bar weight, per-side add/remove/clear, standard fractional plates and a bar diagram. The total stays in the sticky calculator header.
- Scratch calculations never write sets or change entered workout values. Existing inline plate previews and equipment settings remain.
- Domain and browser fail-first coverage includes reverse totals, impossible/fractional targets, direction switching, custom bars, header access, focus return and no workout mutations.
- Phone check: tap the calculator beside Finish, enter 145 with a 45 lb bar, then switch direction and build 45 + 5 per side. Confirm 145 lb, scroll to smaller plates, and return to the unchanged workout. Check keyboard and safe-area behavior on the installed app.

## 2026-10-09 — Custom exercise library, 0.56.0 (83)

- Lever Squat and Belt Squat seed additively, including on existing installs.
- Create custom exercise is available in Train → Exercise library, active workout → Add movement, and Program Builder. Saved movements persist locally and use the existing backup/restore path.
- Name, equipment, muscle group, compound/isolation and tracking mode are configurable. No starting load, bodyweight credit or muscle activation is invented.
- Domain tests fail before implementation; the new browser journey fails on the 0.55.0 baseline and covers creation and reuse across all three entry points.
- Phone check: open Train → Exercise library, search both squats, create a uniquely named exercise, log it from the library, then find it in Add movement and Program Builder after reopening the app.

## 2026-10-01 — Redesign V1 R11 Training score

- Progress Overview starts with a weekly 0–100 Training score, grade, change versus the prior four-week average and up to 12 tracked weeks of ember trend.
- Progression (35%), plan adherence (30%), consistency (25%) and volume trend (10%) come from canonical finished sessions and working sets; each row opens its contributing lifts, slots, days or weeks. Deloads skip progression/volume and reweight the remaining components; insufficient history is excluded.
- Existing ChatGPT progress report includes the weekly score, grade, change, component weights and one-line reasons. Other screens and stored history are unchanged.
- Test-first five required fixtures failed before the implementation existed; domain and browser acceptance protect calculation, evidence navigation, report and empty state. Release 0.48.0 (68).

## 2026-10-01 — Redesign V1 R10 sub-screens, Today density and device fixes

- Today defaults to one leftovers-first Next up movement, inline Show all disclosure and full-session action; the storage-backed choice lasts for that local day.
- Train places the current-week rhythm directly under the program; tapping opens full history. Program details retains description, hard-set targets and builder in a detail view.
- Health import is a full-screen numbered copy/paste/review flow, with a scrollable keyboard-aware body and bottom import action; empty preview no longer appears as a stray box.
- Nutrition and other pushed views use token fills, domain ink and no neutral outlined tiles. Nutrition has green totals/Add meal, segmented day status and a bounded full-row time field.
- Progress lines use domain ink; Lifts labels e1RM and real 30D changes; Log groups canonical sessions by date and sets by exercise while retaining every session's minutes correction; Habits hides zero current streaks and labels its daily map.
- Release: 0.47.0 (65). Fail-first Today/sub-screen browser fixtures, 667 Node tests and 632 browser checks pass; release captures cover 28 views in both themes at both phone sizes. No stored history is removed or migrated. Physical-iPhone Health keyboard/clipboard and safe-area confirmation remains with Cory.

## 2026-09-30 — Redesign V1 R9 rollover and Today fixes

- Today reads the numeric active-program week for its meta and first-week guidance.
- Daily queue ordering is Monday-first: Sunday includes the same week's earlier unfinished movements, with no rollover group on the following Monday.
- Today recomputes the calendar-local date on refresh and refreshes its mounted screen after returning visible on a changed date. Date listeners detach off Today; other screens and active workouts are not redrawn.
- When today's movements are complete but earlier work remains, the card reads the finished day's name plus done, the exact remaining count, and Finish followed by the day its button opens.
- Release identity: 0.46.0 (64). Logging, stored records, prescriptions, and all other screens are unchanged.

## 2026-09-30 — R8.1 delivery recovery

- R8 removed the runtime art directory, but the curated Pages staging step still copied it. Staging now includes only retained runtime assets. The independent recorded-workout summary action and celebration styles are preserved under section 0.1.
- Release identity: 0.45.1 (63). Stored legacy data remains untouched.

## 2026-09-30 — Redesign V1 R6 rollover and device fixes

- Restored the Today workout card natively from `workout.weekStatus()` and `buildDailyWorkoutQueue()`. Unfinished slots roll across the current program week, each starts a single-movement session with canonical day/slot metadata, and full sessions use `remainingProgramDay()`. Train reports the same rollover count.
- The tab bar has safe-area padding for its labels. Follow-up from Cory's iPhone screenshot found the uncovered home-indicator band was caused by `.app` being locked to `100dvh` while the document is overflow-hidden; iOS standalone can report that unit short of the physical display. Standalone now uses `100vh` for `html`, `body`, and the app shell, leaving the tab-bar background visible behind the home indicator. Browser CI cannot validate this iOS-specific viewport behavior, so Cory should confirm the installed app after update.
- Weekly sets now uses eight zero-based, bottom-aligned bars and labels only the current value. Removed the orphan Micro cardio line; trend deltas require at least three samples in both periods; Today readiness uses `Sleep`, `Resting HR`, and `HRV`; duplicated exercise-name suffixes are dropped.
- Added a fail-first rollover browser acceptance test: on the pre-fix build, the expected Wednesday rollover group was missing and downstream slot-session/logging/removal checks failed. CI on the fixed build verifies rollover, viewport geometry, chart bars, and sample thresholds. R3.1 prescription, photos, and plate-line checks remain green.
- Release candidate: 0.43.1 (60). CI captures 22 release surfaces at 390×844 and 430×932 (44 captures); R6 visual review confirms the session header begins at the top edge and the eight Weekly sets bars share a baseline. Those browser captures did not cover the iOS standalone viewport, which Cory's screenshot exposed.

## 2026-09-30 — Redesign V1 R5 Progress and sweep

- Progress is now a fixed 7D / 30D / 90D recap with Overview, Lifts, Habits, and Log views. Overview shows eight weeks of working sets, recent PRs, sample-aware weight/steps/sleep trends, Recovery only when samples exist, and a copyable ChatGPT report; exercise and log details retain their existing actions.
- The remaining Settings, Setup, Program Builder, Summary, and sheet surfaces have been swept to token colors, sentence case, and one-sentence helper copy; the Health setup and import screens follow the same rules while preserving the machine-readable import format.
- Retired configurable Progress dashboard code and its test page were removed, and stale background-art precache entries were cleared.
- Release candidate: 0.42.1 (58). CI review found that the native range initially selected 7D, several browser contracts still targeted the retired dashboard, and the 430px workout summary clipped two measurements. R5.1 selects 30D, updates the contracts, and fixes the summary grid. Release evidence covers 22 screens at 390×844 and 430×932 (44 captures); final artifact review is pending.

## 2026-09-30 — Redesign V1 R3.1 session feature restore

- Applied the new feature-preservation rule to the d9850f5 pre-redesign baseline.
- Active workout again shows real progression prescriptions in inputs, proposal coaching,
  56px exercise art with full-image panel, Best performance, and per-side barbell plates.
- Restored unapproved R2/R4 removals behind detail views: Today planner/date/day recap/program
  exercise logging and Train hard-set/library-PR context.
- Added fail-first browser coverage proving one-tap logging uses the prescription rather than
  last-session values.
- Release version: 0.41.1 (56).

## 2026-09-30 — Redesign V1 R4 Train and Fuel

- Train now follows the approved R4 hierarchy: one program header, next session, session rows, routines, and drill-in rows for Exercise library and Training rhythm. The duplicated program presentation, weekly slot bars, workout control center, stat tiles, and AI coaching handoff are removed from Train.
- Program details expands the active-program description and links to Program Builder. Routines start from their detail view rather than directly from the list.
- Fuel now follows approved mockup screen 3: energy ring, protein progress, three macro stats, one meal action, recent quick logs, and water controls. Fuel stays focused on nutrition and hydration.
- The Fuel ring represents calories eaten divided by the calorie goal and has a zero-length ember arc when calories eaten is 0.
- Release version: 0.41.0 (55).

## 2026-09-29 — Redesign V1 R3 Active workout

- Active workout now follows approved mockup screen 2: sticky Cancel / title+elapsed / Finish header, dense exercise cards, Previous/lbs/Reps table, 52px rows, completed success tint, inline Add set, and fixed rest controls.
- Legacy exercise art, LAST/PR header pills, visible action chips, and always-visible plate calculator are removed from the workout surface. Existing exercise actions live under the ⋯ menu, including cable-machine settings.
- Repeat-session values render as dim placeholders; one check tap logs those placeholder values. Set number opens Working/Warm-up/Drop/Failure type selection. Swipe-left deletes a set.
- Rest timing is derived from a persisted absolute `endsAt` timestamp so backgrounding or sleeping the screen cannot pause the countdown.
- R3 browser acceptance covers placeholder contrast, one-tap logging, stored-end-timestamp timing, menu actions, resume behavior, and 52px rows. `tools/verify-logging-speed.js` is now an explicit CI gate.
- Release version: 0.40.0 (54).

Release 0.39.0 completes Redesign V1 Phase R2 for Today: the approved dashboard now leads with Today settings, next session, readiness, same-week training, Fuel, and the canonical Daily log. Legacy Today summary, calendar rail, planner, workout-control, Daily Recap, weekly-goal, and AI-check surfaces are removed from Today; logging and persistence remain canonical.

## 2026-10-01 — Redesign V1 R8 removal of reward surfaces

- Removed the reward surfaces and their UI code, including Today, setup, workout summary,
  settings/navigation, runtime illustrations, and the dedicated screen.
- Existing reward-related profile values remain stored and are neither migrated nor deleted.
  Legacy domain and service modules remain only for data compatibility and tests.
- Active workout exercise photos remain available. Tracker screens use no decorative art.
- Added a browser acceptance flow that seeds legacy profile values, visits every tab,
  completes a workout and summary, and checks for runtime errors and preserved data.

## 2026-10-01 — Redesign V1 R7 colour revision and light mode

- Applied the revised palette through shared design tokens and ink tokens. Appearance
  offers System, Light, and Dark, with System as the default and a persisted selection.
- Light mode swaps tokens globally without per-screen theme overrides. The status-area
  strip uses the shared status-bar token for legible iOS glyphs in both themes; device
  verification remains part of phone acceptance.
- Release version: 0.44.0 (61).

# Tempered current state

**Last updated:** 2026-10-01

**Repository:** `cperry0360-create/tempered`
**Production:** `https://cperry0360-create.github.io/tempered/`
**Current release:** 0.48.0 (68) — R11 Training score

**Product maturity:** Pre-beta product completion

Tempered is not yet beta-ready. It currently ships one seeded program and has no on-device
program creation or editing system. First launch now teaches the tracker-first thesis, asks
for a realistic goal, schedule, session length, and equipment, previews the starting path,
and lands the user on a concrete next action. Full program creation and editing remain ahead.
Product Phase 2 is therefore Program Foundation and Guided First Use. Release 0.27 establishes
versioned program envelopes, immutable prescription revisions, and a safe migration for the
existing November program. The builder and revised onboarding are still ahead. Expanded native
distribution follows only after the exit criteria in
[`docs/12-pre-beta-product-foundation.md`](12-pre-beta-product-foundation.md) pass.

Release 0.26 keeps Health import above Daily Recap and redraws Today after import so sleep, steps, and scheduled habit rows update immediately. Nutrition now has an explicit date picker for correcting earlier records, Today offers a neutral review route for recent prior days with open items, readiness has Ready/Steady/Recover colors, and the ChatGPT coaching handoff includes the latest workout, strongest sets, workload, and confirmed load or volume PRs.

Release 0.25 restores imported recovery signals to Progress, explains the readiness estimate using the user's own baselines, separates Fuel, hydration, and recovery into practical cards, and excludes current or flagged-partial nutrition days from calorie averages. Nutrition days can be marked Complete or Still Logging from the meal journal.

This is the short handoff for the live product. It records the decisions recovered from
the long Tempered build conversation so a new session does not have to reconstruct the product direction from legacy RPG documents.

Release 0.31.1 removes the final visible RPG explanation from onboarding and establishes
the autonomous product-team release contract. CI now captures every core surface at both
supported iPhone viewport classes as reviewable evidence. A release is not complete until
those captures and the deployed product have been visually inspected. The operating contract
is in [`docs/PRODUCT-TEAM.md`](PRODUCT-TEAM.md).

Release 0.33.0 turns the starting path into a real template chooser. New users can choose
Strength Foundation, November Physique, Mercy Mode, or start a safe blank draft. The visual
system now uses warm amber action accents and lifted teal recovery accents instead of acid
lime and moss green. Existing history and program records remain intact.

Release 0.34.0 adds the first mobile Program Builder workflow. From Settings, a user can
create or edit a day, add exercises, set sets and rep ranges, save a draft, and review before
activating. Every save creates an immutable prescription revision; existing workout history is
not rewritten.

Release 0.35.0 adds First-Week Guidance to Today and Train. The app now names the next useful
session, explains that repeatable work is enough, and treats recovery as part of the plan when
today's work is complete. It adds no reminders, debt, or punitive streak behavior.

Release 0.36.0 adds a browser acceptance harness for the Program Builder's complete path:
open, add a day, add an exercise, save a draft, and review/activate. This begins the pre-beta
proof pass; hosted browser and visual inspection remain required before TestFlight.

Release 0.32.0 turns onboarding into Guided First Use. The first launch now explains effort
plus recovery, keeps the local-first promise visible, captures the user's goal, realistic
weekly rhythm, session length, equipment, and starting path, then reviews the current plan
before saving. Existing history and program records remain intact.

Release 0.31 makes three distinct 30-minute days the weekly streak minimum. A fourth qualifying day makes it a strong week and advances keeper progress, so busy weeks count without removing the reward for doing more.

Release 0.30 replaces the fixed two-week Training calendar with a horizontally scrolling weekly history. It includes every week from the first recorded workout, opens on the current week, and preserves the established outline for logged work and solid fill for 30-minute qualifying days.

## Product direction

Tempered is a mobile-first, local-first health, training, and lifestyle tracker with a
clear and practical tracking flows. It is not an RPG battle game. The visible navigation is:

1. **Today** for sleep, steps, nutrition, water, recovery, habits, and today's workout.
2. **Train** for scrollable weekly rhythm history, readiness, concise ChatGPT coaching handoff,
   programs, ad-hoc exercises, fast set logging, history, and progression.
3. **Fuel** for calories, protein, water, and sleep at a glance with quick logging.
4. **Progress** for a fixed recap plus a configurable widget dashboard.

Character/Battle code remains only for backwards compatibility with existing IndexedDB
data and regression fixtures. Do not put it back in navigation or expand it.

## Product rules that must survive every change

- Local-first and fully offline. No backend, embedded AI key, or required account.
- No punishment. No lost levels, negative rewards, broken-streak shame, decay,
  or missed-day debt. Rest is part of tempering.
- Completion is undoable, history is preserved, and reloads must not lose work.
- Workout completion and Today use the same canonical logs. Never duplicate rewards or
  create a second shadow tracker.
- Nutrition keeps timestamped meal entries with calories, protein, carbohydrates, fat,
  and fiber. The meal-photo helper fills the same reviewable form and never auto-saves.
- ChatGPT Health paste import is available from Daily Recap with an exact prompt, parsed
  preview, explicit confirmation, immediate recap refresh, and visible recovery signals.
  Copy actions open ChatGPT with the prompt on the clipboard because no supported public
  prompt-prefill link is used. The failed Shortcut automation stays hidden. The
  future signed iOS wrapper can read supported HealthKit metrics directly.
- Mobility opens a dedicated guided screen with four routines, movement cues, countdowns,
  and explicit completion logging rather than expanding into an inline minutes field.
- No social feed, leaderboards, notification machine, or giant generic exercise catalog.

## Progress widget dashboard

The recap remains fixed. The configurable grid supports Add, Edit/Done, remove, reorder,
and local persistence. The default widgets are:

- Training Load
- Sleep
- Steps
- Nutrition, showing calories and protein together
- Water
- Weight
- Consistency

Micro Cardio is available from the Add gallery. The dashboard must render on the first
visit to Progress without requiring a second tap, and must remain mounted while idle.
Release 0.14.3 removes the self-triggering observer loop that repeatedly deleted and
rebuilt the dashboard, leaving it absent most of the time and its controls untappable.
Release 0.14.4 keeps the same dashboard element and cards mounted while Add, Edit/Done,
remove, and reorder controls run. These interactions update immediately and persist in
sequence, without the scroll jumps and card flicker caused by asynchronous replacement.
Release 0.15.0 also removes backdrop filtering and all animation from the card layer so
iOS does not re-composite and flash cards while controls or DOM order change.
Longer ranges begin at Tempered's first recorded day rather than inventing zeroes before
the app had data. Partial 30/90-day views state their actual coverage, averages show sample
counts, missing samples remain missing in charts, and prior-period comparisons wait until
both periods have complete coverage.

## Nutrition log

Tapping Nutrition on Today opens a dedicated sub-screen. It shows daily totals, a meal
form with a short description, time, and calories/protein/carbs/fat/fiber, plus timestamped
meal history. Import AI Copy fills the description and nutrient fields and waits for review;
Add Meal is the only save action and the screen stays open afterward. Once an entry has a
description, recent/frequent meals appear as one-tap Quick Log choices with their saved
amounts. The AI prompt requests a brief description in its copyable result. Entries can be
deleted and immediately restored with Undo. Aggregate day fields remain canonical for
existing Today, Progress, XP, and export logic. Totals logged before 0.15.0 are preserved
as an Earlier total rather than assigned an invented meal time.

## Today screen density and Daily Recap

Today begins with one compact calendar rail and progress strip. The redundant visible
Today heading and long date are gone; the selected date remains explicit in the calendar
and accessible screen heading. Plan and Lifestyle logging rows remain directly on Today.

Read-only lifestyle totals no longer sit above those logging rows. `DAILY RECAP` opens a
dedicated card with sleep, steps, nutrition, water, weight, a compact Health import entry, and
four exercise facts for the selected day: training minutes, working sets, movements, and
sessions. The recap has no entrance animation or nested navigation, so it opens and closes
without the card flicker seen in earlier iPhone builds. Mobility logging opens a card with
four ready-to-use short flows, each showing its movements and filling its duration.

## Planner, training navigation, and active sessions

Personal and work tasks roll onto later dates until checked off. A rolled task keeps its
original date and can be opened to read or edit its full title, notes, type, and optional
due date. Due dates provide context and ordering; they never create an overdue penalty.

Train opens with a compact, horizontally scrolling weekly training calendar. Days with 30
or more completed workout minutes are circled. Three such days maintain the streak. A fourth
makes it a strong week, and five strong weeks bank a streak keeper. A keeper automatically protects one completed quiet week, and an unfinished week
never spends one. Settings also accepts retroactive or planned Away ranges. A completed away
week preserves an existing rhythm without inventing workouts, spending a keeper, or advancing
keeper progress. The system is positive-only. Completed sessions can be corrected later from
Progress → Log; a manual duration replaces the estimate and is bounded to a sensible 1–240 minutes.
Train keeps the active program and routines on its main surface. The exercise library is a single button that opens a dedicated
searchable screen. Any open workout can add another movement from that library without
rewriting the saved program or routine. Full sessions show a persistent elapsed timer.
An open workout can be minimized into a compact Resume control above the main navigation;
its draft, checked sets, elapsed start time, and exercise additions survive navigation and
app relaunch without automatically trapping the user back in the logger. While the logger
is visible, the PWA requests a screen wake lock and the iOS wrapper disables the idle timer;
both are released while minimized or closed and reacquired when the workout resumes.

The November Physique light leg day adds Standing Calf Raise. Its former Crunch slot now
alternates by program week: Ab-Wheel Rollout in odd weeks and Cable Crunch in even weeks.
The seeded-program schema upgrade applies this to existing installs without resetting the
program start date or user-configured working weights.

Selected presses and shoulder movements expose a METHOD control inside the active workout.
The movement and program slot stay canonical while the user can choose a sensible Barbell,
Dumbbell, Cable, or Machine implementation. The method is stored on each set; last load,
history, and PR comparisons remain scoped to that method. Existing pre-0.19.0 sets inherit
the exercise's original method. Once any set for the movement is checked, its method locks
until those sets are undone. Choosing Cable uses the configured machine's PEG selector by
default, with one or two stacks according to the movement. An explicit per-exercise setting
can opt back into generic pounds.

Settings → Program library can add a private LFMS training-plan JSON without replacing the
active plan, routines, or history; activation is a separate choice. Imported plans may use
ordinary double progression or explicit GZCLP tiers. GZCLP T1, T2, and T3 prescriptions are
derived from that plan's logged exposures, including their documented rep-scheme changes and
set counts, and the current scheme plus next action appear in Today, Train, and the active
session. Optional accessory-and-bike sessions remain outside the weekly prescription and launch
their steady or interval timer from inside the workout. Private loads and coaching are never
committed to the public application source.

Program records now carry ownership/lifecycle metadata and point at an immutable prescription
revision. Newly completed scheduled slots store the program id, revision id, and exact
prescription snapshot alongside the actual set. Existing sessions remain untouched during
migration; no historical prescription is invented. A program can start on any day. Its starter week lasts at least seven full days and remains
active through Sunday; afterward weeks turn over Monday morning. Older sets are never
reclassified as missed work. Today presents the current day's movements first and groups
larger earlier-week lists behind a compact disclosure, still available if the user chooses.

Tempered is portrait-only: the manifest, runtime orientation request, landscape guard,
and iPhone wrapper all enforce the same orientation contract.

## Apple Health sync

The failed Apple Health Shortcut automation remains dormant in the production PWA. Its launch
gate, setup/repair instructions, Shortcut links, and Progress Body Metrics widget are not
installed or offered. The parser is retained for backward compatibility.

Daily Recap now contains one compact **Import Health** entry for the working ChatGPT Health
path. It opens a bounded sheet that can copy the exact connected-Health prompt, read the copied
nine-line `TEMPERED_HEALTH_V1` response or accept a normal long-press paste, and preview every
populated field before an explicit import. Missing fields are skipped rather than replaced with
zero. Re-importing steps, sleep, or weight replaces that date's canonical value and never adds
the same total twice. The source and import time are retained on the day log.

This is intentionally not presented as passive sync. A Home Screen web app still cannot read
HealthKit itself or silently consume the clipboard on launch. Tempered will revisit automatic
Health data through its native iOS wrapper when private signing/TestFlight work begins.

## Visual direction and recovered art

The approved Redesign V1 system in `docs/13-redesign-v1.md` is authoritative for
current screen colors, typography, surfaces, and layout. Exercise photos are used only
inside active workouts. Generated originals and references recovered from the shared
conversation remain preserved under `art/source/tempered-generated/` and are not runtime
assets.

## Engineering contract

Settings has a first-class Your data section. Backups include every canonical IndexedDB
store, including dated personal/work planner items. Restore validates the file, previews
record counts and its date range, requires an explicit replacement confirmation, and uses
one transaction across all stores so a failed write leaves the existing database intact.
On launch Tempered also asks supported browsers for persistent storage; Settings reports
whether protection was granted and recommends a recent backup when it was not.

The service worker keeps atomic release installation. Static application requests are
cache-first within the versioned cache, while navigations use the network with a 2.5-second
limit before falling back to the installed shell. Activation removes only older caches
owned by Tempered. The page and precache use the same unqueried `src/main.js` cache key.

- Plain browser ES modules, no framework, no dependencies, no build step.
- Program revisions and scheduled-set prescription snapshots are part of the local backup;
  export schema 7 adds the revision collection while older backups migrate safely.
- `node --test` for automated logic tests.
- IndexedDB behind a storage adapter; memory storage for tests.
- Clock and health integrations stay behind adapters.
- Relative URLs and explicit `.js` extensions are mandatory for GitHub Pages under
  `/tempered/`.
- GitHub Actions stages only the runtime shell, source modules, data, icons, and
  optimized runtime art for Pages. Generation originals under `art/source/` are retained
  in git but never included in the deployed artifact.
- The root `sw.js` owns the offline cache. Bump `src/version.js` whenever production
  assets or runtime behavior change.
- Work is committed directly to `main`; this is Cory's standing instruction for this
  solo project.

## Historical context, not current product scope

The original PRD targeted a visible RPG character reaching Level 10 in roughly 60
consistent days. That target explains retained XP and battle-era code, but it no longer
defines the visible product. Current work should improve the tracker, Progress, or the
the tracker and its supporting tools.
