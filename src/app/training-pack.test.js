import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createMemoryStorage } from '../adapters/storage/memory-storage.js'
import { importTrainingPack, trainingPackHistory, trainingPackPrescription } from './training-pack.js'
import { programForWeek, isDeloadWeek } from '../domain/programs.js'
import { bikeProtocol, bikePhase } from '../domain/bike-protocol.js'

const seedSlot = { exerciseId: 'move', name: 'Cable movement', sets: 3, repMin: 8, repMax: 12, weight: 25, loadStep: 5, benchmark: true }
const pack = { kind: 'lfms-training-plan', version: 1, program: { id: 'local-plan-example', name: 'Example', weeks: 6,
  days: [{ id: 'monday', weekday: 'Monday', name: 'A', exercises: [seedSlot] }] },
  extras: [{ id: 'ride', name: 'Accessories and bike', bike: 'intervals', exercises: [seedSlot] }] }
async function fresh() {
  const db = createMemoryStorage()
  await db.open()
  await db.put('exercises', { id: 'move', name: 'Cable movement', variant: 'Cable', unit: 'lbs' })
  await db.put('sessions', { id: 'history', date: '2026-10-01' })
  await db.put('programState', { programId: 'previous', active: true })
  return db
}
test('plan file installs additively, validates references, separates extras, and is idempotent', async () => {
  const db = await fresh()
  const p = await importTrainingPack(db, pack)
  assert.equal(p.days.length, 1)
  assert.equal(p.days[0].exercises[0].weight, 25)
  assert.equal((await db.getAll('routines'))[0].bike, 'intervals')
  assert.equal((await db.get('programState', 'previous')).active, true)
  assert.ok(await db.get('sessions', 'history'))
  await db.put('programs', { ...p, name: 'Edited locally' })
  assert.equal((await importTrainingPack(db, pack)).name, 'Edited locally')
  assert.equal((await db.getAll('programRevisions')).length, 1)
  const invalid = structuredClone(pack)
  invalid.program.id = 'local-plan-invalid'
  invalid.extras[0].exercises[0].exerciseId = 'missing'
  await assert.rejects(importTrainingPack(db, invalid))
  assert.equal(await db.get('programs', invalid.program.id), undefined)
})
test('opening weights, real baseline retest and one achievable rep at a time', () => {
  const entered = (a) => a.map(([weight,reps]) => ({weight,reps}))
  const last = entered([[25,10],[25,9],[25,8]])
  const baseline = {weight:20,reps:10}
  assert.deepEqual(trainingPackPrescription(seedSlot, 1, 6, {last:[],first:null}).sets.map(s=>s.weight), [25,25,25])
  assert.deepEqual(trainingPackPrescription(seedSlot, 3, 6, {last,first:baseline}).sets.map(s=>s.reps), [11,9,8])
  assert.equal(trainingPackPrescription(seedSlot, 3, 6, {last:entered([[25,12],[25,12],[25,12]]),first:baseline}).sets[0].weight,30)
  assert.equal(trainingPackPrescription(seedSlot, 3, 6, {last:entered([[25,12],[20,12],[20,12]]),first:baseline}).sets[0].weight,20)
  const repeat = trainingPackPrescription(seedSlot, 6, 6, {last,first:baseline})
  assert.equal(repeat.sets[0].weight,20)
  assert.match(repeat.reason,/10 reps/)
  const p={...pack.program, loadPolicy:'training-pack', rampWeekOne:true}
  assert.equal(programForWeek(p,1).days[0].exercises[0].sets,2)
  assert.equal(programForWeek(p,3).days[0].exercises[0].sets,3)
  assert.equal(isDeloadWeek(6,p),false)
})
test('GZCLP slots keep full opening volume and expose the active scheme', () => {
  const slot={ exerciseId:'move', name:'Main lift', sets:5, repMin:3, repMax:5,
    weight:100, loadStep:5, restSec:[180,240], tier:'t1', plusCap:5 }
  const p={...pack.program, loadPolicy:'training-pack', days:[{id:'monday',weekday:'Monday',name:'A',exercises:[slot]}]}
  assert.equal(programForWeek(p,1).days[0].exercises[0].sets,5)
  const next=trainingPackPrescription(slot,1,6,{performances:[{sets:Array.from({length:5},()=>({weight:100,reps:3}))}]})
  assert.equal(next.sets[0].weight,105)
  assert.equal(next.schemeLabel,'T1 · 5×3, final set 3–5')
})
test('GZCLP history joins split work from one day and retains a logged missed rep', async () => {
  const db=await fresh()
  await db.put('programState',{programId:'local-plan-example',active:true,startedOn:'2026-11-01'})
  await db.putAll('sessions',[
    {id:'a',date:'2026-11-02'},{id:'b',date:'2026-11-02'},
  ])
  await db.putAll('setLogs',[
    ...[3,3].map((reps,setIndex)=>({id:'a'+setIndex,sessionId:'a',exerciseId:'move',programId:'local-plan-example',programDayId:'monday',method:'Cable',setIndex,weight:100,reps})),
    ...[3,1,0].map((reps,index)=>({id:'b'+index,sessionId:'b',exerciseId:'move',programId:'local-plan-example',programDayId:'monday',method:'Cable',setIndex:index+2,weight:100,reps})),
  ])
  const history=await trainingPackHistory(db,{today:()=> '2026-11-03'},
    {id:'local-plan-example',days:[]},{exerciseId:'move',trainingDayId:'monday',method:'Cable',weight:100,tier:'t1'})
  assert.equal(history.performances.length,1)
  assert.deepEqual(history.performances[0].sets.map(set=>set.reps),[3,3,3,1,0])
})
test('bike sessions account for warm-up, actual intervals and cooldown', () => {
  const intervals=bikeProtocol('intervals')
  assert.equal(intervals.seconds, 1080)
  assert.equal(bikePhase(intervals,300).label,'Hard 1 of 5')
  assert.equal(bikePhase(intervals,360).label,'Easy 1 of 5')
  assert.equal(bikePhase(intervals,900).label,'Cool down')
  assert.equal(bikeProtocol('steady').seconds,840)
  assert.equal(bikeProtocol('unknown'),null)
})
