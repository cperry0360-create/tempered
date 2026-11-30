import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildTemplateUpdatePreview } from './template-update.js'

const program = {
  id:'gzcl', name:'GZCLP', loadPolicy:'training-pack', revisionNumber:1, currentRevisionId:'gzcl:r1',
  days:[{ id:'monday', name:'A1', exercises:[
    { exerciseId:'squat', name:'T1 Squat', method:'Barbell', tier:'t1', sets:5, repMin:3, repMax:5, weight:100, loadStep:5, restSec:[180,240] },
    { exerciseId:'press', name:'T2 Press', method:'Barbell', tier:'t2', sets:3, repMin:10, repMax:10, weight:105, loadStep:5, restSec:[150,180] },
    { exerciseId:'row', name:'T3 Row', method:'Cable', tier:'t3', sets:3, repMin:15, repMax:25, weight:90, loadStep:5, restSec:[75,90] },
  ] }],
}

const original = (index, exerciseId, name, method) => ({
  exerciseId, name, method, sourceSlotIndex:index, restSec:90,
  sets:[{ weight:100, reps:10, logged:true }],
})

test('unchanged workout plan creates no template prompt', () => {
  assert.equal(buildTemplateUpdatePreview(program,'monday',[
    original(0,'squat','Front Squat','Barbell'),
    original(1,'press','Incline Press','Barbell'),
    original(2,'row','Cable Row','Cable'),
  ]),null)
})

test('added and removed movements become an explicit review without mutating the program', () => {
  const before = JSON.stringify(program)
  const preview = buildTemplateUpdatePreview(program,'monday',[
    original(0,'squat','Front Squat','Barbell'),
    original(2,'row','Cable Row','Cable'),
    { exerciseId:'curl', name:'Dumbbell Curl', method:'Dumbbell', restSec:60, sets:[
      { weight:67, reps:12, logged:true }, { weight:67, reps:12, logged:true },
    ] },
  ])

  assert.deepEqual(preview.changes.map(change => change.type),['added','removed'])
  assert.equal(preview.changes[0].name,'Dumbbell Curl')
  assert.equal(preview.changes[0].sets,2)
  assert.equal(preview.changes[1].name,'T2 Press')
  assert.equal(preview.nextSlots.at(-1).exerciseId,'curl')
  assert.equal(preview.nextSlots.at(-1).tier,'accessory')
  assert.equal(preview.nextSlots.at(-1).weight,67)
  assert.equal(preview.nextSlots.at(-1).repMin,12)
  assert.equal(preview.nextSlots.at(-1).repMax,12)
  assert.equal(JSON.stringify(program),before)
})

test('reordering preserves the original GZCL prescriptions', () => {
  const preview = buildTemplateUpdatePreview(program,'monday',[
    original(2,'row','Cable Row','Cable'),
    original(0,'squat','Front Squat','Barbell'),
    original(1,'press','Incline Press','Barbell'),
  ])
  assert.equal(preview.changes.some(change => change.type === 'reordered'),true)
  assert.deepEqual(preview.nextSlots.map(slot => slot.exerciseId),['row','squat','press'])
  assert.equal(preview.nextSlots[1].tier,'t1')
  assert.equal(preview.nextSlots[2].tier,'t2')
})

test('a swap is reviewed as one replacement and keeps the slot progression structure', () => {
  const preview = buildTemplateUpdatePreview(program,'monday',[
    original(0,'front_squat','Front Squat','Barbell'),
    original(1,'press','Incline Press','Barbell'),
    original(2,'row','Cable Row','Cable'),
  ])
  assert.deepEqual(preview.changes,[{ type:'replaced', from:'T1 Squat', to:'Front Squat', position:0 }])
  assert.equal(preview.nextSlots[0].exerciseId,'front_squat')
  assert.equal(preview.nextSlots[0].tier,'t1')
})

