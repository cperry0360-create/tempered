#!/usr/bin/env node
/**
 * Runs every browser acceptance harness and reports the whole picture.
 *
 * Do not stop at the first failure. The point of this runner is to make CI say
 * exactly which product/document contracts drifted, with real check totals for
 * every harness. persistence.html has its own three-process driver; every other
 * HTML harness uses verify-logging-speed.js as the generic browser driver.
 */

import { readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

// health-shortcut.html verifies the retired Shortcut experiment. Production
// intentionally keeps that runtime dormant, and the Node regression suite
// separately protects its parser/setup source for future native work.
const archivedHarnesses = new Set(['health-shortcut.html'])

const pages = readdirSync(new URL('../test/browser/', import.meta.url))
  .filter((name) => name.endsWith('.html')
    && name !== 'persistence.html'
    && name !== 'release-visual.html'
    && !archivedHarnesses.has(name))
  .sort()

const summaries = []
let totalChecks = 0
let totalFailed = 0
let failedHarnesses = 0
const chromeIndex = process.argv.indexOf('--chrome')
const chromeArgs = chromeIndex !== -1 && process.argv[chromeIndex + 1]
  ? ['--chrome', process.argv[chromeIndex + 1]]
  : []

function execute(command, args) {
  return spawnSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

function run(label, command, args) {
  console.log(`\n===== ${label} =====`)
  let result = execute(command, args)
  let output = `${result.stdout ?? ''}${result.stderr ?? ''}`

  // The hosted runner occasionally leaves its first Chromium process stuck
  // before it opens a page. A killed cold start warms the system profile and
  // the next launch behaves normally. Retry only that zero-report watchdog
  // condition; assertion failures and partial reports remain hard failures.
  if (result.status !== 0 && output.includes('the harness never reported back')) {
    console.warn('Chromium did not open the harness; retrying once after cold start.\n')
    result = execute(command, args)
    output = `${result.stdout ?? ''}${result.stderr ?? ''}`
  }
  process.stdout.write(output)

  const matches = [...output.matchAll(/(\d+) checks, (\d+) failed/g)]
  const checks = matches.reduce((sum, match) => sum + Number(match[1]), 0)
  const failed = matches.reduce((sum, match) => sum + Number(match[2]), 0)
  const ok = result.status === 0

  totalChecks += checks
  totalFailed += failed
  if (!ok) failedHarnesses += 1
  summaries.push({ label, checks, failed, ok, exit: result.status })
}

for (const page of pages) {
  run(page, process.execPath, [
    'tools/verify-logging-speed.js',
    ...chromeArgs,
    '--page', `test/browser/${page}`,
    '--window', '390,844',
  ])
}

// The interaction smoke test is specifically about phone hit-testing. Run it
// again at the larger current-iPhone viewport because fixed bars/overlays can
// be fine at one height and cover controls at another.
// Check the unfolded Duo at a realistic landscape viewport: a single
// movement's sets and rest controls must fit without whole-page scrolling.
run('duo-session-cockpit.html @ 1120x650', process.execPath, [
  'tools/verify-logging-speed.js',
  ...chromeArgs,
  '--page', 'test/browser/duo-session-cockpit.html',
  '--window', '1120,650',
])

run('lfms-session-glass-progress.html @ 890x626', process.execPath, [
  'tools/verify-logging-speed.js',
  ...chromeArgs,
  '--page', 'test/browser/lfms-session-glass-progress.html',
  '--window', '890,626',
])

run('mobile-ui-smoke.html @ 430x932', process.execPath, [
  'tools/verify-logging-speed.js',
  ...chromeArgs,
  '--page', 'test/browser/mobile-ui-smoke.html',
  '--window', '430,932',
])

run('persistence.html', process.execPath, ['tools/verify-persistence.js', ...chromeArgs])

console.log('\n===== BROWSER HARNESS SUMMARY =====')
for (const item of summaries) {
  console.log(`${item.ok ? 'PASS' : 'FAIL'}  ${item.label}: ${item.checks} checks, ${item.failed} failed`)
}
console.log(`TOTAL: ${totalChecks} checks, ${totalFailed} failed across ${summaries.length} harnesses; ${failedHarnesses} harnesses red`)

process.exit(failedHarnesses === 0 ? 0 : 1)
