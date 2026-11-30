/** Tempered service worker — offline support with atomic version handoff. */
import { VERSION } from './src/version.js'

const CACHE = `tempered-${VERSION}`
const SHELL = new URL('./', self.location.href).href

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './manifest-duo.webmanifest',
  './src/app/training-pack.js',
  './src/domain/bike-protocol.js',
  './src/domain/gzcl-progression.js',
  './src/domain/template-update.js',
  './src/brand.css',
  './src/today-next.css',
  './src/train-next.css',
  './src/progress-next.css',
  './src/lfms-finish.css',
  './src/food-neon.css',
  './src/weekly-recap-next.css',
  './src/food-log-polish.css',
  './src/lfms-feedback-polish.css',
  './src/lfms-workout-complete.css',
  './src/lfms-session-duo.css',
  './src/ui/fuel-neon-widget.js',
  './src/domain/fuel-average.js',
  './src/ui/water-wave.js',
  './src/lfms-subscreen.css',
  './branding/lfms/logo-full.svg',
  './branding/lfms/logo-mark.svg',
  './branding/lfms/logo-wordmark.svg',
  './branding/lfms/app-icon.svg',
  './src/main.js',
  './src/ui/lfms-launch-handoff.js',
  './src/tokens.css',
  './src/style.css',
  './src/setup.css',
  './src/program-builder.css',
  './src/cadence.css',
  './src/polish.css',
  './src/mobile-fixes.css',
  './src/ux-fixes.css',
  './src/calm.css',
  './src/duo.css',
  './src/refined-ui.css',
  './src/food-v2.css',
  './src/food-v3.css',
  './src/food-next.css',
  './src/nutrition-today.css',
  './src/uplift.css',
  './src/progress.css',
  './src/fuel.css',
  './src/pivot.css',
  './src/pwa/register.js',
  './src/version.js',
  './icons/icon-180.png',
  './icons/icon-512.png',
  './icons/icon-1024.png',
  './data/activities.json',
  './data/balance.json',
  './data/exercises.json',
  './data/programs.json',
  './src/app/maintenance.js',
  './src/app/appearance.js',
  './src/app/bootstrap.js',
  './src/app/daily.js',
  './src/app/health-sync.js',
  './src/app/planner.js',
  './src/app/seed.js',
  './src/app/workout.js',
  './src/app/weekly-recap.js',
  './src/domain/weekly-recap.js',
  './src/ui/weekly-recap.js',
  './src/ui/weekly-recap-runtime.js',
  './src/adapters/clock/clock.js',
  './src/adapters/health/apple-health.js',
  './src/adapters/health/manual-health.js',
  './src/adapters/storage/indexeddb-storage.js',
  './src/adapters/storage/memory-storage.js',
  './src/adapters/storage/snapshot.js',
  './src/adapters/storage/file-transfer.js',
  './src/adapters/storage/stores.js',
  './src/domain/activities.js',
  './src/domain/cable-machine.js',
  './src/app/training-rhythm.js',
  './src/domain/curves.js',
  './src/domain/directive.js',
  './src/domain/duration.js',
  './src/domain/e1rm.js',
  './src/domain/exercise-method.js',
  './src/domain/custom-exercise.js',
  './src/ui/custom-exercise-form.js',
  './src/ui/plate-calculator.js',
  './src/domain/grit.js',
  './src/domain/levels.js',
  './src/domain/might.js',
  './src/domain/mind.js',
  './src/domain/migrations/index.js',
  './src/domain/program-schema.js',
  './src/domain/nutrition.js',
  './src/domain/nutrition-review.js',
  './src/domain/plates.js',
  './src/domain/protein.js',
  './src/domain/programs.js',
  './src/domain/training-score.js',
  './src/domain/trend.js',
  './src/domain/progression.js',
  './src/domain/progress-coverage.js',
  './src/app/progress-intelligence.js',
  './src/app/progress-intelligence-html.js',
  './src/domain/progress-intelligence-prompt.js',
  './src/domain/readiness.js',
  './src/domain/rank.js',
  './src/domain/records.js',
  './src/domain/tasks.js',
  './src/domain/tiers.js',
  './src/domain/transfer.js',
  './src/domain/vitality.js',
  './src/domain/wind.js',
  './src/domain/xp-engine.js',
  './src/ui/app.js',
  './src/ui/cable-machine-runtime.js',
  './src/ui/calorie-ai-runtime.js',
  './src/ui/chatgpt-handoff.js',
  './src/ui/health-paste-runtime.js',
  './src/ui/health-snapshot.js',
  './src/ui/dom.js',
  './src/ui/main-tab-header.js',
  './src/ui/format.js',
  './src/ui/icons.js',
  './src/ui/mobile-interactions.js',
  './src/ui/duo-layout.js',
  './src/ui/states.js',
  './src/ui/session-guard.js',
  './src/ui/session-draft.js',
  './src/ui/today-workout.js',
  './src/ui/screens/history.js',
  './src/ui/screens/session.js',
  './src/ui/screens/setup.js',
  './src/ui/screens/program-builder.js',
  './src/ui/screens/summary.js',
  './src/ui/screens/settings.js',
  './src/ui/screens/today.js',
  './src/ui/screens/train.js',
  './src/ui/screens/fuel.js',
  './src/ui/screens/fuel-next.js',
  './src/ui/food-photos.js',
  './src/ui/meal-photo.js',
  './art/food/catalog.json',
  './art/food/chicken.jpg',
  './art/food/yogurt-berries.jpg',
  './art/food/yogurt.jpg',
  './art/food/salmon.jpg',
  './art/food/salad.jpg',
  './art/food/apple.jpg',
  './art/food/banana.jpg',
  './art/food/eggs.jpg',
  './art/food/pizza.jpg',
  './art/food/burger.jpg',
  './art/food/sandwich.jpg',
  './art/food/fruit.jpg',
  './art/food/strawberries.jpg',
  './art/food/pasta.jpg',
  './art/food/steak.jpg',
  './art/food/sushi.jpg',
  './art/exercises/cable_fly.jpg',
  './art/exercises/pec_deck.jpg',
  './art/exercises/reverse_pec_deck.jpg',
  './art/exercises/leg_curl.jpg',
  './art/exercises/leg_extension.jpg',
  './art/exercises/hip_abductor_machine.jpg',
  './art/exercises/hip_adductor_machine.jpg',
  './art/exercises/lateral_raise_machine.jpg',
  './art/exercises/preacher_curl_machine.jpg',
  './art/exercises/triceps_extension_machine.jpg',
  './art/exercises/ab_crunch_machine.jpg',
  './art/exercises/close_grip_bench_bb.jpg',
  './art/exercises/crunch.jpg',
  './art/exercises/flat_bench_db.jpg',
  './art/exercises/front_squat.jpg',
  './src/ui/stretch-photos/foot-calf-straight.jpg',
  './src/ui/stretch-photos/foot-calf-bent.jpg',
  './src/ui/stretch-photos/plantar-fascia.jpg',
  './src/ui/stretch-photos/arch-roll.jpg',
  './src/domain/foot-mobility.js',
  './art/exercises/hammer_curl_db.jpg',
  './art/exercises/incline_bench_bb.jpg',
  './art/exercises/incline_bench_db.jpg',
  './art/exercises/incline_curl_db.jpg',
  './art/exercises/lat_pulldown.jpg',
  './art/exercises/lateral_raise_db.jpg',
  './art/exercises/one_arm_row_db.jpg',
  './art/exercises/rdl.jpg',
  './art/exercises/rear_delt_fly_db.jpg',
  './art/exercises/seated_row_close.jpg',
  './art/exercises/shoulder_press_db.jpg',
  './art/exercises/tricep_push.jpg',
]

self.addEventListener('install', (event) => {
  // GitHub Pages can still have the previous release in the browser's HTTP
  // cache. Fetch fresh assets before activating a cache for the new version.
  const requests = PRECACHE.map((path) => new Request(new URL(path, SHELL), { cache: 'reload' }))
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(requests)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    const oldTemperedCaches = keys.filter((key) => key.startsWith('tempered-') && key !== CACHE)

    await Promise.all(oldTemperedCaches.map((key) => caches.delete(key)))
    await self.clients.claim()

    if (oldTemperedCaches.length > 0) {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      // The new worker can serve these navigations once activation finishes.
      for (const client of windows) {
        client.navigate(client.url).catch(() => {})
      }
    }
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  if (new URL(request.url).origin !== self.location.origin) return

  const fetchAndCache = async (signal) => {
    const response = await fetch(request, signal ? { signal, cache: 'no-cache' } : undefined)
    if (response.ok && response.type === 'basic') {
      const cache = await caches.open(CACHE)
      await cache.put(request, response.clone())
    }
    return response
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 2500)
        try {
          return await fetchAndCache(controller.signal)
        } catch {
          return await caches.match(SHELL, { cacheName: CACHE }) ?? Response.error()
        } finally {
          clearTimeout(timeout)
        }
      })(),
    )
    return
  }

  event.respondWith(
    caches.match(request, { cacheName: CACHE }).then((cached) => cached ?? fetchAndCache()),
  )
})
