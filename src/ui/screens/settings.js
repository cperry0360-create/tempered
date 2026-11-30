/** SETTINGS. */

import { el, replace } from '../dom.js'
import { icon } from '../icons.js'
import { VERSION, BUILD_DATE } from '../../version.js'
import { importTrainingPack } from '../../app/training-pack.js'
import { RESET_PHRASE } from '../../app/maintenance.js'
import { DEFAULT_STEP_TARGET } from '../../app/daily.js'
import { shortDate } from '../format.js'
import { savePreparedExport, downloadExport, readFileAsText } from '../../adapters/storage/file-transfer.js'
import { getDuoLayoutEnabled, setDuoLayoutEnabled } from '../duo-layout.js'

const WEEKLY_OPTIONS = [1, 2, 3, 4, 5, 6, 7]

export function createSettingsScreen({ storage, daily, workout, maintenance, clock, appearance, onSetup, onProgramBuilder }) {
  const root = el('div.screen.screen--settings')
  let typed = ''
  let update = null
  let saved = null
  let preparedExport = null
  let exportBusy = false
  let exportMessage = ''
  let libraryMessage = ''
  let busy = false
  let restorePlan = null
  let restoreName = ''
  let restoreNotice = ''
  let restoreBusy = false
  let awayStart = ''
  let awayEnd = ''
  let awayNotice = ''
  let layoutSaveNotice = ''

  const armed = () => typed.trim().toUpperCase() === RESET_PHRASE

  function cadenceButton(activity, current, cadence, label) {
    return el('button.setup__cadence', {
      type: 'button',
      dataset: { selected: String(current.cadence === cadence) },
      onclick: async () => {
        await daily.setCadence(activity.id, cadence, cadence === 'weekly' ? current.target : 1)
        await load()
      },
    }, [label])
  }

  async function load() {
    const profile = await storage.get('profile', 'profile')
    const selectedAppearance = await appearance?.getPreference?.() ?? 'system'
    const savedPrograms = await storage.getAll('programs')
    const activeId = (await storage.getAll('programState')).find((row) => row.active)?.programId
    const schedule = await daily.activitySchedule()
    const weekStatus = workout ? await workout.weekStatus() : null
    const exerciseTargets = workout ? await workout.exerciseFrequencyTargets() : {}
    const awayPeriods = workout ? await workout.awayPeriods() : []
    if (!awayStart) awayStart = clock.today()
    if (!awayEnd) awayEnd = clock.today()
    const exerciseGroups = new Map()
    const protection = maintenance?.storageProtection?.() ?? null
    for (const day of weekStatus?.week?.days ?? []) {
      for (const task of day.tasks ?? []) {
        const id = task.slot.exerciseId
        const row = exerciseGroups.get(id) ?? { id, name: task.slot.name, programTarget: 0 }
        row.programTarget += 1
        exerciseGroups.set(id, row)
      }
    }

    replace(root, [
      el('h1.screen__title', { text: 'Settings' }),

      el('section.card', { dataset: { section: 'appearance' } }, [
        el('h2.block__title', { text: 'Appearance' }),
        el('div.appearance__choices', { role: 'radiogroup', 'aria-label': 'Appearance' },
          ['system', 'light', 'dark'].map((value) => el('label.appearance__choice', {}, [
            el('input', {
              type: 'radio', name: 'appearance', value,
              checked: selectedAppearance === value,
              onchange: async () => {
                await appearance?.setPreference?.(value)
                await load()
              },
            }),
            el('span', { text: value === 'system' ? 'System' : value === 'light' ? 'Light' : 'Dark' }),
          ])),
        ),
        el('div.duo-layout-setting', { dataset: { setting: 'duo-layout' } }, [
          el('label.duo-layout-setting__row', {}, [
            el('span.duo-layout-setting__copy', {}, [
              el('strong', { text: 'Foldable / Duo layout' }),
              el('small', { text: 'Move navigation to the right and adapt cards to wide screens.' }),
            ]),
            el('input.duo-layout-setting__toggle', {
              type: 'checkbox',
              checked: getDuoLayoutEnabled(),
              'aria-label': 'Use Foldable / Duo layout',
              onchange: async (event) => {
                const saved = setDuoLayoutEnabled(event.target.checked)
                layoutSaveNotice = saved ? '' : 'Layout changed, but this browser could not save the preference.'
                await load()
              },
            }),
          ]),
          getDuoLayoutEnabled() && el('p.duo-layout-setting__help', {}, [
            'For unfolded landscape in the Home Screen app, install from the ',
            el('a', { href: './?layout=duo', text: 'Duo installation link' }),
            '. The layout switch alone cannot change an existing installation\'s orientation permission.',
          ]),
          layoutSaveNotice && el('p.duo-layout-setting__help', { text: layoutSaveNotice }),
        ]),
      ]),

      el('section.card', {}, [
        el('h2.block__title', { text: 'Plan' }),
        el('p.setting', {}, [
          el('span.setting__label', { text: 'Sessions per week' }),
          el('span.setting__value', { text: String(profile?.planTargetSessionsPerWeek ?? 4) }),
        ]),
        el('p.setting', {}, [
          el('span.setting__label', { text: 'Units' }),
          el('span.setting__value', { text: profile?.units === 'metric' ? 'Metric' : 'Imperial' }),
        ]),
        onSetup && el('button.button', {
          type: 'button', dataset: { action: 'rerun-setup' }, onclick: () => onSetup(),
        }, ['Rerun setup']),
        workout && el('button.button.button--primary', {
          type: 'button', dataset: { action: 'jump-program-library' },
          onclick: () => root.querySelector('[data-section="program-library"]')
            ?.scrollIntoView({ behavior: 'auto', block: 'start' }),
        }, ['Program library · switch plans']),
        onProgramBuilder && el('button.button', {
          type: 'button', dataset: { action: 'program-builder' }, onclick: () => onProgramBuilder(),
        }, ['Create or edit a program']),
      ]),

      workout && el('section.card', { dataset: { section: 'program-library' } }, [
        el('h2.block__title', { text: 'Program library' }),
        el('p.block__hint', { text: 'Switch programs without deleting anything. Activating a different program starts it at Week 1; all completed workouts stay saved.' }),
        el('button.button', {
          type: 'button', onclick: () => root.querySelector('[data-action="import-training-plan"]')?.click(),
        }, ['Import training plan']),
        el('input', {
          type: 'file', accept: '.json,application/json', hidden: true, dataset: { action: 'import-training-plan' },
          onchange: async (event) => {
            const file = event.target.files?.[0]
            if (!file) return
            try {
              if (file.size > 250000) throw new Error('Choose a training plan file under 250 KB.')
              const program = await importTrainingPack(storage, JSON.parse(await readFileAsText(file)))
              libraryMessage = program.name + ' is in your library. Choose Activate when ready.'
            } catch (error) { libraryMessage = error?.message ?? 'Could not import this training plan.' }
            await load()
            root.querySelector('[data-section="program-library"]')?.scrollIntoView({ block:'start' })
          },
        }),
        ...savedPrograms.slice().sort((a,b) => a.name.localeCompare(b.name)).map((program) =>
          el('div.setting', { dataset: { libraryProgram: program.id } }, [
            el('span.setting__label', {}, [
              el('strong', { text: program.name }),
              el('small', { text: `${program.weeks ?? 1} weeks · ${program.days?.length ?? 0} sessions/week` }),
              program.weekStartsOn === 'sunday' && el('small', { text: 'Sunday · Tuesday · Thursday' }),
            ]),
            activeId === program.id
              ? el('span.setting__value', { text: 'Active' })
              : el('button.setup__cadence', {
                type: 'button', onclick: async () => {
                  try {
                    await workout.activateStoredProgram(program.id)
                    libraryMessage = program.name + ' activated; your earlier plan and history remain saved.'
                  } catch (error) { libraryMessage = error?.message ?? 'Activation failed.' }
                  await load()
                },
              }, [program.weekStartsOn === 'sunday' ? 'Set as active plan' : 'Activate']),
          ])),
        libraryMessage && el('p.notice', { text: libraryMessage }),
      ]),

      workout && el('section.card', { dataset: { section: 'away' } }, [
        el('h2.block__title', { text: 'Away mode' }),
        el('p.block__hint', {
          text: 'Travel, illness, or life stuff can protect an existing rhythm without adding workouts or keeper progress.',
        }),
        el('div.setting', {}, [
          el('label.setting__label', { text: 'From' }),
          el('input.entry__value', {
            type: 'date', value: awayStart, 'aria-label': 'Away start date',
            oninput: (event) => { awayStart = event.target.value },
          }),
        ]),
        el('div.setting', {}, [
          el('label.setting__label', { text: 'Through' }),
          el('input.entry__value', {
            type: 'date', value: awayEnd, 'aria-label': 'Away end date',
            oninput: (event) => { awayEnd = event.target.value },
          }),
        ]),
        el('button.button', {
          type: 'button', dataset: { action: 'mark-away' },
          onclick: async () => {
            try {
              await workout.addAwayPeriod(awayStart, awayEnd)
              awayNotice = 'Streak parked safely; no airport lunges required.'
              await load()
            } catch {
              awayNotice = 'Choose a valid start and end date.'
              await load()
            }
          },
        }, ['Mark away']),
        awayNotice && el('p.notice', { text: awayNotice }),
        ...awayPeriods.map((period) => el('div.setting', { dataset: { awayPeriod: period.id } }, [
          el('span.setting__label', {
            text: period.start === period.end
              ? shortDate(period.start)
              : `${shortDate(period.start)} – ${shortDate(period.end)}`,
          }),
          el('button.setup__cadence', {
            type: 'button',
            onclick: async () => {
              await workout.removeAwayPeriod(period.id)
              awayNotice = 'Away period removed.'
              await load()
            },
          }, ['Remove']),
        ])),
      ]),

      el('section.card', { dataset: { section: 'targets' } }, [
        el('h2.block__title', { text: 'Daily targets' }),
        el('p.block__hint', { text: 'Set calories, protein and steps. Leave protein blank for your automatic weight-based target.' }),
        el('div.setting', {}, [
          el('span.setting__label', { text: 'Calories' }),
          (() => {
            const input = el('input.entry__value', {
              type: 'text', inputmode: 'numeric', value: profile?.calorieTarget ?? '', placeholder: 'Not set',
              'aria-label': 'Daily calorie target',
            })
            return el('span.setting__value', {}, [
              input,
              el('button.setup__cadence', {
                type: 'button', onclick: async () => { await daily.setCalorieTarget(input.value); await load() },
              }, ['Save']),
            ])
          })(),
        ]),
        el('div.setting', {}, [
          el('span.setting__label', { text: 'Protein (grams)' }),
          (() => {
            const input = el('input.entry__value', {
              type: 'text', inputmode: 'numeric',
              value: profile?.proteinTargetGrams ?? '', placeholder: 'Auto',
              'aria-label': 'Daily protein target in grams',
            })
            return el('span.setting__value', {}, [
              input, el('button.setup__cadence', {
                type: 'button',
                onclick: async () => { await daily.setProteinTargetGrams(input.value); await load() },
              }, ['Save']),
            ])
          })(),
        ]),
        el('div.setting', {}, [
          el('span.setting__label', { text: 'Steps' }),
          (() => {
            const input = el('input.entry__value', {
              type: 'text', inputmode: 'numeric', value: profile?.stepTarget ?? DEFAULT_STEP_TARGET,
              'aria-label': 'Daily step target',
            })
            return el('span.setting__value', {}, [
              input,
              el('button.setup__cadence', {
                type: 'button', onclick: async () => { await daily.setStepTarget(input.value); await load() },
              }, ['Save']),
            ])
          })(),
        ]),
      ]),

      el('section.card', { dataset: { section: 'cadence' } }, [
        el('h2.block__title', { text: 'Tracking cadence' }),
        el('p.block__hint', {
          text: 'Daily trackers reset each morning, while weekly trackers can be completed any day and show progress on Today.',
        }),
        el('div.setup__cadencelist', {}, daily.activities.map((activity) => {
          const current = schedule[activity.id] ?? { cadence: 'off', target: 1 }
          return el('div.setup__cadencerow', {}, [
            el('div.setup__cadencehead', {}, [
              el('span.setup__activityname', { text: activity.name }),
              current.cadence === 'weekly' && el('select.setup__weeklyselect', {
                value: String(current.target),
                'aria-label': `${activity.name} times per week`,
                onchange: async (event) => {
                  await daily.setCadence(activity.id, 'weekly', Number(event.target.value))
                  await load()
                },
              }, WEEKLY_OPTIONS.map((value) => el('option', { value: String(value) }, [`${value}×/wk`]))),
            ]),
            el('div.setup__cadencechoices', {}, [
              cadenceButton(activity, current, 'off', 'Off'),
              cadenceButton(activity, current, 'daily', 'Daily'),
              cadenceButton(activity, current, 'weekly', current.cadence === 'weekly' ? `${current.target}× / week` : 'Weekly'),
              activity.id === 'waist_measurement' && cadenceButton(activity, current, 'biweekly', 'Every 2 weeks'),
            ]),
          ])
        })),
      ]),

      exerciseGroups.size > 0 && el('section.card', { dataset: { section: 'exercise-frequency' } }, [
        el('h2.block__title', { text: 'Exercise frequency' }),
        el('p.block__hint', { text: 'Choose a weekly override or follow the current program target.' }),
        el('div.setup__cadencelist', {}, [...exerciseGroups.values()].sort((a, b) => a.name.localeCompare(b.name)).map((exercise) =>
          el('div.setup__cadencerow', {}, [
            el('div.setup__cadencehead', {}, [
              el('span.setup__activityname', { text: exercise.name }),
              el('select.setup__weeklyselect', {
                value: exerciseTargets[exercise.id] ? String(exerciseTargets[exercise.id]) : '',
                'aria-label': `${exercise.name} weekly frequency`,
                onchange: async (event) => {
                  await workout.setExerciseFrequencyTarget(exercise.id, event.target.value === '' ? null : Number(event.target.value))
                  await load()
                },
              }, [
                el('option', { value: '' }, [`Program (${exercise.programTarget}×/week)`]),
                ...WEEKLY_OPTIONS.map((value) => el('option', { value: String(value) }, [`${value}×/wk`])),
              ]),
            ]),
          ]))),
      ]),

      maintenance && el('section.card', { dataset: { section: 'data' } }, [
        el('h2.block__title', { text: 'Your data' }),
        el('p.block__hint', {
          text: 'Save a full backup or restore an earlier one, then confirm before replacing data on this device.',
        }),
        el('p.setting', {}, [
          el('span.setting__label', { text: 'Device storage' }),
          el('span.setting__value', {
            dataset: { storageProtected: String(protection?.persisted === true) },
            text: protection?.persisted
              ? 'Protected'
              : protection?.supported === false ? 'Browser managed' : 'Backup recommended',
          }),
        ]),
        !protection?.persisted && el('p.block__hint', {
          text: 'This browser may clear local data, so keep a recent backup.',
        }),
        el('div.confirm-sheet__actions', {}, [
          el('button.button', {
            type: 'button', disabled: exportBusy, dataset: { action: 'backup' },
            onclick: async () => {
              exportBusy = true
              preparedExport = null
              exportMessage = 'Preparing full backup…'
              await load()
              try {
                preparedExport = await maintenance.backup()
                if (typeof navigator.share !== 'function') {
                  // Desktop browsers keep the familiar one-click download.
                  saved = downloadExport(preparedExport.document, clock)
                  exportMessage = 'Backup download requested.'
                  preparedExport = null
                } else {
                  exportMessage = 'Ready. Tap Share / save JSON to Files.'
                }
              } catch {
                exportMessage = 'Could not prepare backup. Your data is unchanged.'
              } finally { exportBusy = false; await load() }
            },
          }, [exportBusy ? 'Preparing…' : 'Prepare full backup']),
          el('button.button', {
            type: 'button', disabled: exportBusy, dataset: { action: 'training-export' },
            onclick: async () => {
              exportBusy = true
              preparedExport = null
              exportMessage = 'Preparing training export…'
              await load()
              try {
                const [sessions, setLogs, exercises, programs] = await Promise.all([
                  storage.getAll('sessions'), storage.getAll('setLogs'),
                  storage.getAll('exercises'), storage.getAll('programs'),
                ])
                const document = {
                  app: 'tempered', kind: 'training-export', exportedAt: clock.nowIso(),
                  data: { sessions, setLogs, exercises, programs },
                }
                preparedExport = {
                  filename: `tempered-training-${clock.today()}.json`,
                  json: JSON.stringify(document),
                }
                exportMessage = 'Ready. Tap Share / save JSON to Files.'
              } catch {
                exportMessage = 'Training export failed. Your data is unchanged.'
              } finally { exportBusy = false; await load() }
            },
          }, ['Prepare training-only JSON']),
          preparedExport && el('button.button.button--primary', {
            type: 'button', dataset: { action: 'save-prepared' },
            onclick: () => {
              // Start sharing synchronously within this separate user gesture.
              try {
                savePreparedExport(preparedExport, clock).then((result) => {
                  saved = result.filename
                  exportMessage = result.mode === 'share'
                    ? 'Share sheet closed. Confirm the JSON is in Files.'
                    : 'Download started. Look in Files / Downloads.'
                  load()
                }).catch((error) => {
                  exportMessage = error?.name === 'AbortError'
                    ? 'Share cancelled; prepared file is still ready.'
                    : 'Sharing failed. Please try again.'
                  load()
                })
              } catch {
                exportMessage = 'Unable to open file sharing. Your data is unchanged.'
                load()
              }
            },
          }, ['Share / save JSON']),
          (() => {
            const input = el('input', {
              type: 'file', accept: 'application/json,.json', hidden: true,
              dataset: { action: 'restore-file' },
              onchange: async (event) => {
                const file = event.target.files?.[0]
                if (!file) return
                restoreBusy = true
                restoreNotice = ''
                restorePlan = null
                restoreName = file.name
                await load()
                try {
                  const plan = maintenance.previewRestore(await readFileAsText(file))
                  if (!plan.ok) restoreNotice = plan.message
                  else restorePlan = plan
                } catch {
                  restoreNotice = 'That file could not be read; nothing has changed.'
                }
                restoreBusy = false
                await load()
              },
            })
            return el('label.button', { dataset: { action: 'restore-picker' } }, [
              icon('history'), restoreBusy ? 'Reading…' : 'Restore backup', input,
            ])
          })(),
        ]),
        exportMessage && el('p.notice', { role: 'status', text: exportMessage }),
        saved && el('p.notice', { dataset: { saved: '' }, text: `Saved ${saved}.` }),
        restoreNotice && el('p.notice', { dataset: { restoreError: '' }, text: restoreNotice }),
        restorePlan && el('div.notice', { dataset: { restorePreview: '' } }, [
          el('strong', { text: restoreName || 'Tempered backup' }),
          el('span', { text: [
            `${restorePlan.summary.sessions ?? 0} workouts`,
            `${restorePlan.summary.setLogs ?? 0} sets`,
            `${restorePlan.summary.dayLogs ?? 0} daily logs`,
            `${restorePlan.summary.plannerItems ?? 0} tasks`,
          ].join(' · ') }),
          restorePlan.dateRange && el('span', {
            text: `History: ${shortDate(restorePlan.dateRange.from)} to ${shortDate(restorePlan.dateRange.to)}`,
          }),
          el('span', { text: 'Restoring replaces data on this device.' }),
          el('button.button.button--danger', {
            type: 'button', disabled: restoreBusy, dataset: { action: 'restore-confirm' },
            onclick: async () => {
              restoreBusy = true
              await load()
              try {
                await maintenance.restoreBackup(restorePlan, { confirm: 'replace' })
              } catch {
                restoreBusy = false
                restoreNotice = 'The restore could not be completed; your existing data is unchanged.'
                await load()
              }
            },
          }, [restoreBusy ? 'Restoring…' : 'Confirm and replace']),
        ]),
      ]),

      el('section.card', { dataset: { section: 'brand' } }, [
        el('img.lfms__settings-logo',{src:new URL('../../../branding/lfms/logo-full.svg',import.meta.url).href,alt:'Less Fat More Strong'}),
        el('p.block__hint',{text:'Less Fat More Strong · Strength, nutrition and recovery. Your existing Tempered data stays on this device.'}),
      ]),
      el('section.card', { dataset: { section: 'credits' } }, [
        el('h2.block__title', { text: 'Credits' }),
        el('p.block__hint', {
          text: 'Movement images from free-exercise-db and upstream Everkinetic are attributed under Creative Commons Attribution-ShareAlike 4.0, with provenance in the exercise image source file.',
        }),
        el('p.block__hint', {
          text: 'Third-party exercise art has licences separate from the app’s source code and first-party art.',
        }),
        el('p.block__hint',{text:'Food illustrations: 16 locally bundled Wikimedia Commons CC0 photographs. Sources and licenses are recorded in art/food/catalog.json.'}),
        el('p.setting', {}, [
          el('a', {
            href: 'https://github.com/yuhonas/free-exercise-db',
            target: '_blank', rel: 'noopener noreferrer', text: 'free-exercise-db',
          }),
          el('a', {
            href: 'https://creativecommons.org/licenses/by-sa/4.0/',
            target: '_blank', rel: 'noopener noreferrer', text: 'Creative Commons Attribution-ShareAlike 4.0',
          }),
        ]),
        el('p.block__hint', {}, [
          'Plantar fascia stretch photo cropped from ',
          el('a', {
            href: 'https://doi.org/10.3390/biomedicines12081729',
            target: '_blank', rel: 'noopener noreferrer', text: 'Covelli et al. (2024), Figure 1(d)',
          }),
          '. © 2024 the authors. ',
          el('a', {
            href: 'https://creativecommons.org/licenses/by/4.0/',
            target: '_blank', rel: 'noopener noreferrer', text: 'Creative Commons Attribution 4.0',
          }),
          '.',
        ]),
        el('p.block__hint', {}, [
          'Arch roll photo from the ',
          el('a', {
            href: 'https://www.usmarshals.gov/sites/default/files/media/document/FIT-readiness-program.pdf#page=145',
            target: '_blank', rel: 'noopener noreferrer', text: 'U.S. Marshals Service Tennis Ball Guide',
          }),
          '. Calf stretch photos from the ',
          el('a', {
            href: 'https://upload.wikimedia.org/wikipedia/commons/f/f6/U._S._Public_Health_Service_Commissioned_Corps_Annual_Physical_Fitness_Test_Training_Guide%2C_version_1.0.pdf#page=26',
            target: '_blank', rel: 'noopener noreferrer', text: 'U.S. Public Health Service APFT Training Guide',
          }),
          '.',
        ]),
      ]),

      el('section.card', { dataset: { section: 'version' } }, [
        el('h2.block__title', { text: 'Build' }),
        el('p.setting', {}, [
          el('span.setting__label', { text: 'Version' }),
          el('span.setting__value', { dataset: { version: '' }, text: VERSION }),
        ]),
        el('p.setting', {}, [
          el('span.setting__label', { text: 'Last updated' }),
          el('span.setting__value', { dataset: { builddate: '' }, text: shortDate(BUILD_DATE) }),
        ]),
        el('p.block__hint', {
          text: 'The service worker replaces its cache whenever this version changes.',
        }),
        update && el('p.notice', { dataset: { update: String(update.changed) } }, [
          update.changed
            ? `Updated — was ${update.before}, now ${update.after}.`
            : `No change — ${update.after} is the newest build on the server.`,
        ]),
        maintenance && el('button.button', {
          type: 'button', disabled: busy, dataset: { action: 'check-updates' },
          onclick: async () => {
            busy = true
            await load()
            await maintenance.checkForUpdates()
          },
        }, [icon('history'), 'Check for updates']),
      ]),

      maintenance && el('section.card', { dataset: { section: 'reset' } }, [
        el('h2.block__title', { text: 'Reset all data' }),
        el('p.block__hint', {
          text: 'This cannot be undone; it erases sessions, sets, daily logs, and setup data on this device.',
        }),
        el('p.block__hint', { text: 'Save a backup from Your data before erasing this device.' }),
        el('label.reset__confirm', {}, [
          el('span.setting__label', { text: `Type ${RESET_PHRASE.toLowerCase()} to confirm` }),
          el('input.entry__value.reset__input', {
            type: 'text', value: typed, autocapitalize: 'none',
            'aria-label': `Type ${RESET_PHRASE.toLowerCase()} to confirm the reset`,
            oninput: (event) => {
              typed = event.target.value
              const button = root.querySelector('[data-action="reset"]')
              if (button) button.disabled = !armed()
            },
          }),
        ]),
        el('button.button.button--danger', {
          type: 'button', disabled: !armed(), dataset: { action: 'reset' },
          onclick: async () => {
            const result = await maintenance.resetEverything({ confirmation: typed })
            if (!result.ok) { typed = ''; await load() }
          },
        }, ['Erase everything']),
      ]),
    ])
  }

  async function refresh() {
    update = maintenance?.updateResult() ?? null
    busy = false
    await load()
  }

  return { root, refresh }
}
