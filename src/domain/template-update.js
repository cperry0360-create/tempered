/**
 * Post-workout template review.
 *
 * A live workout is allowed to drift from its saved program day: movements can
 * be added, removed, swapped, or reordered.  This module turns that ephemeral
 * plan into a reviewable proposal.  Nothing is persisted until the user
 * explicitly accepts the proposal on the completion screen.
 */

const copy = (value) => JSON.parse(JSON.stringify(value))

function finite(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

function workingSets(entry) {
  const sets = Array.isArray(entry?.sets) ? entry.sets : []
  const working = sets.filter((set) => (set?.setType ?? 'working') === 'working')
  return working.length ? working : sets.filter((set) => set?.setType !== 'warmup')
}

function performedWorkingSets(entry) {
  const performed = workingSets(entry).filter((set) => set?.logged === true)
  return performed.length ? performed : workingSets(entry)
}

function slotFromAddedEntry(entry, trainingPack) {
  const sets = performedWorkingSets(entry)
  const reps = sets.map((set) => Number(set?.reps)).filter((value) => Number.isFinite(value) && value > 0)
  const weights = sets.map((set) => Number(set?.weight)).filter((value) => Number.isFinite(value) && value >= 0)
  const rest = Math.max(30, Math.round(Number(entry?.restSec) || 90))
  const count = Math.max(1, sets.length || 3)
  const target = reps.length ? Math.max(...reps) : 10
  const slot = {
    exerciseId: entry.exerciseId,
    name: entry.name || entry.exerciseId,
    sets: count,
    repMin: reps.length ? Math.min(...reps) : target,
    repMax: target,
    restSec: [rest, rest],
    loadStep: 5,
    ...(weights.length ? { weight: weights.at(-1) } : {}),
    ...(entry.method ? { method: entry.method } : {}),
    ...(sets.some((set) => set?.perSide === true) ? { perSide: true } : {}),
  }
  if (trainingPack) {
    slot.tier = 'accessory'
    slot.schemeLabel = `Accessory · ${count}×${slot.repMin}${slot.repMax === slot.repMin ? '' : '–' + slot.repMax}`
    slot.cue = 'Use controlled reps and leave 1–2 clean reps in reserve. Add reps before load.'
  }
  return slot
}

function slotFromEntry(entry, originalSlots, trainingPack) {
  const index = Number.isInteger(entry?.sourceSlotIndex) ? entry.sourceSlotIndex : null
  const original = index === null ? null : originalSlots[index]
  if (!original) return slotFromAddedEntry(entry, trainingPack)
  if (entry.exerciseId === original.exerciseId && (!entry.method || entry.method === original.method)) {
    return copy(original)
  }

  const performed = performedWorkingSets(entry)
  const lastWeight = performed.map((set) => set?.weight).filter(finite).at(-1)
  return {
    ...copy(original),
    exerciseId: entry.exerciseId,
    name: entry.name || entry.exerciseId,
    ...(entry.method ? { method: entry.method } : {}),
    ...(finite(lastWeight) ? { weight: lastWeight } : {}),
  }
}

function label(entry, fallback) {
  return entry?.name || fallback?.name || entry?.exerciseId || fallback?.exerciseId || 'Exercise'
}

/**
 * Compare the final live plan with one saved program day.
 *
 * @param {object} program
 * @param {string} dayId
 * @param {{exerciseId:string,name?:string,method?:string,sourceSlotIndex?:number|null,restSec?:number,sets?:object[]}[]} entries
 * @returns {object|null} null when the movement template did not change
 */
export function buildTemplateUpdatePreview(program, dayId, entries = []) {
  const day = program?.days?.find((candidate) => candidate.id === dayId)
  if (!day || !Array.isArray(day.exercises) || !Array.isArray(entries)) return null
  const original = day.exercises
  const nextEntries = entries.filter((entry) => entry?.exerciseId)
  const nextSlots = nextEntries.map((entry) => slotFromEntry(entry, original, program.loadPolicy === 'training-pack'))
  const usedOriginal = new Set(nextEntries
    .map((entry) => Number.isInteger(entry.sourceSlotIndex) ? entry.sourceSlotIndex : null)
    .filter((index) => index !== null && index >= 0 && index < original.length))
  const changes = []

  for (const [index, entry] of nextEntries.entries()) {
    const source = Number.isInteger(entry.sourceSlotIndex) ? entry.sourceSlotIndex : null
    if (source === null || source < 0 || source >= original.length) {
      changes.push({ type: 'added', name: label(entry), position: index, sets: nextSlots[index].sets })
      continue
    }
    const before = original[source]
    if (before.exerciseId !== entry.exerciseId) {
      changes.push({ type: 'replaced', from: label(null, before), to: label(entry), position: index })
    } else if (entry.method && before.method && entry.method !== before.method) {
      changes.push({ type: 'method', name: label(entry, before), from: before.method, to: entry.method })
    }
  }

  for (const [index, slot] of original.entries()) {
    if (!usedOriginal.has(index)) changes.push({ type: 'removed', name: label(null, slot), position: index })
  }

  const survivingOrder = nextEntries
    .map((entry) => Number.isInteger(entry.sourceSlotIndex) ? entry.sourceSlotIndex : null)
    .filter((index) => index !== null && index >= 0 && index < original.length
      && nextEntries.find((entry) => entry.sourceSlotIndex === index)?.exerciseId === original[index].exerciseId)
  const sortedOrder = [...survivingOrder].sort((a, b) => a - b)
  if (survivingOrder.some((value, index) => value !== sortedOrder[index])) {
    changes.push({ type: 'reordered', order: nextSlots.map((slot) => slot.name || slot.exerciseId) })
  }

  if (changes.length === 0) return null
  return {
    programId: program.id,
    programName: program.name,
    programDayId: day.id,
    dayName: day.name || day.id,
    baseRevisionId: program.currentRevisionId ?? null,
    baseRevisionNumber: program.revisionNumber ?? 1,
    changes,
    nextSlots,
  }
}

