/**
 * Pure GZCLP progression for imported training plans.
 *
 * The original progression is performance based rather than calendar based:
 * T1 changes rep schemes after missed base volume, T2 changes from tens to
 * eights to sixes, and T3 earns load with the final plus set. Warm-ups are
 * removed before these performances reach this module.
 */

const T1 = Object.freeze([
  { sets:5, reps:3 },
  { sets:6, reps:2 },
  { sets:10, reps:1 },
])
const T2 = Object.freeze([10,8,6])

function finite(value) { return typeof value === 'number' && Number.isFinite(value) }

function workSets(performance) {
  return Array.isArray(performance?.sets)
    ? performance.sets.filter(set => finite(set?.reps))
    : []
}

function observedWeight(sets, fallback = null) {
  return sets.find(set => finite(set.weight))?.weight ?? fallback
}

function completeAtFixedLoad(sets, count, reps, weight) {
  if (sets.length < count || !finite(weight)) return { complete:false, success:false }
  const work = sets.slice(0,count)
  const fixed = work.every(set => finite(set.weight) && Math.abs(set.weight - weight) < 0.01)
  return { complete:fixed, success:fixed && work.every(set => set.reps >= reps) }
}

function roundedDown(value, step) {
  if (!(step > 0)) return Math.round(value * 2) / 2
  return Math.floor((value + 1e-9) / step) * step
}

/**
 * The first exposure may deliberately pyramid while the lifter finds a real
 * working load. Pick the lower median of the sets that met the base rep target:
 * it is anchored in completed work without pretending the top test set could
 * already be repeated for every prescribed set.
 */
function calibrationWeight(sets, reps, step) {
  const loaded = sets.filter(set => finite(set?.weight) && set.weight > 0)
  if (loaded.length < 2 || new Set(loaded.map(set => set.weight)).size < 2) return null
  const successful = loaded.filter(set => set.reps >= reps).map(set => set.weight).sort((a,b) => a-b)
  if (successful.length < 2) return null
  return roundedDown(successful[Math.floor((successful.length - 1) / 2)],step)
}

function proposalSets(count, weight, reps, perSide) {
  return Array.from({ length:count }, () => ({ weight, reps, perSide:perSide === true }))
}

function t1Prescription(slot, performances) {
  const step = slot.loadStep ?? 5
  const cap = Math.max(3,slot.plusCap ?? 5)
  let stage = 0
  let weight = slot.weight ?? null
  let awaitingFiveRm = false
  let event = 'opening'
  let isIncrease = false

  for (const [performanceIndex,performance] of performances.entries()) {
    const sets = workSets(performance)
    if (awaitingFiveRm) {
      const cleanFive = sets
        .filter(set => set.reps >= 5 && finite(set.weight) && set.weight > 0)
        .sort((a,b) => b.weight - a.weight)[0]
      if (!cleanFive) {
        event = 'reset-incomplete'
        continue
      }
      weight = roundedDown(cleanFive.weight * 0.85,step)
      stage = 0
      awaitingFiveRm = false
      event = 'reset-complete'
      isIncrease = false
      continue
    }

    const phase = T1[stage]
    const calibrated = performanceIndex === 0 && stage === 0
      ? calibrationWeight(sets,phase.reps,step) : null
    if (finite(calibrated)) {
      weight = calibrated
      event = 'calibration'
      isIncrease = false
      continue
    }
    const observed = observedWeight(sets,weight)
    const result = completeAtFixedLoad(sets,phase.sets,phase.reps,observed)
    if (!result.complete) {
      weight = observed
      event = 'incomplete'
      isIncrease = false
      continue
    }
    weight = observed
    if (result.success) {
      weight += step
      event = 'advance'
      isIncrease = true
    } else if (stage < T1.length - 1) {
      stage++
      event = 'phase-change'
      isIncrease = false
    } else {
      awaitingFiveRm = true
      event = 'reset-test'
      isIncrease = false
    }
  }

  if (awaitingFiveRm) {
    return {
      sets:proposalSets(1,null,5,slot.perSide),
      schemeLabel:'T1 reset · establish a clean 5RM',
      reason:'T1 base volume was missed at 10×1. Rest 2–3 days, warm up in the rack with safeties, then enter the heaviest clean set of 5 you can complete without a grinder. The original GZCLP rule restarts 5×3 at 85% of that load.',
      isIncrease:false,
      deload:false,
      resetRequired:true,
    }
  }

  const phase = T1[stage]
  const schemeLabel = `T1 · ${phase.sets}×${phase.reps}, final set ${phase.reps}–${cap}`
  const action = `Use one load for all ${phase.sets} work sets. Sets 1–${phase.sets - 1} are ${phase.reps} rep${phase.reps === 1 ? '' : 's'}; the final set is a plus set capped at ${cap} clean reps. Stop with 1–2 reps in reserve.`
  const reasons = {
    opening:`Start at the ${weight} lb opening floor. ${action}`,
    advance:`Base volume was completed, so add ${step} lb to ${weight} lb. ${action}`,
    'phase-change':`Base volume was missed, so keep ${weight} lb and move to ${phase.sets}×${phase.reps}+. ${action}`,
    incomplete:`The prior exposure was incomplete, so repeat ${schemeLabel.replace('T1 · ','')} at ${weight} lb. ${action}`,
    calibration:`Week 1 ascending calibration found a repeatable ${weight} lb starting load. ${action}`,
    'reset-complete':`The clean 5RM was recorded. Restart 5×3 at 85% rounded down to ${weight} lb. ${action}`,
    'reset-incomplete':`No clean 5RM was recorded. Repeat the reset test after you are recovered; enter the final successful 5-rep load.`,
  }
  return { sets:proposalSets(phase.sets,weight,phase.reps,slot.perSide), schemeLabel,
    reason:reasons[event] ?? reasons.opening, isIncrease, deload:false }
}

function t2Prescription(slot, performances) {
  const step = slot.loadStep ?? 5
  const resetStep = slot.resetStep ?? 15
  let stage = 0
  let cycleOpening = slot.weight ?? null
  let cycleHasExposure = false
  let weight = cycleOpening
  let event = 'opening'
  let isIncrease = false

  for (const [performanceIndex,performance] of performances.entries()) {
    const sets = workSets(performance)
    const calibrated = performanceIndex === 0 && stage === 0
      ? calibrationWeight(sets,T2[stage],step) : null
    if (finite(calibrated)) {
      cycleOpening = calibrated
      cycleHasExposure = true
      weight = calibrated
      event = 'calibration'
      isIncrease = false
      continue
    }
    const observed = observedWeight(sets,weight)
    if (!cycleHasExposure && stage === 0 && finite(observed)) {
      cycleOpening = observed
      cycleHasExposure = true
    }
    const result = completeAtFixedLoad(sets,3,T2[stage],observed)
    if (!result.complete) {
      weight = observed
      event = 'incomplete'
      isIncrease = false
      continue
    }
    weight = observed
    if (result.success) {
      weight += step
      event = 'advance'
      isIncrease = true
    } else if (stage < T2.length - 1) {
      stage++
      event = 'phase-change'
      isIncrease = false
    } else {
      stage = 0
      cycleOpening = (cycleOpening ?? observed) + resetStep
      weight = cycleOpening
      cycleHasExposure = false
      event = 'reset'
      isIncrease = false
    }
  }

  const reps = T2[stage]
  const schemeLabel = `T2 · 3×${reps}`
  const action = `Use the same load for all 3 sets, rest 2–3 minutes, and complete all ${3 * reps} clean reps.`
  const reasons = {
    opening:`Start at the ${weight} lb opening floor. ${action}`,
    advance:`All 3 sets were completed, so add ${step} lb to ${weight} lb and repeat ${schemeLabel.replace('T2 · ','')}. ${action}`,
    'phase-change':`The prior base volume was missed. Keep ${weight} lb and use ${schemeLabel.replace('T2 · ','')}. ${action}`,
    incomplete:`The prior exposure was incomplete, so repeat ${schemeLabel.replace('T2 · ','')} at ${weight} lb. ${action}`,
    calibration:`Week 1 ascending calibration found a repeatable ${weight} lb starting load. ${action}`,
    reset:`The 3×6 base was missed. Begin a new cycle at ${weight} lb with 3×10, ${resetStep} lb above the prior cycle's opening load. ${action}`,
  }
  return { sets:proposalSets(3,weight,reps,slot.perSide), schemeLabel,
    reason:reasons[event] ?? reasons.opening, isIncrease, deload:false }
}

function t3Prescription(slot, performances) {
  const step = slot.loadStep ?? 5
  let weight = slot.weight ?? null
  let event = 'opening'
  let isIncrease = false

  for (const [performanceIndex,performance] of performances.entries()) {
    const sets = workSets(performance)
    const calibrated = performanceIndex === 0 ? calibrationWeight(sets,15,step) : null
    if (finite(calibrated)) {
      weight = calibrated
      event = 'calibration'
      isIncrease = false
      continue
    }
    const observed = observedWeight(sets,weight)
    if (sets.length < 3 || !finite(observed)
      || !sets.slice(0,3).every(set => finite(set.weight) && Math.abs(set.weight - observed) < 0.01)) {
      weight = observed
      event = 'incomplete'
      isIncrease = false
      continue
    }
    weight = observed
    if (sets[0].reps >= 15 && sets[1].reps >= 15 && sets[2].reps >= 25) {
      weight += step
      event = 'advance'
      isIncrease = true
    } else {
      event = 'hold'
      isIncrease = false
    }
  }

  const schemeLabel = 'T3 · 3×15, final set 15–25'
  const action = 'Do 15 clean reps on sets 1 and 2. Set 3 is a plus set: stop with 1–2 reps in reserve and never exceed 25. Rest 60–90 seconds.'
  const reasons = {
    opening:`Start at the ${weight} lb opening floor. ${action}`,
    advance:`The final set reached 25 after two sets of 15, so add ${step} lb to ${weight} lb. ${action}`,
    hold:`Keep ${weight} lb until the first two sets reach 15 and the final set reaches 25. ${action}`,
    incomplete:`The prior exposure was incomplete, so repeat ${weight} lb. ${action}`,
    calibration:`Week 1 ascending calibration found a repeatable ${weight} lb starting load. ${action}`,
  }
  return { sets:proposalSets(3,weight,15,slot.perSide), schemeLabel,
    reason:reasons[event] ?? reasons.opening, isIncrease, deload:false }
}

/**
 * @param {{tier:'t1'|'t2'|'t3', weight?:number|null, loadStep?:number, resetStep?:number,
 *          plusCap?:number, perSide?:boolean}} slot
 * @param {{sets:{weight?:number|null,reps?:number|null}[]}[]} performances chronological completed exposures
 */
export function prescribeGzcl(slot, performances = []) {
  const history = Array.isArray(performances) ? performances : []
  if (slot?.tier === 't1') return t1Prescription(slot,history)
  if (slot?.tier === 't2') return t2Prescription(slot,history)
  if (slot?.tier === 't3') return t3Prescription(slot,history)
  throw new Error('Unknown GZCLP tier.')
}
