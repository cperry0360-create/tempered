/**
 * TRAIN — the active program, next useful session, sessions, routines, and rhythm.
 */

import { bikeProtocol } from '../../domain/bike-protocol.js'
import { el, replace } from '../dom.js'
import { plateCalculatorButton } from '../plate-calculator.js'
import { customExerciseForm } from '../custom-exercise-form.js'
import { icon } from '../icons.js'
import { mainTabBrand } from '../main-tab-header.js'
import { lbs, since } from '../format.js'
import { buildDailyWorkoutQueue, remainingProgramDay } from '../today-workout.js'

const exerciseArtUrl = (file) => new URL(`../../../art/exercises/${file}`, import.meta.url).href

/**
 * @param {object} deps
 * @param {ReturnType<import('../../app/workout.js').createWorkoutService>} deps.workout
 * @param {import('../../adapters/storage/storage-adapter.js').StorageAdapter} deps.storage
 * @param {import('../../adapters/clock/clock.js').Clock} deps.clock
 * @param {(options: object) => void} deps.onStart
 * @param {() => void} [deps.onProgramBuilder]
 */
export function createTrainScreen({ workout, storage, clock, onStart, onStartCardio, onProgramBuilder, onProgramLibrary }) {
  const root = el('div.screen.screen--train.screen--train-r4.train--fuel-style')
  let query = ''
  let libraryOpen = false
  let creatingExercise = false
  let rhythmOpen = false
  let programDetailsOpen = false
  let selectedProgramDay = null
  let previewReturnScroll = 0
  let selectedRoutine = null
  /** @type {{program: any, week: number, deload: boolean}|null} */ let active = null
  /** @type {any} */ let todayDay = null
  /** @type {any[]} */ let routines = []
  /** @type {any[]} */ let exercises = []
  /** @type {Map<string, string>} */ const lastByExercise = new Map()
  /** @type {Map<string, string>} */ const lastByProgramDay = new Map()
  /** @type {any} */ let rhythm = null
  /** @type {any} */ let weekView = null
  /** @type {Map<string, any>} */ let records = new Map()
  /** @type {any[]} */ let sessions = []
  /** @type {any[]} */ let setLogs = []

  function addUtcDays(date, count) {
    const at = new Date(`${date}T00:00:00Z`)
    at.setUTCDate(at.getUTCDate() + count)
    return at.toISOString().slice(0, 10)
  }

  function estimateSessionMinutes(day) {
    if (Number.isFinite(day?.estimatedMinutes) && day.estimatedMinutes > 0) return day.estimatedMinutes
    const movements = day?.exercises ?? []
    const sets = movements.reduce((sum, exercise) => sum + (Number(exercise.sets) || 0), 0)
    return Math.max(15, Math.round(((sets * 2.3) + (movements.length * 1.5)) / 5) * 5)
  }

  function slotScheme(slot) {
    return slot.activeSchemeLabel ?? slot.schemeLabel ?? `${slot.sets} sets × ${slot.repMin}–${slot.repMax} reps`
  }

  function shortDate(date) {
    if (!date) return 'Not yet worked'
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })
      .format(new Date(`${date}T00:00:00Z`))
  }

  function deloadWeek(program) {
    const match = String(program?.note ?? '').match(/deload.*?week\s+(\d+)/i)
    return match ? Number(match[1]) : program?.weeks ?? null
  }

  function chevron() {
    return el('span.train-r4__chevron', { 'aria-hidden': 'true', text: '›' })
  }

  function backButton(label = 'Train') {
    return el('button.train-r4__back', {
      type: 'button', 'aria-label': `Back to ${label}`,
      onclick: () => {
        const leavingPreview = Boolean(selectedProgramDay)
        libraryOpen = false
        rhythmOpen = false
        selectedRoutine = null
        programDetailsOpen = false
        selectedProgramDay = null
        query = ''
        render()
        if (leavingPreview && root.parentElement) root.parentElement.scrollTop = previewReturnScroll
      },
    }, ['‹'])
  }

  function openProgramDay(day) {
    const scroller = root.parentElement
    previewReturnScroll = scroller?.scrollTop ?? 0
    selectedProgramDay = day
    render()
    if (scroller) scroller.scrollTop = 0
  }

  function trainingCalendar(compact = false) {
    if (!rhythm) return el('section.train-r4__card', {}, [el('p', { text: 'No training rhythm yet.' })])
    const today = clock.today()
    const mondayOf = (date) => {
      const at = new Date(`${date}T00:00:00Z`)
      return addUtcDays(date, -((at.getUTCDay() + 6) % 7))
    }
    const currentWeekStart = mondayOf(today)
    const recordedDates = [...(rhythm.trainedDates ?? [])]
      .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= today)
      .sort()
    const firstWeekStart = recordedDates.length ? mondayOf(recordedDates[0]) : currentWeekStart
    const elapsedWeeks = Math.floor(
      (Date.parse(`${currentWeekStart}T00:00:00Z`) - Date.parse(`${firstWeekStart}T00:00:00Z`))
      / (7 * 24 * 60 * 60 * 1000),
    )
    const weekStarts = Array.from({ length: Math.max(1, elapsedWeeks + 1) },
      (_, index) => addUtcDays(firstWeekStart, index * 7))
    const trained = new Set(rhythm.trainedDates)
    const qualified = new Set(rhythm.qualifyingDates)
    const panels = (compact ? [currentWeekStart] : weekStarts).map((weekStart) => {
      const dates = Array.from({ length: 7 }, (_, index) => addUtcDays(weekStart, index))
      return el('section.train-r4__rhythm-week', { dataset: { current: String(weekStart === currentWeekStart) } }, [
        el('strong', { text: weekStart === currentWeekStart ? 'Current week' : shortDate(weekStart) }),
        !compact && (rhythm.awayProtectedWeeks ?? []).includes(weekStart) && el('small', { text: 'Away week · rhythm protected' }),
        !compact && (rhythm.protectedWeeks ?? []).includes(weekStart) && el('small', { text: 'Keeper used · rhythm protected' }),
        !compact && awayToggle(weekStart),
        el('div.train-r4__calendar', {}, [
          ...['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day) => el('span.train-r4__weekday', { text: day })),
          ...dates.map((date) => el('span.train-r4__day', {
            text: String(new Date(`${date}T00:00:00Z`).getUTCDate()),
            dataset: {
              trained: String(trained.has(date)),
              qualified: String(qualified.has(date)),
              today: String(date === today),
            },
          })),
        ]),
      ])
    })
    function awayToggle(weekStart) {
      const sunday = addUtcDays(weekStart, 6)
      const periods = rhythm.awayPeriods ?? []
      const own = periods.find((p) => p.start === weekStart && p.end === sunday)
      if (!own && periods.some((p) => p.start <= sunday && p.end >= weekStart)) return el('small', { text: 'Away · set in Settings' })
      return el('button.train-r4__away-toggle', {
        type: 'button', dataset: { awayToggle: weekStart },
        onclick: async (event) => {
          event.stopPropagation()
          if (own) await workout.removeAwayPeriod(own.id)
          else await workout.addAwayPeriod(weekStart, sunday)
          rhythm = await workout.trainingRhythm()
          render()
        },
      }, [own ? 'Not away' : 'Mark away'])
    }
    const scroller = el('div.train-r4__rhythm-scroll', {}, panels)
    queueMicrotask(() => {
      const current = scroller.querySelector('[data-current="true"]')
      if (current) scroller.scrollLeft = current.offsetLeft - scroller.offsetLeft
    })
    return el(compact ? 'button.train-r4__card.train-r4__rhythm-card' : 'section.train-r4__card.train-r4__rhythm-card', compact ? {
      type: 'button', dataset: { trainingRhythm: 'open' },
      'aria-label': 'Open full Training rhythm history', onclick: () => { rhythmOpen = true; render() },
    } : {}, [
      compact ? el('p.train-r4__rhythm-meta', { text: `${rhythm.streakWeeks} ${rhythm.streakWeeks === 1 ? 'week' : 'weeks'} strong · ${rhythm.currentWeekDays} / ${rhythm.weeklyDays} days` }) : el('div.train-r4__card-heading', {}, [
        el('h2', { text: rhythm.streakWeeks === 1 ? '1 week strong' : `${rhythm.streakWeeks} weeks strong` }),
        el('span', { text: `${rhythm.currentWeekDays} / ${rhythm.weeklyDays} days` }),
      ]),
      !compact && el('p', { text: rhythm.currentWeekAway ? 'Away week · rhythm protected' : `${rhythm.minimumSets ?? 6}+ working sets or ${rhythm.minimumMinutes}+ minutes counts as a training day` }),
      !compact && el('p', { text: `${rhythm.keepers ?? 0} keepers · ${rhythm.keeperProgress ?? 0} / ${rhythm.keeperEvery ?? 5} strong weeks toward next keeper` }),
      scroller,
    ])
  }

  function programHeaderCard() {
    if (!active) return null
    const { program, week } = active
    const segments = Array.from({ length: program.weeks ?? 1 }, (_, index) =>
      el('span.train-r4__segment', { dataset: { filled: String(index < week) } }))
    const totalSets = program.days.reduce((total, day) =>
      total + (day.exercises ?? []).reduce((count, slot) => count + (Number(slot.sets) || 0), 0), 0)
    return el('section.train-r4__card.train-r4__program', { dataset: { program: program.id, activeProgram: 'true' } }, [
      el('span.train-r4__eyebrow', { text: '● ACTIVE PROGRAM' }),
      el('h2', { text: program.name }),
      el('p.train-r4__program-subtitle', { text: `Week ${week} of ${program.weeks} · ${program.days.length} days · ${totalSets} planned sets/week` }),
      active.state?.startedOn && el('span.train-r4__active-since', {
        text: 'Active since ' + shortDate(active.state.startedOn),
      }),
      el('div.train-r4__segments', { 'aria-label': `Week ${week} of ${program.weeks}` }, segments),
      onStartCardio && el('button.train-r4__cardio-shortcut', {
        type: 'button', dataset: { action: 'quick-cardio' },
        onclick: onStartCardio,
      }, [
        el('strong', { text: program.loadPolicy === 'training-pack' ? '14-min steady bike' : '10-min cardio' }),
        el('small', { text: program.cardioTarget
          ? `Start timer · ${program.cardioTarget.lowBpm}–${program.cardioTarget.highBpm} bpm`
          : 'Start a short cardio timer' }),
      ]),
      el('p.train-r4__program-tip', { text: 'These are the exercises currently in your plan. Tap a day to preview before starting.' }),
      el('button.train-r4__row', {
        type: 'button',
        dataset: { programDetails: 'toggle' },
        onclick: () => { programDetailsOpen = true; render() },
      }, [el('span', { text: 'Program details' }), chevron()]),
      onProgramLibrary && el('button.train-r4__row', {
        type: 'button', dataset: { action: 'open-program-library' },
        onclick: onProgramLibrary,
      }, [el('span', { text: 'Program library · switch plans' }), chevron()]),
    ])
  }

  function renderProgramDetails() {
    const { program } = active
    replace(root, [
      el('header.train-r4__subheader', {}, [backButton(), el('h1.screen__title', { text: 'Program details' }), plateCalculatorButton()]),
      el('section.train-r4__card', {}, [
        el('h2', { text: program.name }),
        el('div.train-r4__details', {}, [
          el('p', { text: program.note || 'Your active training plan.' }),
          active.deload && el('p', { text: 'Hold the weight during deload week; recovery is half the process.' }),
          el('h3.train-r4__section-title', { text: 'Your scheduled exercises' }),
          ...program.days.map((day) => el('div.train-r4__day-preview', {}, [
            el('strong', { text: day.name }),
            ...day.exercises.map((slot) => el('p', {
              text: `${slot.name ?? exercises.find((ex) => ex.id === slot.exerciseId)?.name ?? slot.exerciseId} · ${slotScheme(slot)}`,
            })),
            day.finisher && el('p', { dataset: { cardioFinisher: 'true' }, text: day.finisher }),
            day.finisher && program.cardioTarget && el('p.train-r4__cardio-zone', {
              dataset: { zone2Target: 'true' },
              text: `Estimated Zone 2 target: ${program.cardioTarget.lowBpm}–${program.cardioTarget.highBpm} bpm · conversational pace`,
            }),
          ])),
          weekView?.hardSets?.length > 0 && el('div.train-r4__hard-sets', {}, [
            el('strong', { text: 'Hard sets this week' }),
            ...weekView.hardSets.map((row) => el('div.train-r4__hard-set-row', {}, [
              el('span', { text: row.group.replace(/_/g, ' ') }),
              el('span', { text: row.target ? `${row.sets} / ${row.target[0]}–${row.target[1]}` : String(row.sets) }),
            ])),
          ]),
          onProgramBuilder && el('button.train-r4__secondary', {
            type: 'button', onclick: onProgramBuilder,
          }, ['Open Program Builder']),
        ]),
      ]),
    ])
  }

  function nextSessionCard() {
    if (!todayDay || !active) return null
    const queue = buildDailyWorkoutQueue(weekView, clock.today())
    const todayOpen = queue.today.filter((row) => !row.done).length
    const detail = queue.rollover.length > 0
      ? `${todayOpen} today · ${queue.rollover.length} from earlier this week`
      : `${todayDay.exercises?.length ?? 0} exercises · ~${estimateSessionMinutes(todayDay)} min`
    const programDay = queue.primaryDay ?? todayDay
    return el('section.train-r4__card.train-r4__next', { dataset: { section: 'next-session' } }, [
      el('h2', { text: todayDay.name }),
      el('p', { text: detail }),
      active.week === 1 && el('p', { text: 'Start when you have a useful window; record what happened because repeatable work is enough.' }),
      el('button.train-r4__secondary', {
        type: 'button', dataset: { startday: todayDay.id },
        onclick: () => openProgramDay(remainingProgramDay(weekView, programDay)),
      }, ['Start session']),
    ])
  }

  function programDayPreview(day) {
    const movements = day.exercises ?? []
    const workingSets = movements.reduce((sum, slot) => sum + (Number(slot.sets) || 0), 0)
    const featured = movements.map(slot=>exercises.find(ex=>ex.id===slot.exerciseId)).find(ex=>ex?.art)
    return el('section.train-r4__card.train-r4__plan-preview.train-r5__plan-preview', { dataset: { programPreview: day.id } }, [
      el('div.train-r5__preview-hero', {}, [
        el('div.train-r5__preview-art', {}, [
          featured?.art
            ? el('img', {src:exerciseArtUrl(featured.art), alt:`${featured.name} exercise reference`, draggable:false})
            : el('div.train-r5__preview-fallback', {}, [icon('train')]),
        ]),
        el('div.train-r5__preview-summary', {}, [
          el('h2',{text:day.name}),
          el('p',{text:`${movements.length} exercises · ${workingSets} sets · ~${estimateSessionMinutes(day)} min`}),
          lastByProgramDay.get(day.id) && el('small.train-r4__last-trained', {
            text: 'Last logged ' + shortDate(lastByProgramDay.get(day.id)),
          }),
        ]),
      ]),
      el('div.train-r4__preview-exercises', {},
        movements.map((slot, index) => el('div.train-r4__preview-exercise', {}, [
          el('span.train-r4__preview-index', { text: String(index + 1).padStart(2, '0') }),
          el('div', {}, [
            el('strong', { text: slot.name ?? exercises.find((ex) => ex.id === slot.exerciseId)?.name ?? slot.exerciseId }),
            el('small', { text: `${slotScheme(slot)}${slot.optional ? ' · If available' : ''}` }),
          ]),
        ]))),
      day.finisher && el('p', { dataset: { cardioFinisher: 'true' }, text: day.finisher }),
      day.finisher && active?.program?.cardioTarget && el('p.train-r4__cardio-zone', {
        dataset: { zone2Target: 'true' },
        text: `Estimated Zone 2 target: ${active.program.cardioTarget.lowBpm}–${active.program.cardioTarget.highBpm} bpm · talk comfortably`,
      }),
    ])
  }

  function sessionsCard() {
    if (!active?.program?.days?.length) return null
    return el('section.train-r4__card.train-r4__list-card.train-r4__sessions', {}, [
      el('span.train-r4__eyebrow', { text: 'CURRENT PRESCRIPTION' }),
      el('h2', { text: 'Planned Sessions' }),
      el('div.train-r4__rows', {}, active.program.days.map((day) =>
        el('div.train-r4__session-entry', {}, [
          el('button.train-r4__row.train-r4__session-row', {
            type: 'button', dataset: { previewDay: day.id },
            onclick: () => openProgramDay(day),
          }, [
            el('span.train-r4__row-copy', {}, [
              el('strong', { text: day.name }),
              el('small', { text: `${day.exercises?.length ?? 0} exercises · ${(day.exercises ?? []).reduce((n, slot) => n + slot.sets, 0)} planned sets` }),
              el('span.train-r4__session-movements', { text: (day.exercises ?? []).slice(0, 2)
                .map((slot) => slot.name ?? exercises.find((ex) => ex.id === slot.exerciseId)?.name ?? slot.exerciseId)
                .join(' · ') + ((day.exercises?.length ?? 0) > 2 ? ' +' + (day.exercises.length - 2) + ' more' : '') }),
              lastByProgramDay.get(day.id) && el('small.train-r4__last-trained', {
                text: 'Last logged ' + shortDate(lastByProgramDay.get(day.id)),
              }),
            ]),
            chevron(),
          ]),
          el('button.train-r4__quick-start', {
            type: 'button', dataset: { programday: day.id },
            'aria-label': 'Start ' + day.name,
            onclick: () => openProgramDay(day),
          }, ['Preview']),
        ]))),
    ])
  }

  function routinesCard() {
    return el('section.train-r4__card.train-r4__list-card.train-r4__routines', {}, [
      el('h2', { text: 'Extra Routines' }),
      el('p.train-r4__routines-note', { text: 'Optional standalone workouts · not part of your active program' }),
      el('div.train-r4__rows', {}, routines.map((routine) => {
        const setCount = (routine.exercises ?? []).reduce((sum, exercise) => sum + (exercise.sets ?? 0), 0)
        return el('button.train-r4__row', {
          type: 'button', dataset: { routine: routine.id },
          onclick: () => { selectedRoutine = routine; render() },
        }, [
          el('span.train-r4__row-copy', {}, [
            el('strong', { text: routine.name }),
            el('small', { text: `${routine.exercises?.length ?? 0} exercises · ${setCount} sets` }),
          ]),
          chevron(),
        ])
      })),
    ])
  }

  function utilityRows() {
    return el('section.train-r4__card.train-r4__list-card.train-r4__utilities', {}, [
      el('button.train-r4__row', {
        type: 'button', dataset: { exerciseLibrary: 'open' },
        onclick: () => { libraryOpen = true; query = ''; render() },
      }, [el('span', { text: 'Exercise library' }), chevron()]),

    ])
  }

  function exerciseRow(exercise) {
    const last = lastByExercise.get(exercise.id)
    const best = records.get(exercise.id)?.bestWeight
    return el('button.libraryrow', {
      type: 'button', dataset: { exercise: exercise.id },
      onclick: () => onStart({ routine: null, exerciseId: exercise.id }),
    }, [
      el('span.libraryrow__exercise', {}, [
        exercise.art && el('img.libraryrow__art', {
          src: exerciseArtUrl(exercise.art), alt: '', loading: 'lazy', draggable: false,
        }),
        el('span.libraryrow__main', {}, [
          el('span.libraryrow__name', { text: exercise.name }),
          el('span.libraryrow__meta', { text: [exercise.group, exercise.class].filter(Boolean).join(' · ') }),
        ]),
      ]),
      el('span.libraryrow__stats', {}, [
        best && el('span.libraryrow__pr', { text: `PR ${lbs(best.weight)} × ${best.reps}` }),
        el('span.libraryrow__last', { text: last ? since(last, clock.today()) : 'Not yet worked' }),
      ]),
    ])
  }

  function renderLibrary() {
    const filtered = query
      ? exercises.filter((exercise) => `${exercise.name} ${exercise.group ?? ''} ${exercise.pattern ?? ''}`.toLowerCase().includes(query))
      : exercises
    replace(root, [
      el('header.train-r4__subheader', {}, [backButton(), el('h1.screen__title', { text: 'Exercise library' }), plateCalculatorButton()]),
      creatingExercise ? customExerciseForm({ workout, name: query, onCancel: () => { creatingExercise = false; render() }, onSave: async (exercise) => { exercises.push(exercise); exercises.sort((a, b) => a.name.localeCompare(b.name)); query = ''; creatingExercise = false; render() } })
        : el('button.button', { type: 'button', dataset: { createExercise: 'true' }, onclick: () => { creatingExercise = true; render() } }, ['Create custom exercise']),
      el('input.search', {
        type: 'search', placeholder: 'Search exercises', value: query,
        'aria-label': 'Search exercises',
        oninput: (event) => { query = event.target.value.trim().toLowerCase(); render() },
      }),
      el('div.library', {}, filtered.map(exerciseRow)),
    ])
  }

  function renderRoutine() {
    const routine = selectedRoutine
    const names = (routine?.exercises ?? []).map((item) => {
      const exercise = exercises.find((candidate) => candidate.id === item.id)
      const name = item.name ?? exercise?.name ?? item.id
      return item.repMax ? `${name} · ${item.schemeLabel ?? `${item.sets} × ${item.repMin}–${item.repMax}`}` : name
    })
    replace(root, [
      el('header.train-r4__subheader', {}, [backButton(), el('h1.screen__title', { text: routine?.name ?? 'Routine' }), plateCalculatorButton()]),
      el('section.train-r4__card.train-r4__routine-detail', {}, [
        routine?.note && el('p', { text: routine.note }),
        bikeProtocol(routine?.bike) && el('p', { text: bikeProtocol(routine.bike).title + ' · ' + bikeProtocol(routine.bike).seconds / 60 + ' min. Launch the timer inside the workout.' }),
        el('div.train-r4__routine-exercises', {}, names.map((name) => el('p', { text: name }))),
        el('button.train-r4__secondary', {
          type: 'button', onclick: () => onStart({ routine }),
        }, ['Start session']),
      ]),
    ])
  }

  function renderRhythm() {
    replace(root, [
      el('header.train-r4__subheader', {}, [backButton(), el('h1.screen__title', { text: 'Training rhythm' }), plateCalculatorButton()]),
      trainingCalendar(),
    ])
  }


  // Food/Today-style training overview. All values derive from real workout
  // services and existing session + set-log records; no new storage schema.
  function trainingOverview() {
    const now=clock.today()
    const dow=new Date(now+'T12:00:00Z').getUTCDay()
    const monday=addUtcDays(now,-((dow+6)%7))
    const goal=Math.max(0,Number(rhythm?.weeklyDays)||0)
    const days=Math.max(0,Number(rhythm?.currentWeekDays)||0)
    const streak=Math.max(0,Number(rhythm?.streakWeeks)||0)
    const plan=active?.program
    const plannedSets=(plan?.days??[]).reduce((total,day)=>
      total+(day.exercises??[]).reduce((sum,slot)=>sum+(Number(slot.sets)||0),0),0)
    const validSessionIds=new Set(sessions.filter(s=>s.date>=monday&&s.date<=now).map(s=>s.id))
    const workingSets=setLogs.filter(log=>validSessionIds.has(log.sessionId)&&!log.isWarmup).length
    const dayPct=goal>0?Math.min(100,(days/goal)*100):0
    const setPct=plannedSets>0?Math.min(100,(workingSets/plannedSets)*100):0
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 160 160')
    svg.setAttribute('role','img')
    svg.setAttribute('aria-label','Training days '+days+' of '+goal+', working sets '+workingSets+' of '+plannedSets)
    for(const [radius,type,value] of [[69,'days',dayPct],[47,'sets',setPct]]){
      for(const track of [true,false]){
        const ring=document.createElementNS('http://www.w3.org/2000/svg','circle')
        const perimeter=2*Math.PI*radius
        const attrs={cx:80,cy:80,r:radius,fill:'none',
          'stroke-width':radius===69?9:12,
          class:'train2__circle train2__circle--'+type+(track?' train2__circle--track':''),
          transform:'rotate(-90 80 80)'}
        if(!track){attrs['stroke-dasharray']=perimeter;attrs['stroke-dashoffset']=perimeter*(1-value/100)}
        for(const [name,amount] of Object.entries(attrs))ring.setAttribute(name,String(amount))
        svg.append(ring)
      }
    }
    const bar=(name,amount,target)=>{
      const percent=target>0?Math.min(100,100*amount/target):0
      return el('div.train2__barline',{},[
        el('span',{text:name}),
        el('div.train2__bartrack',{role:'progressbar','aria-label':name+' this week',
          'aria-valuemin':'0','aria-valuenow':String(amount),'aria-valuemax':String(target)},[
          el('i',{style:'width:'+percent+'%'})]),
        el('small',{text:target>0?amount+' / '+target:String(amount)}),
      ])
    }
    const keepers=Math.max(0,Number(rhythm?.keepers)||0)
    const keeperProgress=Math.max(0,Number(rhythm?.keeperProgress)||0)
    const keeperEvery=Math.max(0,Number(rhythm?.keeperEvery)||0)
    return el('section.train2__hero',{'aria-label':'Weekly training overview'},[
      el('div.train2__numbers',{},[
        el('div.train2__metric',{},[
          el('small',{text:'THIS WEEK'}),
          el('strong',{text:String(days)}),
          el('span',{text:'Training days'}),
        ]),
        el('div.train2__metric.train2__metric--blue',{},[
          el('small',{text:'THIS WEEK'}),
          el('strong',{text:String(workingSets)}),
          el('span',{text:'Working sets'}),
        ]),
      ]),
      el('div.train2__rings',{},[svg,el('small',{text:'DAYS / WORKING SETS'})]),
      el('div.train2__bars',{},[
        bar('Days',days,goal),
        bar('Sets',workingSets,plannedSets),
        bar('Keeper',keeperProgress,keeperEvery),
        el('small.train2__summary',{text:streak+'-week rhythm · '+keepers+' keepers earned'}),
      ]),
    ])
  }

  function trainShortcuts() {
    return el('nav.train2__pills.lfms-main-actions',{'aria-label':'Training shortcuts'},[
      el('button',{type:'button',onclick:()=>{
        if(todayDay) openProgramDay(todayDay)
        else root.querySelector('.train-r4__sessions')?.scrollIntoView({behavior:'smooth',block:'start'})
      }},[icon('train'),' Today’s plan']),
      el('button',{type:'button',onclick:()=>{rhythmOpen=true;render()}},[icon('calendar'),' Rhythm']),
      el('button',{type:'button',onclick:()=>{libraryOpen=true;query='';render()}},[icon('search'),' Exercises']),
      onProgramBuilder&&el('button',{type:'button',onclick:onProgramBuilder},[icon('plus'),' Program Builder']),
    ])
  }

  function render() {
    root.classList.toggle('train--preview', Boolean(selectedProgramDay))
    if (programDetailsOpen) { renderProgramDetails(); return }
    if (selectedProgramDay) {
      const day = selectedProgramDay
      replace(root, [
        el('header.train-r4__subheader', {}, [backButton(), el('h1.screen__title', { text: 'Workout preview' })]),
        el('div.train-r5__preview-scroll', {
          tabIndex: 0, role: 'region', 'aria-label': 'Workout details',
        }, [programDayPreview(day)]),
        el('button.train-r4__secondary.train-r4__start', {
          type: 'button', dataset: { startPreview: day.id },
          onclick: () => onStart({ programDay: day }),
        }, ['Start ' + day.name]),
      ])
      return
    }
    if (libraryOpen) { renderLibrary(); return }
    if (selectedRoutine) { renderRoutine(); return }
    if (rhythmOpen) { renderRhythm(); return }
    replace(root, [
      el('header.train-calculator-bar.train2__heading.lfms-main-heading', {}, [
        mainTabBrand('Train', {
          brandClass: 'train2__brand', markClass: 'train2__logo',
        }),
        plateCalculatorButton(),
      ]),
      trainShortcuts(),
      trainingOverview(),
      el('div.train-r4__dashboard', {}, [
        el('div.train-r4__column--primary', {}, [
          programHeaderCard(),
          trainingCalendar(true),
          nextSessionCard(),
        ]),
        el('div.train-r4__column--secondary', {}, [
          sessionsCard(),
          routinesCard(),
          utilityRows(),
        ]),
      ]),
    ])
  }

  return {
    root,
    primary() { return null },
    async refresh() {
      programDetailsOpen = false
      selectedProgramDay = null
      libraryOpen = false
      creatingExercise = false
      rhythmOpen = false
      selectedRoutine = null
      query = ''
      active = await workout.activeProgram()
      todayDay = (await workout.todayTasks())?.day ?? null
      ;[rhythm, weekView, records, routines, exercises, sessions, setLogs] = await Promise.all([
        workout.trainingRhythm(), workout.weekStatus(), workout.recordMap(),
        storage.getAll('routines'), storage.getAll('exercises'),
        storage.getAll('sessions'), storage.getAll('setLogs'),
      ])
      exercises.sort((a, b) => a.name.localeCompare(b.name))
      lastByExercise.clear()
      lastByProgramDay.clear()
      const sessionsById = new Map(sessions.map((session) => [session.id, session]))
      for (const log of setLogs) {
        const date = sessionsById.get(log.sessionId)?.date
        if (!date) continue
        if (!lastByExercise.has(log.exerciseId) || date > lastByExercise.get(log.exerciseId)) {
          lastByExercise.set(log.exerciseId, date)
        }
        if (log.programDayId && (!lastByProgramDay.has(log.programDayId) || date > lastByProgramDay.get(log.programDayId))) {
          lastByProgramDay.set(log.programDayId, date)
        }
      }
      render()
    },
  }
}
