import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createMemoryStorage } from '../src/adapters/storage/memory-storage.js'
import { fixedClock } from '../src/adapters/clock/clock.js'
import { seedLibrary, seedPrograms } from '../src/app/seed.js'
import { methodsForExercise } from '../src/domain/exercise-method.js'
import { migrateProgramRecord, validateProgram } from '../src/domain/program-schema.js'

const library = JSON.parse(readFileSync(new URL('../data/exercises.json', import.meta.url), 'utf8'))
const catalogue = JSON.parse(readFileSync(new URL('../data/programs.json', import.meta.url), 'utf8'))
const program = catalogue.programs.find((entry) => entry.id === 'gzclp-physique-6-week')

test('GZCLP physique plan is a complete preloaded program with calibrated opening loads', () => {
  assert.ok(program)
  assert.equal(program.schemaVersion, 1)
  assert.equal(program.loadPolicy, 'training-pack')
  assert.equal(program.weeks, 6)
  assert.deepEqual(program.days.map((day) => day.weekday), ['Monday', 'Tuesday', 'Thursday', 'Saturday'])
  assert.equal(program.days.reduce((sum, day) => sum + day.exercises.length, 0), 20)
  assert.equal(validateProgram(migrateProgramRecord(program)).ok, true)

  const openings = Object.fromEntries(program.days.flatMap((day) => day.exercises
    .filter((slot) => ['t1', 't2', 't3'].includes(slot.tier))
    .map((slot) => [`${day.id}:${slot.exerciseId}`, slot.weight])))
  assert.deepEqual(openings, {
    'monday:front_squat': 100,
    'monday:incline_bench_bb': 120,
    'monday:lat_pulldown': 95,
    'tuesday:ohp_db': 55,
    'tuesday:rdl': 120,
    'tuesday:seated_row_close': 120,
    'thursday:incline_bench_bb': 135,
    'thursday:front_squat': 80,
    'thursday:lat_pulldown': 95,
    'saturday:rdl': 135,
    'saturday:ohp_db': 45,
    'saturday:seated_row_close': 120,
  })

  const exercises = new Map(library.exercises.map((exercise) => [exercise.id, exercise]))
  for (const day of program.days) {
    for (const slot of day.exercises) {
      const exercise = exercises.get(slot.exerciseId)
      assert.ok(exercise, `${slot.exerciseId} is missing from the exercise library`)
      assert.ok(methodsForExercise(exercise).includes(slot.method), `${slot.exerciseId} cannot use ${slot.method}`)
      assert.match(slot.cue, /\S/)
    }
  }
})

test('existing installs receive the plan and optional rides without changing the active plan', async () => {
  const storage = createMemoryStorage()
  await storage.open()
  await storage.put('programs', { id: 'existing-plan', name: 'Existing', weeks: 4, days: [] })
  await storage.put('programState', { programId: 'existing-plan', startedOn: '2026-11-01', active: true })

  await seedLibrary(storage, library)
  await seedPrograms(storage, catalogue, fixedClock('2026-11-30T12:00:00.000Z'))

  assert.ok(await storage.get('programs', 'gzclp-physique-6-week'))
  const active = (await storage.getAll('programState')).find((state) => state.active)
  assert.equal(active?.programId, 'existing-plan')
  assert.equal(active?.startedOn, '2026-11-01')
  assert.equal(active?.active, true)
  const routines = await storage.getAll('routines')
  const steady = routines.find((routine) => routine.id === 'gzclp-physique-6-week--recovery-steady-bike')
  const intervals = routines.find((routine) => routine.id === 'gzclp-physique-6-week--core-interval-bike')
  assert.equal(steady?.bike, 'steady')
  assert.equal(intervals?.bike, 'intervals')
  assert.equal(steady?.exercises.length, 2)
  assert.equal(intervals?.exercises.length, 2)
})
