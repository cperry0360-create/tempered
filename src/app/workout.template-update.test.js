import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createMemoryStorage } from '../adapters/storage/memory-storage.js'
import { fixedClock } from '../adapters/clock/clock.js'
import { createProgramRevision } from '../domain/program-schema.js'
import { createWorkoutService } from './workout.js'

const balance = JSON.parse(readFileSync(new URL('../../data/balance.json',import.meta.url),'utf8'))

const program = {
  id:'plan', name:'My Plan', weeks:6, source:'seed', status:'active',
  programSchemaVersion:2, revisionNumber:1, currentRevisionId:'plan:r1', loadPolicy:'training-pack',
  days:[{ id:'monday', name:'A1', weekday:'Monday', exercises:[
    { exerciseId:'squat', name:'Squat', method:'Barbell', tier:'t1', sets:5, repMin:3, repMax:5, weight:100, loadStep:5, restSec:[180,240] },
    { exerciseId:'press', name:'Press', method:'Barbell', tier:'t2', sets:3, repMin:10, repMax:10, weight:100, loadStep:5, restSec:[150,180] },
  ] }],
}

async function setup() {
  const storage=createMemoryStorage()
  await storage.open()
  await storage.put('programs',program)
  await storage.put('programRevisions',createProgramRevision(program))
  await storage.put('programState',{ programId:'plan', active:true, startedOn:'2026-11-01', revisionId:'plan:r1' })
  await storage.putAll('exercises',[
    {id:'squat',name:'Squat',variant:'Barbell',class:'compound',group:'legs',progression:'linear'},
    {id:'press',name:'Press',variant:'Barbell',class:'compound',group:'push',progression:'linear'},
    {id:'curl',name:'Dumbbell Curl',variant:'Dumbbell',class:'isolation',group:'pull',progression:'linear'},
  ])
  const clock=fixedClock('2026-11-30T20:00:00.000Z')
  return { storage, workout:createWorkoutService({storage,clock,balance}) }
}

test('accepted completion review revisions the active template without resetting its week or history identity',async()=>{
  const {storage,workout}=await setup()
  const preview=await workout.templateUpdatePreview({programId:'plan',programDayId:'monday'},[
    {exerciseId:'squat',name:'Squat',method:'Barbell',sourceSlotIndex:0,sets:[{weight:120,reps:3,logged:true}]},
    {exerciseId:'curl',name:'Dumbbell Curl',method:'Dumbbell',restSec:60,sets:[
      {weight:67,reps:12,logged:true},{weight:67,reps:12,logged:true},
    ]},
  ])
  assert.deepEqual(preview.changes.map(change=>change.type),['added','removed'])
  assert.deepEqual((await storage.get('programs','plan')).days[0].exercises.map(slot=>slot.exerciseId),['squat','press'],
    'preview alone never mutates the template')

  const applied=await workout.applyTemplateUpdate(preview)
  const saved=await storage.get('programs','plan')
  assert.equal(applied.revisionId,'plan:r2')
  assert.equal(saved.source,'user')
  assert.equal(saved.templateId,'plan')
  assert.deepEqual(saved.days[0].exercises.map(slot=>slot.exerciseId),['squat','curl'])
  assert.equal(saved.days[0].exercises[1].sets,2)
  assert.equal(saved.days[0].exercises[1].tier,'accessory')
  assert.deepEqual(await storage.get('programState','plan'),{
    programId:'plan',active:true,startedOn:'2026-11-01',revisionId:'plan:r2',
  })
  assert.ok(await storage.get('programRevisions','plan:r1'))
  assert.ok(await storage.get('programRevisions','plan:r2'))
  await assert.rejects(workout.applyTemplateUpdate(preview),/changed after the workout/i)
})

test('slot-mode completion never proposes replacing the whole program day',async()=>{
  const {workout}=await setup()
  assert.equal(await workout.templateUpdatePreview({programId:'plan',programDayId:'monday',slotMode:true},[
    {exerciseId:'squat',sourceSlotIndex:0},
  ]),null)
})

test('finishing a changed full workout carries the review onto the PR summary without auto-saving it',async()=>{
  const {storage,workout}=await setup()
  const session=await workout.startSession(null,{programId:'plan',programRevisionId:'plan:r1'})
  session.programDayId='monday'
  session.title='A1'
  await workout.logSet(session,{exerciseId:'squat',method:'Barbell',weight:120,reps:3,programDayId:'monday',programId:'plan',slotIndex:0})
  await workout.logSet(session,{exerciseId:'curl',method:'Dumbbell',weight:67,reps:12,programId:'plan'})
  const summary=await workout.finishSession(session,{durationMinutes:45,templatePlan:[
    {exerciseId:'squat',name:'Squat',method:'Barbell',sourceSlotIndex:0,sets:[{weight:120,reps:3,logged:true}]},
    {exerciseId:'curl',name:'Dumbbell Curl',method:'Dumbbell',sets:[{weight:67,reps:12,logged:true}]},
  ]})

  assert.deepEqual(summary.templateUpdate.changes.map(change=>change.type),['added','removed'])
  assert.deepEqual((await storage.get('programs','plan')).days[0].exercises.map(slot=>slot.exerciseId),['squat','press'])
  assert.equal((await storage.get('sessions',session.id)).endedAt!=null,true)
})

