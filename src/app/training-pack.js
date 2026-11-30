import { createProgramRevision, migrateProgramRecord, validateProgram } from '../domain/program-schema.js'
import { methodsForExercise } from '../domain/exercise-method.js'
import { bikeProtocol } from '../domain/bike-protocol.js'
import { prescribeGzcl } from '../domain/gzcl-progression.js'

const weekdays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
function check(ok, message) { if (!ok) throw new Error(message) }
function word(value, max = 140) {
  check(typeof value === 'string' && value.trim().length > 0 && value.length <= max, 'Invalid plan text.')
  return value.trim()
}
function integer(value, low, high) { return Number.isInteger(value) && value >= low && value <= high }
function list(value, low, high) { return Array.isArray(value) && integer(value.length, low, high) }
function unique(ids) { return new Set(ids).size === ids.length }

export async function importTrainingPack(storage, pack) {
  check(pack?.kind === 'lfms-training-plan' && pack.version === 1, 'Choose an LFMS training plan file.')
  const p = pack.program
  check(/^local-plan-[a-z0-9-]{1,64}$/.test(p?.id) && integer(p.weeks,2,52) && list(p.days,1,7), 'Invalid program or schedule.')
  const library = new Map((await storage.getAll('exercises')).map(x => [x.id,x]))
  function cleanSlot(raw) {
    const exercise = library.get(raw?.exerciseId)
    check(exercise, 'Unknown exercise: ' + String(raw?.exerciseId).slice(0,80))
    check(integer(raw.sets,1,12) && integer(raw.repMin,1,100) && integer(raw.repMax,raw.repMin,100), 'Invalid set or rep range.')
    check(raw.weight == null || (Number.isFinite(raw.weight) && raw.weight >= 0 && raw.weight <= 2000), 'Invalid opening weight.')
    check(Number.isFinite(raw.loadStep) && raw.loadStep >= 0 && raw.loadStep <= 50, 'Invalid load increment.')
    const rest = raw.restSec ?? [90,120]
    check(list(rest,2,2) && integer(rest[0],15,600) && integer(rest[1],rest[0],600), 'Invalid rest interval.')
    if (raw.method) check(methodsForExercise(exercise).includes(raw.method), 'Equipment method does not match the lift.')
    if (raw.baseline != null) {
      check(raw.benchmark && Number.isFinite(raw.baseline.weight) && raw.baseline.weight > 0 && raw.baseline.weight <= 2000 &&
        integer(raw.baseline.reps, 1, raw.repMax), 'Invalid recorded benchmark.')
    }
    const tiers = ['t1','t2','t3','accessory']
    if (raw.tier != null) check(tiers.includes(raw.tier), 'Invalid progression tier.')
    if (['t1','t2','t3'].includes(raw.tier)) {
      check(Number.isFinite(raw.weight) && raw.weight > 0, 'GZCLP tiers need an opening weight.')
    }
    if (raw.plusCap != null) check(raw.tier === 't1' && integer(raw.plusCap,3,10), 'Invalid T1 plus-set cap.')
    if (raw.resetStep != null) check(raw.tier === 't2' && Number.isFinite(raw.resetStep)
      && raw.resetStep >= 0 && raw.resetStep <= 20, 'Invalid T2 reset increment.')
    return { exerciseId: exercise.id, name: word(raw.name ?? exercise.name), sets: raw.sets, repMin: raw.repMin, repMax: raw.repMax,
      weight: raw.weight ?? null, loadStep: raw.loadStep, restSec: rest, ...(raw.method ? { method: raw.method } : {}),
      ...(raw.cue ? { cue: word(raw.cue,650) } : {}), ...(raw.perSide ? { perSide:true } : {}),
      ...(raw.benchmark ? { benchmark:true } : {}), ...(raw.shareLoad === true ? { shareLoad:true } : {}),
      ...(raw.tier ? { tier:raw.tier } : {}), ...(raw.schemeLabel ? { schemeLabel:word(raw.schemeLabel,100) } : {}),
      ...(raw.plusCap != null ? { plusCap:raw.plusCap } : {}), ...(raw.resetStep != null ? { resetStep:raw.resetStep } : {}),
      ...(raw.baseline ? { baseline: { weight: raw.baseline.weight, reps: raw.baseline.reps } } : {}) }
  }
  const days = p.days.map(day => {
    check(weekdays.includes(day?.weekday) && list(day.exercises,1,16), 'Invalid workout day.')
    return { id: day.weekday.toLowerCase(), weekday: day.weekday, name: word(day.name), focus: word(day.focus ?? day.name,500), exercises: day.exercises.map(cleanSlot) }
  })
  check(unique(days.map(d => d.id)), 'Each workout day may appear only once.')
  check(days.every(day => unique(day.exercises.map(slot => slot.exerciseId))), 'Each exercise may appear once per workout.')
  check(days.every(day => day.exercises.every(slot => !(slot.benchmark && slot.shareLoad))),
    'Benchmarks must use a dedicated workout slot.')
  const program = migrateProgramRecord({ id:p.id, name:word(p.name), weeks:p.weeks, note:word(p.note ?? p.name,1200),
    loadPolicy:'training-pack', ...(p.rampWeekOne === true ? { rampWeekOne:true } : {}), days }, { source:'user' })
  check(validateProgram(program).ok, 'Invalid program.')
  const rawExtras = pack.extras ?? []
  check(list(rawExtras,0,7), 'Invalid optional sessions.')
  const extras = rawExtras.map(extra => {
    check(/^[a-z0-9-]{1,50}$/.test(extra?.id) && bikeProtocol(extra.bike) && list(extra.exercises,1,12), 'Invalid accessory and bike session.')
    const slots = extra.exercises.map(cleanSlot)
    return { id: p.id + '--' + extra.id, name: word(extra.name), plan: program.name, note:word(extra.note ?? extra.name,650), bike: extra.bike,
      exercises: slots.map(s => ({ ...s, id:s.exerciseId, reps:s.repMin, rest:s.restSec[0] })) }
  })
  check(unique(extras.map(x => x.id)), 'Optional session ids must be unique.')
  return storage.updateAtomically(['programs','programRevisions','routines'], async tx => {
    const previous = await tx.get('programs', program.id)
    if (previous) return previous
    for (const extra of extras) {
      check(!(await tx.get('routines', extra.id)), 'An optional session already uses this id.')
      await tx.put('routines', extra)
    }
    await tx.put('programs', program)
    await tx.put('programRevisions', createProgramRevision(program))
    return program
  })
}

/** Only the current program, slot, equipment method and activation may supply progression. */
export async function trainingPackHistory(storage, clock, program, slot) {
  const state = await storage.get('programState', program.id)
  const start = state?.startedOn ?? ''
  const eligibleDayIds = new Set([slot.trainingDayId])
  if (slot.shareLoad) {
    for (const day of program.days ?? []) {
      if (day.exercises.some(move => move.shareLoad && move.exerciseId === slot.exerciseId && move.method === slot.method))
        eligibleDayIds.add(day.id)
    }
  }
  const gzcl = ['t1','t2','t3'].includes(slot.tier)
  const previous = (await storage.getAllByIndex('setLogs','exerciseId',slot.exerciseId))
    .filter(x => x.programId === program.id && eligibleDayIds.has(x.programDayId) &&
      (!slot.method || x.method === slot.method) && !x.isWarmup
      && (x.setType == null || x.setType === 'working' || (gzcl && x.setType === 'failset'))
      && (gzcl ? Number.isFinite(x.reps) && x.reps >= 0 : x.reps > 0)
      && (!slot.weight || Number.isFinite(x.weight)))
  const sessions = new Map((await storage.getAll('sessions')).map(x => [x.id,x]))
  const eligible = previous.filter(x => {
    const date = sessions.get(x.sessionId)?.date
    return date && date >= start && date < clock.today()
  }).sort((a,b) => (sessions.get(a.sessionId).date.localeCompare(sessions.get(b.sessionId).date) ||
    (a.completedAt ?? '').localeCompare(b.completedAt ?? '') || a.setIndex - b.setIndex))
  const byDate = new Map()
  for (const log of eligible) {
    const date = sessions.get(log.sessionId)?.date
    if (!byDate.has(date)) byDate.set(date, [])
    byDate.get(date).push(log)
  }
  const performances = [...byDate.entries()].sort((a,b) => a[0].localeCompare(b[0]))
    .map(([date,sets]) => ({ date, sets }))
  return { performances, last: performances.at(-1)?.sets ?? [], first: performances[0]?.sets?.[0] ?? null }
}

export function trainingPackPrescription(slot, week, weeks, history = {}) {
  if (['t1','t2','t3'].includes(slot.tier)) return prescribeGzcl(slot, history.performances ?? [])
  const last = history.last ?? []
  let baseline = slot.baseline ?? history.first
  const repeat = slot.benchmark && week === weeks && baseline
  const test = slot.benchmark && ((!slot.baseline && week === 1) || week === weeks)
  const previousWeight = last.at(-1)?.weight
  let weight = previousWeight ?? slot.weight ?? null
  const reps = Array(slot.sets).fill(slot.repMin)
  let isIncrease = false
  let reason = 'Use the opening load shown. Edit it after your warm-up if needed.'
  if (test) {
    reps[0] = slot.repMax
    reason = (repeat ? 'Baseline: ' + baseline.reps + ' reps. Repeat the same setup and load. ' : 'Record your first working set as your baseline. ') +
      'Count clean reps up to ' + slot.repMax + '. Stop if your range or technique changes.'
  } else if (last.length) {
    const uniform = last.length >= slot.sets && last.every(x => x.weight === weight && x.reps >= slot.repMax)
    const belowMinimum = last[0].weight === weight && last[0].reps < slot.repMin
    if (belowMinimum && weight > slot.loadStep && slot.loadStep > 0) {
      weight -= slot.loadStep
      reason = 'The first set was below the range. Start one increment lighter.'
    } else if (uniform && weight > 0 && slot.loadStep > 0) {
      weight += slot.loadStep
      isIncrease = true
      reason = 'All working sets reached the top. Use the next increment and rebuild reps.'
    } else {
      const atWeight = last.filter(x => x.weight === weight)
      for (let i=0;i<Math.min(atWeight.length,reps.length);i++)
        reps[i] = Math.min(slot.repMax,Math.max(slot.repMin,atWeight[i].reps))
      const next = reps.findIndex(n => n < slot.repMax)
      if (next >= 0) reps[next]++
      reason = 'Keep this load. Aim to add one clean rep across the working sets.'
    }
  }
  const sets = reps.map((targetReps, index) => ({
    weight: repeat && index === 0 ? baseline.weight : weight,
    reps: targetReps, perSide: slot.perSide === true,
  }))
  return { sets, isIncrease, deload: false, reason }
}
