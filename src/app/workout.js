/**
 * The workout service: everything a session does, from start to XP.
 *
 * This is the seam between the pure domain and stored state. It reads records,
 * asks the domain what a session earned, and writes the results back. The domain
 * still knows nothing about storage, and storage still knows nothing about XP.
 */

import { awardsForSession, applyAwards, createInitialState, totalsByAttribute, totalsBySource, totalsByAttributeFromSources } from '../domain/xp-engine.js'
import { applyRecords, detectRecords, effectiveLoad, volumeByExercise, workingSets } from '../domain/records.js'
import { cableLoadForPeg } from '../domain/cable-machine.js'
import { proposeNext } from '../domain/progression.js'
import { prescribeFromProgram, programWeekIndex, isDeloadWeek, weeklyHardSets, programForWeek } from '../domain/programs.js'
import { dayTasks, weekTasks, weeklyHardSetsCompleted, isInSameProgramWeek } from '../domain/tasks.js'
import { levelFromXp, levelProgress } from '../domain/levels.js'
import { ATTRIBUTE_IDS, tierName } from '../domain/tiers.js'
import { rankFromLevels } from '../domain/rank.js'
import { generateDirective } from '../domain/directive.js'
import { daysBetween } from '../adapters/clock/clock.js'
import { timeUnderLoad } from '../domain/duration.js'
import { customExercise } from '../domain/custom-exercise.js'
import { methodForExercise, methodForSet, methodsForExercise, setUsesMethod } from '../domain/exercise-method.js'
import { estimateOneRepMax } from '../domain/e1rm.js'
import { createProgramRevision, revisionIdFor, slotPrescription, validateProgram } from '../domain/program-schema.js'
import { buildTemplateUpdatePreview } from '../domain/template-update.js'
import { trainingPackHistory, trainingPackPrescription } from './training-pack.js'
import { normalizeAwayPeriods, trainingRhythm as deriveTrainingRhythm } from './training-rhythm.js'

/** Monday-start week key, so "sessions this week" matches how people plan. */
function weekStart(date) {
  const [y, m, d] = date.split('-').map(Number)
  const at = new Date(Date.UTC(y, m - 1, d))
  const weekday = (at.getUTCDay() + 6) % 7
  at.setUTCDate(at.getUTCDate() - weekday)
  return at.toISOString().slice(0, 10)
}

/**
 * @param {object} deps
 * @param {import('../adapters/storage/storage-adapter.js').StorageAdapter} deps.storage
 * @param {import('../adapters/clock/clock.js').Clock} deps.clock
 * @param {import('../domain/types.js').Balance} deps.balance
 */
export function createWorkoutService({ storage, clock, balance }) {
  /** @returns {Promise<Map<string, any>>} */
  async function exerciseMap() {
    return new Map((await storage.getAll('exercises')).map((e) => [e.id, e]))
  }

  /** @returns {Promise<Map<string, any>>} */
  async function recordMap() {
    return new Map((await storage.getAll('records')).map((r) => [r.exerciseId, r]))
  }

  async function exerciseFrequencyTargets() {
    const profile = await storage.get('profile', 'profile')
    const stored = profile?.exerciseWeeklyTargets ?? {}
    return Object.fromEntries(Object.entries(stored).flatMap(([id, raw]) => {
      const value = Math.max(1, Math.min(7, Math.round(Number(raw) || 0)))
      return Number(raw) > 0 ? [[id, value]] : []
    }))
  }

  async function setExerciseFrequencyTarget(exerciseId, target = null) {
    const profile = (await storage.get('profile', 'profile')) ?? { id: 'profile' }
    const next = { ...(profile.exerciseWeeklyTargets ?? {}) }
    const parsed = Number(target)
    if (target === null || target === '' || !Number.isFinite(parsed) || parsed <= 0) delete next[exerciseId]
    else next[exerciseId] = Math.max(1, Math.min(7, Math.round(parsed)))
    await storage.put('profile', { ...profile, exerciseWeeklyTargets: next })
    return next
  }

  async function awayPeriods() {
    const profile = await storage.get('profile', 'profile')
    return normalizeAwayPeriods(profile?.awayPeriods)
  }

  async function addAwayPeriod(start, end) {
    const candidate = normalizeAwayPeriods([{ start, end }])[0]
    if (!candidate) throw new Error('Choose a valid start and end date')
    const profile = (await storage.get('profile', 'profile')) ?? { id: 'profile' }
    const next = normalizeAwayPeriods([...(profile.awayPeriods ?? []), candidate])
    await storage.put('profile', { ...profile, awayPeriods: next })
    return next
  }

  async function removeAwayPeriod(id) {
    const profile = (await storage.get('profile', 'profile')) ?? { id: 'profile' }
    const next = normalizeAwayPeriods(profile.awayPeriods).filter((period) => period.id !== id)
    await storage.put('profile', { ...profile, awayPeriods: next })
    return next
  }

  /**
   * The last time this exercise was performed, for the prefill and the header.
   * @param {string} exerciseId
   */
  async function lastPerformance(exerciseId, method = null) {
    const exercise = method ? await storage.get('exercises', exerciseId) : null
    const logs = (await storage.getAllByIndex('setLogs', 'exerciseId', exerciseId))
      .filter((log) => setUsesMethod(log, exercise, method))
    if (logs.length === 0) return null
    const sessions = new Map((await storage.getAll('sessions')).map((s) => [s.id, s]))

    let latestDate = ''
    for (const log of logs) {
      const date = sessions.get(log.sessionId)?.date ?? ''
      if (date > latestDate) latestDate = date
    }
    if (!latestDate) return null

    const sets = logs
      .filter((log) => sessions.get(log.sessionId)?.date === latestDate && !log.isWarmup)
      .sort((a, b) => (a.setIndex ?? 0) - (b.setIndex ?? 0))
    return sets.length > 0 ? { date: latestDate, sets } : null
  }

  /** A PR scoped to one equipment method, so unlike loads are not compared. */
  async function methodRecord(exerciseId, method, excludedLogIds = new Set()) {
    const exercise = await storage.get('exercises', exerciseId)
    if (!exercise || methodsForExercise(exercise).length < 2) {
      return (await recordMap()).get(exerciseId) ?? null
    }

    const logs = (await storage.getAllByIndex('setLogs', 'exerciseId', exerciseId))
      .filter((log) => !excludedLogIds.has(log.id) && !log.isWarmup && setUsesMethod(log, exercise, method))
    if (logs.length === 0) return null
    const sessions = new Map((await storage.getAll('sessions')).map((row) => [row.id, row]))
    let best = null
    let bestE1RM = null
    let lastPerformance = null
    let latestDate = ''
    const volumeBySession = new Map()
    for (const log of logs) {
      const weight = Number(log.weight)
      const reps = Number(log.reps)
      const date = sessions.get(log.sessionId)?.date
      if (!date || !Number.isFinite(weight) || weight <= 0 || !Number.isFinite(reps) || reps <= 0) continue
      if (!best || weight > best.weight) {
        best = {
          weight,
          reps,
          date,
          ...(log.cablePeg != null ? {
            cablePeg: log.cablePeg,
            cablePerHandle: log.cablePerHandle,
            cableStacks: log.cableStacks,
          } : {}),
        }
      }
      const e1rm = estimateOneRepMax(weight, reps)
      if (!bestE1RM || e1rm > bestE1RM.value) bestE1RM = { value: e1rm, date }
      volumeBySession.set(log.sessionId, (volumeBySession.get(log.sessionId) ?? 0) + weight * reps)
      if (date > latestDate) {
        latestDate = date
        lastPerformance = { weight, reps, date }
      } else if (date === latestDate && weight > (lastPerformance?.weight ?? 0)) {
        lastPerformance = { weight, reps, date }
      }
    }
    let bestVolume = null
    for (const [sessionId, volume] of volumeBySession) {
      const date = sessions.get(sessionId)?.date
      if (date && (!bestVolume || volume > bestVolume.volume)) bestVolume = { volume, date }
    }
    return best ? {
      exerciseId,
      bestWeight: best,
      bestVolume,
      bestE1RM,
      lastPerformance,
    } : null
  }

  /** Last and best load for one movement performed with one equipment method. */
  async function methodPerformance(exerciseId, method) {
    return {
      last: await lastPerformance(exerciseId, method),
      record: await methodRecord(exerciseId, method),
    }
  }

  /** Compare working weight with the best comparable load, before saving it. */
  async function weightPrWarning(set, loggedHere = []) {
    if (set.isWarmup || set.setType === 'warmup' || !(set.weight > 0) || !(set.reps > 0)) return null
    const exercise = await storage.get('exercises', set.exerciseId)
    const exercises = new Map([[set.exerciseId, exercise]])
    const weight = effectiveLoad(set, exercises)
    const method = methodForSet(set, exercise)
    const record = await methodRecord(set.exerciseId, method)
    const previous = record?.bestWeight?.weight
    if (!(previous > 0) || weight - previous < 10 || weight * 5 < previous * 6) return null
    const alreadyLogged = loggedHere.some((log) => log.exerciseId === set.exerciseId
      && setUsesMethod(log, exercise, method) && !log.isWarmup && log.setType !== 'warmup'
      && log.reps > 0 && effectiveLoad(log, exercises) >= weight)
    return alreadyLogged ? null : { weight, previous, percent: Math.round((weight / previous - 1) * 100) }
  }

  /**
   * Everything the set row needs before a single set is entered: what you did
   * last time, what your best is, and what to try today.
   * @param {string} exerciseId
   * @param {{sets?: number, reps?: number|null, weight?: number|null, distance?: number|null}} [prescribed]
   */
  async function prepareExercise(exerciseId, prescribed = {}, selectedMethod = null) {
    const exercises = await exerciseMap()
    const exercise = exercises.get(exerciseId)
    const method = methodForExercise(exercise, selectedMethod)
    const scoped = methodsForExercise(exercise).length > 1 ? method : null
    const last = await lastPerformance(exerciseId, scoped)
    const record = scoped ? await methodRecord(exerciseId, method) : (await recordMap()).get(exerciseId) ?? null
    const proposal = proposeNext({ exercise, last, prescribed: { sets: 3, reps: null, weight: null, ...prescribed } }, balance)
    return { exercise, method, last, record, proposal }
  }

  /**
   * The active program, its current week, and whether that week is a deload.
   * @returns {Promise<{program: any, week: number, deload: boolean}|null>}
   */
  async function activeProgram() {
    const state = (await storage.getAll('programState')).find((row) => row.active)
    if (!state) return null
    const storedProgram = await storage.get('programs', state.programId)
    if (!storedProgram) return null
    const week = Math.min(programWeekIndex(state.startedOn, clock.today(), daysBetween) + 1, storedProgram.weeks)
    let program = programForWeek(storedProgram, week)
    if (program.loadPolicy === 'training-pack') {
      const days = await Promise.all(program.days.map(async day => {
        const exercises = await Promise.all(day.exercises.map(async slot => {
          const history = await trainingPackHistory(storage, clock, program, slot)
          const proposal = trainingPackPrescription(slot, week, program.weeks, history)
          return { ...slot, sets:proposal.sets.length,
            ...(proposal.schemeLabel ? { activeSchemeLabel:proposal.schemeLabel } : {}) }
        }))
        return { ...day, exercises }
      }))
      program = { ...program, days }
    }
    return { program, state, week, deload: isDeloadWeek(week, program) }
  }

  /** Switch saved programs without touching training history or their prescriptions. */
  async function activateStoredProgram(programId) {
    return storage.updateAtomically(['programs', 'programState'], async (tx) => {
      const selected = await tx.get('programs', programId)
      if (!selected?.days?.length) throw new Error('Saved program unavailable.')
      const states = await tx.getAll('programState')
      if (states.some((row) => row.active && row.programId === programId)) return selected
      for (const row of states) {
        if (!row.active) continue
        await tx.put('programState', { ...row, active: false })
        const old = await tx.get('programs', row.programId)
        if (old) await tx.put('programs', { ...old, status: 'paused' })
      }
      await tx.put('programs', { ...selected, status: 'active' })
      await tx.put('programState', {
        programId, active: true, startedOn: clock.today(),
        revisionId: selected.currentRevisionId,
      })
      return selected
    })
  }

  /** Build a non-persisting completion-screen proposal for a changed program day. */
  async function templateUpdatePreview(session, templatePlan) {
    if (!session?.programId || !session?.programDayId || session.slotMode || !Array.isArray(templatePlan)) return null
    const program = await storage.get('programs', session.programId)
    return buildTemplateUpdatePreview(program, session.programDayId, templatePlan)
  }

  /**
   * Accept one reviewed template proposal. The active program keeps its id and
   * start date, so its logged GZCL history and current week remain intact.
   */
  async function applyTemplateUpdate(proposal) {
    if (!proposal?.programId || !proposal?.programDayId || !Array.isArray(proposal.nextSlots)) {
      throw new Error('This template update is unavailable.')
    }
    return storage.updateAtomically(['programs','programRevisions','programState'], async (tx) => {
      const current = await tx.get('programs', proposal.programId)
      if (!current) throw new Error('The saved program is no longer available.')
      if (proposal.baseRevisionId && current.currentRevisionId !== proposal.baseRevisionId) {
        throw new Error('This template changed after the workout. Review the current program before updating it.')
      }
      const dayIndex = current.days?.findIndex((day) => day.id === proposal.programDayId) ?? -1
      if (dayIndex < 0) throw new Error('The saved workout day is no longer available.')
      const days = current.days.map((day, index) => index === dayIndex
        ? { ...day, exercises: structuredClone(proposal.nextSlots) }
        : day)
      const revisionNumber = Math.max(1, Number(current.revisionNumber) || 1) + 1
      const next = {
        ...current,
        days,
        source: 'user',
        templateId: current.templateId ?? current.id,
        updatedAt: clock.nowIso(),
        revisionNumber,
        currentRevisionId: revisionIdFor(current.id,revisionNumber),
      }
      const validation = validateProgram(next)
      if (!validation.ok) throw new Error(validation.errors[0] ?? 'The updated template is invalid.')
      await tx.put('programs',next)
      await tx.put('programRevisions',createProgramRevision(next, {
        id:next.currentRevisionId, version:revisionNumber, createdAt:next.updatedAt,
      }))
      const state = await tx.get('programState',current.id)
      if (state) await tx.put('programState',{ ...state, revisionId:next.currentRevisionId })
      return { programId:next.id, programName:next.name,
        dayName:next.days[dayIndex].name ?? next.days[dayIndex].id,
        revisionId:next.currentRevisionId }
    })
  }

  /**
   * Prepares one program slot: history, PR, and the week's prescription.
   * @param {object} slot
   * @param {number} week
   * @param {any} program
   */
  async function prepareSlot(slot, week, program, selectedMethod = null) {
    const exercises = await exerciseMap()
    const exercise = exercises.get(slot.exerciseId)
    const method = methodForExercise(exercise, selectedMethod ?? slot.method ?? null)
    const scoped = methodsForExercise(exercise).length > 1 ? method : null
    const last = await lastPerformance(slot.exerciseId, scoped)
    const record = scoped ? await methodRecord(slot.exerciseId, method) : (await recordMap()).get(slot.exerciseId) ?? null
    let proposal
    if (program.loadPolicy === 'training-pack' && (!selectedMethod || selectedMethod === slot.method)) {
      const history = await trainingPackHistory(storage, clock, program, {...slot, method})
      proposal = trainingPackPrescription(slot, week, program.weeks, history)
    } else {
      proposal = prescribeFromProgram({ slot, week, program, last, exercise }, balance)
    }
    return { exercise, method, last, record, proposal, slot }
  }

  /**
   * Recent sessions for one exercise, for the in-session history button.
   * @param {string} exerciseId
   * @param {number} [limit]
   */
  async function exerciseHistory(exerciseId, limit = 6, method = null) {
    const exercise = method ? await storage.get('exercises', exerciseId) : null
    const logs = (await storage.getAllByIndex('setLogs', 'exerciseId', exerciseId))
      .filter((log) => setUsesMethod(log, exercise, method))
    const sessions = new Map((await storage.getAll('sessions')).map((s) => [s.id, s]))

    /** @type {Map<string, any[]>} */
    const byDate = new Map()
    for (const log of logs) {
      if (log.isWarmup) continue
      const date = sessions.get(log.sessionId)?.date
      if (!date) continue
      if (!byDate.has(date)) byDate.set(date, [])
      byDate.get(date).push(log)
    }
    return [...byDate.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, limit)
      .map(([date, sets]) => ({
        date,
        sets: sets.sort((a, b) => (a.setIndex ?? 0) - (b.setIndex ?? 0)),
        volume: sets.reduce((sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0), 0),
      }))
  }

  /** The guide: weekly hard-set targets, derived from the program itself. */
  async function programGuide() {
    const active = await activeProgram()
    if (!active) return null
    return {
      program: active.program,
      week: active.week,
      deload: active.deload,
      hardSets: weeklyHardSets(active.program, await exerciseMap()),
    }
  }

  /**
   * @param {string|null} routineId
   * @param {{programId?: string|null, programRevisionId?: string|null}} [programContext]
   * @returns {Promise<object>} the open session
   */
  async function startSession(routineId, programContext = null) {
    const session = {
      id: `s_${clock.now()}_${Math.floor(clock.now() % 100000)}`,
      routineId,
      date: clock.today(),
      startedAt: clock.nowIso(),
      endedAt: null,
      ...(programContext?.programId ? { programId: programContext.programId } : {}),
      ...(programContext?.programRevisionId ? { programRevisionId: programContext.programRevisionId } : {}),
    }
    await storage.put('sessions', session)
    return session
  }

  /**
   * @param {object} session
   * @param {object} set
   */
  /** Abort without scoring; do not affect earlier sets in a shared day session. */
  async function abortSession(session, onlySets = []) {
    const all = await storage.getAllByIndex('setLogs', 'sessionId', session.id)
    const ids = new Set(onlySets.map(set => set.id).filter(Boolean))
    // Only log IDs created by the current screen may be removed. A reused
    // daily session can hold already-finished work even outside slot mode.
    const removable = all.filter(set => ids.has(set.id))
    for (const set of removable) await storage.delete('setLogs', set.id)
    const remaining = await storage.getAllByIndex('setLogs', 'sessionId', session.id)
    if (remaining.length === 0) await storage.delete('sessions', session.id)
  }

  async function logSet(session, set) {
    const existing = await storage.getAllByIndex('setLogs', 'sessionId', session.id)
    const log = {
      id: `sl_${session.id}_${existing.length}_${Math.round(clock.now() % 1000000)}`,
      sessionId: session.id,
      exerciseId: set.exerciseId,
      method: set.method ?? null,
      setIndex: set.setIndex ?? existing.length,
      weight: set.weight ?? null,
      reps: set.reps ?? null,
      timeSec: set.timeSec ?? null,
      distance: set.distance ?? null,
      isWarmup: set.isWarmup === true,
      setType: set.setType ?? (set.isWarmup === true ? 'warmup' : 'working'),
      // Set when this exercise stood in for another: the rack was taken, the
      // cable station was busy. Keeping it means history says what was actually
      // done, not what was planned.
      substitutedFor: set.substitutedFor ?? null,
      perSide: set.perSide === true,
      // Which program slot this set completes, so a slot can be finished on any
      // day of the week and still count against the day it was prescribed for.
      programDayId: set.programDayId ?? null,
      slotIndex: set.slotIndex ?? null,
      programId: set.programId ?? session.programId ?? null,
      programRevisionId: set.programRevisionId ?? session.programRevisionId ?? null,
      prescribed: set.prescribed ? slotPrescription(set.prescribed) : null,
      completedAt: clock.nowIso(),
    }
    await storage.put('setLogs', log)
    return log
  }

  /**
   * What training paid today, per attribute.
   *
   * Read back from the sessions themselves rather than recomputed: the awards
   * depend on records and context at the moment of finishing, and re-deriving
   * them later would quietly disagree with the XP the person was actually given.
   */
  async function xpToday() {
    const today = clock.today()
    const sources = {}
    for (const session of await storage.getAll('sessions')) {
      if (session.date !== today) continue
      for (const [source, xp] of Object.entries(session.xpBySource ?? {})) {
        sources[source] = (sources[source] ?? 0) + xp
      }
    }
    return totalsByAttributeFromSources(sources)
  }

  /**
   * Compact training facts for a calendar day.
   *
   * Full sessions carry their elapsed duration. Micro-set sessions can be
   * settled more than once during the day, so their stored duration may only
   * describe the latest settlement. In that case the timestamps across all of
   * the session's sets are the safer floor.
   *
   * @param {string} date
   */
  async function dayTrainingStats(date = clock.today()) {
    const sessions = (await storage.getAll('sessions')).filter((session) => session.date === date)
    if (sessions.length === 0) return { minutes: 0, workingSets: 0, exercises: 0, sessions: 0 }

    const sessionIds = new Set(sessions.map((session) => session.id))
    const logs = (await storage.getAll('setLogs')).filter((log) => sessionIds.has(log.sessionId))
    const work = logs.filter((log) => !log.isWarmup)
    const minutes = sessions.reduce((total, session) => {
      const sessionLogs = logs.filter((log) => log.sessionId === session.id)
      const inferred = timeUnderLoad(sessionLogs.map((log) => log.completedAt), balance)
      const recorded = Number(session.durationMinutes) || 0
      const minutesForSession = session.durationMinutesSource === 'manual'
        ? Math.max(1, recorded)
        : Math.max(recorded, inferred)
      return total + minutesForSession
    }, 0)

    return {
      minutes: Math.round(minutes),
      workingSets: work.length,
      exercises: new Set(work.map((log) => log.exerciseId)).size,
      sessions: new Set(work.map((log) => log.sessionId)).size,
    }
  }

  /** Month calendar and weekly rhythm, derived from completed workout time. */
  async function trainingRhythm() {
    const sessions = (await storage.getAll('sessions')).filter((session) => session.endedAt)
    const logs = await storage.getAll('setLogs')
    const profile = await storage.get('profile', 'profile')
    const minutesByDate = {}
    const setsByDate = {}
    for (const session of sessions) {
      const sessionLogs = logs.filter((log) => log.sessionId === session.id)
      const working = sessionLogs.filter((log) => !log.isWarmup && log.setType !== 'warmup').length
      if (working) setsByDate[session.date] = (setsByDate[session.date] ?? 0) + working
      const inferred = timeUnderLoad(sessionLogs.map((log) => log.completedAt), balance)
      const recorded = Number(session.durationMinutes) || 0
      const minutes = session.durationMinutesSource === 'manual'
        ? Math.max(1, recorded)
        : Math.max(recorded, inferred)
      minutesByDate[session.date] = (minutesByDate[session.date] ?? 0) + minutes
    }
    return {
      minutesByDate,
      setsByDate,
      ...deriveTrainingRhythm(minutesByDate, clock.today(), { awayPeriods: profile?.awayPeriods, setsByDate }),
    }
  }

  /**
   * Correct a completed session's duration without changing its logged work.
   * Manual values intentionally replace the inferred estimate so a forgotten
   * timer can be fixed downward as well as a well-rested session upward.
   *
   * @param {string} sessionId
   * @param {number|string} minutes
   */
  async function adjustSessionDuration(sessionId, minutes) {
    const session = await storage.get('sessions', sessionId)
    if (!session) throw new Error('Session not found')
    if (!session.endedAt) throw new Error('Only completed sessions can be adjusted')
    const parsed = Number(minutes)
    if (!Number.isFinite(parsed)) throw new Error('Duration must be a number')
    const durationMinutes = Math.min(240, Math.max(1, Math.round(parsed)))
    const updated = { ...session, durationMinutes, durationMinutesSource: 'manual' }
    await storage.put('sessions', updated)
    return updated
  }

  /** Correct one measurement and replace its derived record in the same write. */
  async function editLoggedSet(logId, changes) {
    return storage.updateAtomically(['setLogs', 'sessions', 'exercises', 'records', 'profile'], async (tx) => {
      const log = await tx.get('setLogs', logId)
      if (!log) throw new Error('Set not found')
      const session = await tx.get('sessions', log.sessionId)
      if (!session?.endedAt) throw new Error('Only sets in completed workouts can be edited here')
      const exercise = await tx.get('exercises', log.exerciseId)
      const updated = { ...log }
      for (const [field, label] of [['weight', 'Weight'], ['reps', 'Reps'], ['timeSec', 'Seconds'], ['distance', 'Distance'], ['cablePeg', 'Peg']]) {
        if (!Object.hasOwn(changes, field)) continue
        const raw = changes[field]
        const value = raw == null || String(raw).trim() === '' ? null : Number(raw)
        if (value !== null && (!Number.isFinite(value) || value < 0)) throw new Error(label + ' must be a nonnegative number')
        if (['reps', 'cablePeg'].includes(field) && (!Number.isInteger(value) || value < 1)) {
          throw new Error(label + ' must be a positive whole number')
        }
        updated[field] = value
      }
      if (updated.cablePeg !== log.cablePeg) {
        if (!Number.isInteger(log.cablePeg)) throw new Error('This set was logged in pounds')
        const machine = (await tx.get('profile', 'profile'))?.cableMachine
        const profile = log.cableProfile ?? { ...machine, ratio: log.cableRatio ?? machine?.ratio,
          addOnEnabled: log.cableAddOn ?? machine?.addOnEnabled }
        const options = { profile, stacks: log.cableStacks }
        const original = cableLoadForPeg(log.cablePeg, options)
        if (!original || Math.abs(original.total - log.weight) > 1e-6) {
          throw new Error('The original cable setup could not be matched. You can still correct the reps.')
        }
        const load = cableLoadForPeg(updated.cablePeg, options)
        if (!load) throw new Error('Choose a peg within the machine’s range')
        Object.assign(updated, {
          weight: load.total, cableStackWeight: load.stackWeight,
          cablePerHandle: load.perHandle, cableEffectiveTotal: load.total,
        })
      } else if (log.cablePeg != null && updated.weight !== log.weight) {
        throw new Error('Change the selector peg to update this cable weight')
      }
      const measured = [updated.reps, updated.timeSec, updated.distance].some((value) => value > 0)
      if (!measured) throw new Error('Enter a positive rep count, time, or distance')

      const sessions = new Map((await tx.getAll('sessions')).filter((row) => row.endedAt).map((row) => [row.id, row]))
      const logs = (await tx.getAllByIndex('setLogs', 'exerciseId', log.exerciseId))
        .map((row) => row.id === logId ? updated : row)
        .filter((row) => sessions.has(row.sessionId) && row.setType !== 'warmup')
      const bySession = new Map()
      for (const row of logs) {
        const sets = bySession.get(row.sessionId) ?? []
        sets.push(row)
        bySession.set(row.sessionId, sets)
      }
      const chronological = [...bySession].sort(([a], [b]) =>
        sessions.get(a).date.localeCompare(sessions.get(b).date)
        || String(sessions.get(a).startedAt ?? '').localeCompare(String(sessions.get(b).startedAt ?? '')))
      const exercises = new Map([[log.exerciseId, exercise]])
      let records = new Map()
      for (const [id, sets] of chronological) records = applyRecords(records, sets, sessions.get(id).date, exercises)
      const record = records.get(log.exerciseId)
      if (record) {
        // Preserve the physical selector on cable bests that still exist.
        for (const key of ['bestWeight', 'lastPerformance']) {
          const best = record[key]
          const matching = best && logs.find((row) => row.cablePeg != null && !row.isWarmup
            && effectiveLoad(row, exercises) === best.weight && row.reps === best.reps
            && sessions.get(row.sessionId).date === best.date)
          if (matching) Object.assign(best, {
            cablePeg: matching.cablePeg, cablePerHandle: matching.cablePerHandle, cableStacks: matching.cableStacks,
          })
        }
        await tx.put('records', record)
      } else {
        await tx.delete('records', log.exerciseId)
      }
      await tx.put('setLogs', updated)
      return updated
    })
  }

  /** @param {string} sessionId */
  async function setsFor(sessionId) {
    const logs = await storage.getAllByIndex('setLogs', 'sessionId', sessionId)
    return logs.sort((a, b) => (a.setIndex ?? 0) - (b.setIndex ?? 0))
  }

  /**
   * Finishes a session: writes it, awards XP, updates records, and returns
   * everything the post-session screen needs in one object — because docs/05
   * requires that screen to be one screen.
   *
   * Returns `null` when nothing was logged. There is nothing to summarise and
   * nothing was earned, so the caller closes the session silently.
   *
   * @param {object} session
   * @param {{durationMinutes?: number, isFirstOfDay?: boolean, onlySets?: any[], templatePlan?: any[]}} [options]
   * @returns {Promise<object|null>}
   */
  async function finishSession(session, options = {}) {
    // `onlySets` scores just the work being settled now. A day's session is
    // reused by every slot completed that day, so settling it a second time must
    // not re-award the first slot. Without this, completing three slots would
    // pay for the first one three times.
    const sets = options.onlySets ?? await setsFor(session.id)

    // Nothing was logged, so there is no training session here to settle: no XP,
    // and nothing to summarise. `null` tells the caller to close in silence.
    //
    // The record is also removed when it holds nothing at all, because a stored
    // empty session is not inert — it counts toward `sessionsThisWeekBefore` and
    // resets `daysSinceLastSession`, so leaving it behind would inflate the week
    // bonus and swallow a later return bonus. The check is deliberately against
    // the WHOLE session and not `onlySets`: in slot mode the record is the day's
    // and may already carry earlier slots that must not be destroyed.
    if (sets.length === 0) {
      const all = options.onlySets ? await setsFor(session.id) : sets
      if (all.length === 0) await storage.delete('sessions', session.id)
      return null
    }

    const templateUpdate = await templateUpdatePreview(session, options.templatePlan)
    const exercises = await exerciseMap()
    const records = await recordMap()
    const scoringRecords = new Map(records)
    const excludedLogIds = new Set(sets.map((set) => set.id).filter(Boolean))
    const methodsByExercise = new Map()
    for (const set of sets) {
      const exercise = exercises.get(set.exerciseId)
      if (methodsForExercise(exercise).length < 2) continue
      if (!methodsByExercise.has(set.exerciseId)) methodsByExercise.set(set.exerciseId, new Set())
      methodsByExercise.get(set.exerciseId).add(methodForSet(set, exercise))
    }
    for (const [exerciseId, methods] of methodsByExercise) {
      // The session UI prevents mixed methods for one movement. If imported
      // data does contain a mix, keep the canonical fallback rather than guess.
      if (methods.size !== 1) continue
      const previous = await methodRecord(exerciseId, [...methods][0], excludedLogIds)
      if (previous) scoringRecords.set(exerciseId, previous)
      else scoringRecords.delete(exerciseId)
    }

    const endedAt = options.endedAt ?? clock.nowIso()
    // docs/11 F1. Wall-clock from `startedAt` measured the day, not the work:
    // under the micro-set model this record is the DAY's, so a set at seven and
    // another at half past nine read as a two-and-a-half hour session. Duration
    // is the time under load implied by when the sets were actually logged.
    const durationMinutes = options.durationMinutes
      ?? Math.max(1, timeUnderLoad(sets.map((log) => log.completedAt), balance))

    // Context the domain needs but cannot look up for itself.
    const finished = (await storage.getAll('sessions'))
      .filter((s) => s.id !== session.id && s.endedAt)
    const previous = finished
      .map((s) => s.date)
      .filter((date) => date <= session.date)
      .sort()
      .at(-1)
    const thisWeek = weekStart(session.date)
    const sessionsThisWeekBefore = finished.filter((s) => weekStart(s.date) === thisWeek).length
    const profile = await storage.get('profile', 'profile')

    const input = {
      id: session.id,
      routineId: session.routineId,
      durationMinutes,
      sets: sets.map((log) => ({
        exerciseId: log.exerciseId,
        method: log.method ?? null,
        weight: log.weight,
        reps: log.reps,
        timeSec: log.timeSec,
        distance: log.distance,
        isWarmup: log.isWarmup,
      })),
    }
    const context = {
      date: session.date,
      exercises,
      records: scoringRecords,
      daysSinceLastSession: previous ? daysBetween(previous, session.date) : Infinity,
      sessionsThisWeekBefore,
      planTargetSessionsPerWeek: profile?.planTargetSessionsPerWeek ?? 4,
      // Day-level Grit — showing up, coming back, meeting the week — fires once
      // per day, however many slots that day contains. See docs/10.
      isFirstOfDay: options.isFirstOfDay !== false,
    }

    const detected = detectRecords(input.sets, scoringRecords, exercises)
    const awards = awardsForSession(input, context, balance)

    // Load state, apply, persist.
    const stored = await storage.getAll('attributeState')
    const state = createInitialState()
    for (const row of stored) {
      if (state[row.attribute]) {
        state[row.attribute] = { xp: row.xp, level: row.level, lifetimeSources: { ...row.lifetimeSources } }
      }
    }
    const before = Object.fromEntries(ATTRIBUTE_IDS.map((id) => [id, state[id].level]))
    const after = applyAwards(state, awards, balance)

    await storage.putAll('attributeState', ATTRIBUTE_IDS.map((id) => ({
      attribute: id, xp: after[id].xp, level: after[id].level, lifetimeSources: after[id].lifetimeSources,
    })))

    await storage.updateAtomically(['records'], async (tx) => {
      const current = new Map()
      for (const id of new Set(input.sets.map((set) => set.exerciseId))) {
        const record = await tx.get('records', id)
        if (record) current.set(id, record)
      }
      const updatedRecords = applyRecords(current, input.sets, session.date, exercises)
      for (const record of updatedRecords.values()) await tx.put('records', record)
    })

    // What this settlement paid, kept on the session. `docs/11 D` needs "what
    // moved today" and the day log only records the day's own activities; a
    // lifting day would otherwise show an empty strip. Recording what was
    // actually awarded beats recomputing it later from history that has moved
    // on — the same reasoning as `dayLogs.awarded`.
    const paidNow = totalsBySource(awards)
    const xpBySourceTotal = { ...(session.xpBySource ?? {}) }
    for (const [source, xp] of Object.entries(paidNow)) {
      xpBySourceTotal[source] = (xpBySourceTotal[source] ?? 0) + xp
    }

    const completed = {
      ...session,
      endedAt,
      durationMinutes,
      durationMinutesSource: 'measured',
      xpBySource: xpBySourceTotal,
      ...(options.recovered ? { recovered: true } : {}),
    }
    await storage.put('sessions', completed)

    const volumes = volumeByExercise(input.sets, exercises)
    const totalVolume = [...volumes.values()].reduce((sum, v) => sum + v, 0)
    const levels = Object.fromEntries(ATTRIBUTE_IDS.map((id) => [id, after[id].level]))

    const completedSets = workingSets(input.sets)
    // Only sets settled in this finish count. Micro-set sessions may reuse the
    // day's session ID, and older sets must not appear twice in this recap.
    const performed = new Map()
    for (const set of completedSets) {
      const prior = performed.get(set.exerciseId) ?? {
        exerciseId: set.exerciseId,
        name: exercises.get(set.exerciseId)?.name ?? String(set.exerciseId).replace(/_/g, ' '),
        sets: 0, reps: 0,
      }
      prior.sets += 1
      prior.reps += Math.max(0, Number(set.reps) || 0)
      performed.set(set.exerciseId, prior)
    }
    return {
      session: completed,
      durationMinutes,
      setsCompleted: completedSets.length,
      totalReps: completedSets.reduce((sum, set) => sum + (Number(set.reps) || 0), 0),
      totalVolume,
      exerciseBreakdown: [...performed.values()],
      awards,
      xpByAttribute: totalsByAttribute(awards),
      xpBySource: totalsBySource(awards),
      records: detected,
      ...(templateUpdate ? { templateUpdate } : {}),
      levelledUp: ATTRIBUTE_IDS
        .filter((id) => after[id].level > before[id])
        .map((id) => ({ attribute: id, level: after[id].level, tier: tierName(id, after[id].level) })),
      state: after,
      levels,
      rank: rankFromLevels(levels, balance),
      directive: generateDirective(after, dailyRates(after), balance),
    }
  }

  /** Rough recent rate per attribute, for directive nearness. */
  function dailyRates(state) {
    /** @type {Record<string, number>} */
    const rates = {}
    for (const id of ATTRIBUTE_IDS) rates[id] = Math.max(1, state[id].xp / 30)
    return rates
  }

  /**
   * Every working set logged inside the current program week.
   *
   * Completion is derived from this rather than stored, which is what makes the
   * week boundary self-cleaning: ask a different week and outstanding work is
   * simply gone, with nothing to reset and no debt to carry.
   */
  async function currentWeekLogs() {
    const active = await activeProgram()
    if (!active) return { active: null, logs: [] }
    const sessions = new Map((await storage.getAll('sessions')).map((s) => [s.id, s]))
    const today = clock.today()
    const logs = (await storage.getAll('setLogs')).filter((log) => {
      const date = sessions.get(log.sessionId)?.date
      if (!date) return false
      if (active.program.weekStartsOn === 'sunday') {
        const sunday = (key) => weekStart(new Date(Date.parse(key) + 86400000).toISOString().slice(0, 10))
        return date >= active.state.startedOn && sunday(date) === sunday(today)
          && (log.programId ?? sessions.get(log.sessionId)?.programId) === active.program.id
      }
      return isInSameProgramWeek(active.state.startedOn, date, today, daysBetween)
    })
    return { active, logs, sessions }
  }

  /** Today's prescribed slots, as tasks. */
  async function todayTasks() {
    const { active, logs } = await currentWeekLogs()
    if (!active) return null
    const weekday = new Date(`${clock.today()}T00:00:00`).getDay()
    const names = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    const day = active.program.days.find((d) => d.id === names[weekday])
      ?? (active.program.weekStartsOn !== 'sunday'
        && active.program.days.find((d) => dayTasks(d, logs).some((t) => !t.done && !t.slot.optional)))
    if (!day && active.program.weekStartsOn === 'sunday') return { ...active, day: null, tasks: [] }
    const selected = day || active.program.days[0]
    return { ...active, day: selected, tasks: dayTasks(selected, logs) }
  }

  /** The whole week: prescribed, done, remaining, and hard sets against target. */
  async function weekStatus() {
    const { active, logs, sessions } = await currentWeekLogs()
    if (!active) return null
    const targets = await exerciseFrequencyTargets()
    const daysByExercise = new Map()
    for (const log of logs) {
      if (log.isWarmup) continue
      const date = sessions.get(log.sessionId)?.date
      if (!date) continue
      if (!daysByExercise.has(log.exerciseId)) daysByExercise.set(log.exerciseId, new Set())
      daysByExercise.get(log.exerciseId).add(date)
    }
    return {
      ...active,
      week: weekTasks(active.program, logs),
      hardSets: weeklyHardSetsCompleted(logs, await exerciseMap(), active.program.weeklyTargets ?? {}),
      exerciseFrequencyTargets: targets,
      exerciseFrequencyDone: Object.fromEntries([...daysByExercise].map(([id, days]) => [id, days.size])),
    }
  }

  /**
   * Today's session, opened if it does not exist yet.
   *
   * Every slot completed on a given day shares one session record: that is what
   * makes a day of micro sets one training day rather than five.
   *
   * @returns {Promise<{session: any, isFirstOfDay: boolean}>}
   */
  /**
   * Settles sessions that hold logged sets but were never finished — closed by
   * Cancel, or orphaned when the app restarted mid-workout. Checked sets are
   * canonical the moment they are logged; an open session only hides them from
   * history, the score and the calendar. Nothing is invented: the session ends
   * at its last logged set, on its own date. Empty sessions from earlier days
   * are removed, as finishing them would. The workout currently on screen is
   * left alone.
   *
   * @param {{keepSessionId?: string|null}} [options]
   */
  async function settleOpenSessions({ keepSessionId = null } = {}) {
    const today = clock.today()
    const open = (await storage.getAll('sessions'))
      .filter((s) => !s.endedAt && s.id !== keepSessionId)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.startedAt).localeCompare(String(b.startedAt)))
    const settled = [], removed = []
    for (const session of open) {
      const sets = await setsFor(session.id)
      if (sets.length === 0) {
        if (session.date < today) { await storage.delete('sessions', session.id); removed.push(session.id) }
        continue
      }
      const last = sets.map((set) => set.completedAt).filter(Boolean).sort().at(-1) ?? session.startedAt ?? null
      const earlierThatDay = (await storage.getAll('sessions'))
        .some((s) => s.id !== session.id && s.date === session.date && s.endedAt)
      await finishSession(session, { endedAt: last ?? undefined, recovered: true, isFirstOfDay: !earlierThatDay })
      settled.push(session.id)
    }
    return { settled, removed }
  }

  async function openDaySession(programContext = null) {
    const today = clock.today()
    const existing = (await storage.getAll('sessions')).find((s) => s.date === today)
    return { session: existing ?? await startSession(null, programContext), isFirstOfDay: !existing }
  }

  /**
   * Completes one slot on its own — no routine, no session ceremony.
   *
   * Work still lands in a session record, because that is where set logs live,
   * but the session is the DAY's, reused by every slot completed that day. That
   * is what makes a day of micro sets count once as a training day rather than
   * five times, while every set still scores exactly what it would have scored
   * inside a block. The path does not change the reward.
   *
   * @param {{dayId: string, slotIndex: number, exerciseId: string}} slot
   * @param {any[]} sets
   * @param {{durationMinutes?: number}} [options]
   */
  async function completeSlot(slot, sets, options = {}) {
    const active = await activeProgram()
    const plannedSlot = active?.program?.days
      ?.find((day) => day.id === slot.dayId)?.exercises?.[slot.slotIndex] ?? slot
    const programContext = active
      ? {
          programId: active.program.id,
          programRevisionId: active.state.revisionId ?? active.program.currentRevisionId ?? null,
        }
      : null
    const { session, isFirstOfDay } = await openDaySession(programContext)
    /** The written records, which carry the timestamps duration is measured from. */
    const logs = []
    for (const [index, set] of sets.entries()) {
      logs.push(await logSet(session, {
        ...set,
        exerciseId: slot.exerciseId,
        programDayId: slot.dayId,
        slotIndex: slot.slotIndex,
        programId: programContext?.programId ?? null,
        programRevisionId: programContext?.programRevisionId ?? null,
        prescribed: slotPrescription({
          dayId: slot.dayId,
          slotIndex: slot.slotIndex,
          ...plannedSlot,
        }),
        setIndex: index,
      }))
    }
    return finishSession(session, {
      // No duration is passed: the sets carry their own timestamps and
      // `timeUnderLoad` is a better answer than any guess made here.
      ...(options.durationMinutes ? { durationMinutes: options.durationMinutes } : {}),
      isFirstOfDay,
      onlySets: logs,
    })
  }

  return {
    exerciseMap, recordMap, lastPerformance, methodPerformance, prepareExercise, weightPrWarning,
    async createExercise(input) {
      const existing = await exerciseMap()
      let suffix = 0
      const base = `custom-${clock.nowIso()}`
      let id = base
      while (existing.has(id)) id = `${base}-${++suffix}`
      const exercise = customExercise(input, id)
      if ([...existing.values()].some((entry) => entry.name.trim().toLowerCase() === exercise.name.toLowerCase())) {
        throw new Error('An exercise with that name already exists. Choose it from the library or use a distinct name.')
      }
      await storage.put('exercises', exercise)
      return exercise
    },
    activeProgram, activateStoredProgram, prepareSlot, exerciseHistory, programGuide, exerciseFrequencyTargets, setExerciseFrequencyTarget,
    templateUpdatePreview, applyTemplateUpdate,
    awayPeriods, addAwayPeriod, removeAwayPeriod,
    todayTasks, weekStatus, completeSlot, currentWeekLogs, openDaySession, xpToday, dayTrainingStats, trainingRhythm,
    startSession, logSet, setsFor, finishSession, abortSession, adjustSessionDuration, editLoggedSet, settleOpenSessions,
    /** Removing a logged set, for the mistake that is currently unfixable. */
    async removeSet(logId) { await storage.delete('setLogs', logId) },
    async attributeSummary() {
      const stored = await storage.getAll('attributeState')
      return ATTRIBUTE_IDS.map((id) => {
        const row = stored.find((r) => r.attribute === id)
        const xp = row?.xp ?? 0
        return {
          attribute: id, xp, level: levelFromXp(xp, balance),
          tier: tierName(id, levelFromXp(xp, balance)),
          progress: levelProgress(xp, balance),
          lifetimeSources: row?.lifetimeSources ?? {},
        }
      })
    },
  }
}
