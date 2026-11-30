import { test } from 'node:test'
import assert from 'node:assert/strict'
import { prescribeGzcl } from './gzcl-progression.js'

const performance = (weight, reps) => ({ sets: reps.map((value) => ({ weight, reps: value })) })

test('T1 begins at the supplied floor and advances after completing base volume', () => {
  const slot = { tier:'t1', weight:100, loadStep:5, plusCap:5 }
  const opening = prescribeGzcl(slot, [])
  assert.equal(opening.schemeLabel, 'T1 · 5×3, final set 3–5')
  assert.deepEqual(opening.sets.map(set => [set.weight,set.reps]), Array(5).fill([100,3]))
  assert.match(opening.reason, /opening floor/i)

  const advanced = prescribeGzcl(slot, [performance(100,[3,3,3,3,5])])
  assert.equal(advanced.sets.length, 5)
  assert.equal(advanced.sets[0].weight, 105)
  assert.equal(advanced.isIncrease, true)
})

test('T1 keeps the load while moving through 6×2 and 10×1 after missed base volume', () => {
  const slot = { tier:'t1', weight:100, loadStep:5, plusCap:5 }
  const sixes = prescribeGzcl(slot, [performance(100,[3,3,3,2,2])])
  assert.equal(sixes.schemeLabel, 'T1 · 6×2, final set 2–5')
  assert.deepEqual(sixes.sets.map(set => set.weight), Array(6).fill(100))
  assert.deepEqual(sixes.sets.map(set => set.reps), Array(6).fill(2))

  const singles = prescribeGzcl(slot, [
    performance(100,[3,3,3,2,2]),
    performance(100,[2,2,2,2,1,1]),
  ])
  assert.equal(singles.schemeLabel, 'T1 · 10×1, final set 1–5')
  assert.equal(singles.sets.length, 10)
  assert.deepEqual(singles.sets.map(set => set.weight), Array(10).fill(100))
})

test('T1 reset asks for a clean 5RM and restarts at 85 percent', () => {
  const slot = { tier:'t1', weight:100, loadStep:5, plusCap:5 }
  const misses = [
    performance(100,[3,3,3,2,2]),
    performance(100,[2,2,2,2,1,1]),
    performance(100,[1,1,1,1,1,1,1,1,0,0]),
  ]
  const testDay = prescribeGzcl(slot, misses)
  assert.equal(testDay.schemeLabel, 'T1 reset · establish a clean 5RM')
  assert.equal(testDay.sets.length, 1)
  assert.equal(testDay.sets[0].weight, null)
  assert.match(testDay.reason, /2–3 days/i)

  const restarted = prescribeGzcl(slot, [...misses, performance(125,[5])])
  assert.equal(restarted.schemeLabel, 'T1 · 5×3, final set 3–5')
  assert.equal(restarted.sets[0].weight, 105)
  assert.match(restarted.reason, /85%/)
})

test('T2 follows 3×10, 3×8, 3×6 and its documented reset', () => {
  const slot = { tier:'t2', weight:120, loadStep:5, resetStep:15 }
  assert.equal(prescribeGzcl(slot, []).schemeLabel, 'T2 · 3×10')
  assert.equal(prescribeGzcl(slot, [performance(120,[10,10,10])]).sets[0].weight, 125)

  const eights = prescribeGzcl(slot, [performance(120,[10,10,9])])
  assert.equal(eights.schemeLabel, 'T2 · 3×8')
  assert.equal(eights.sets[0].weight, 120)

  const sixes = prescribeGzcl(slot, [performance(120,[10,10,9]),performance(120,[8,8,7])])
  assert.equal(sixes.schemeLabel, 'T2 · 3×6')

  const reset = prescribeGzcl(slot, [
    performance(120,[10,10,9]),performance(120,[8,8,7]),performance(120,[6,6,5]),
  ])
  assert.equal(reset.schemeLabel, 'T2 · 3×10')
  assert.equal(reset.sets[0].weight, 135)
  assert.match(reset.reason, /new cycle/i)
})

test('T2 treats the first actually logged load as the calibration-cycle opening', () => {
  const slot = { tier:'t2', weight:120, loadStep:5, resetStep:15 }
  const reset = prescribeGzcl(slot, [
    performance(125,[10,10,9]),performance(125,[8,8,7]),performance(125,[6,6,5]),
  ])
  assert.equal(reset.sets[0].weight,140)
})

test('T3 holds until two sets reach 15 and the final plus set reaches 25', () => {
  const slot = { tier:'t3', weight:95, loadStep:5 }
  const opening = prescribeGzcl(slot, [])
  assert.equal(opening.schemeLabel, 'T3 · 3×15, final set 15–25')
  assert.deepEqual(opening.sets.map(set => set.reps), [15,15,15])

  const held = prescribeGzcl(slot, [performance(95,[15,15,20])])
  assert.equal(held.sets[0].weight, 95)
  assert.equal(held.isIncrease, false)
  const advanced = prescribeGzcl(slot, [performance(95,[15,15,25])])
  assert.equal(advanced.sets[0].weight, 100)
  assert.equal(advanced.isIncrease, true)
})

test('an incomplete exposure repeats the same phase instead of counting as a miss', () => {
  const t1 = prescribeGzcl({ tier:'t1', weight:100, loadStep:5, plusCap:5 }, [performance(110,[3,3])])
  assert.equal(t1.schemeLabel, 'T1 · 5×3, final set 3–5')
  assert.equal(t1.sets[0].weight, 110)
  assert.match(t1.reason, /incomplete/i)
})

test('first-session ascending calibration selects conservative fixed working loads', () => {
  const ordinary = prescribeGzcl({ tier:'t1', weight:100, loadStep:5, plusCap:5 }, [
    performance(105,[3,3,3,3,3]),
  ])
  const calibratedT1 = prescribeGzcl({ tier:'t1', weight:100, loadStep:5, plusCap:5 }, [{ sets:[
    {weight:105,reps:3},{weight:115,reps:3},{weight:120,reps:3},{weight:125,reps:3},{weight:130,reps:3},
  ] }])
  const calibratedT2 = prescribeGzcl({ tier:'t2', weight:120, loadStep:5, resetStep:15 }, [{ sets:[
    {weight:105,reps:10},{weight:110,reps:10},{weight:115,reps:10},
  ] }])
  const calibratedT3 = prescribeGzcl({ tier:'t3', weight:95, loadStep:5 }, [{ sets:[
    {weight:90,reps:15},{weight:95,reps:15},{weight:100,reps:12},
  ] }])

  assert.equal(ordinary.sets[0].weight,110, 'a fixed successful exposure still advances normally')
  assert.equal(calibratedT1.sets[0].weight,120)
  assert.equal(calibratedT2.sets[0].weight,110)
  assert.equal(calibratedT3.sets[0].weight,90)
  for (const result of [calibratedT1,calibratedT2,calibratedT3]) {
    assert.match(result.reason,/ascending calibration/i)
    assert.equal(new Set(result.sets.map(set => set.weight)).size,1)
  }
})
