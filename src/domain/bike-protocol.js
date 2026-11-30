const easy = 'Easy pedaling. Let your breathing settle.'
const phase = (label, seconds, cue) => ({ label, seconds, cue })
const intervalPhases = [phase('Warm up', 300, 'Gradually build from easy to moderate.')]
for (let n = 1; n <= 5; n++) {
  intervalPhases.push(phase('Hard ' + n + ' of 5', 60, 'Vigorous, controlled pace. You can say only a few words.'))
  intervalPhases.push(phase('Easy ' + n + ' of 5', 60, easy))
}
intervalPhases.push(phase('Cool down', 180, easy))
const phasesById = {
  steady: [phase('Warm up', 120, easy), phase('Steady ride', 600, 'Moderate pace. You can talk in sentences.'), phase('Cool down', 120, easy)],
  intervals: intervalPhases,
}
export function bikeProtocol(id) {
  if (!Object.hasOwn(phasesById, id)) return null
  const phases = phasesById[id]
  return { title: id === 'steady' ? 'Steady bike' : 'Bike intervals', phases, seconds: phases.reduce((sum, p) => sum + p.seconds, 0) }
}
export function bikePhase(protocol, elapsed) {
  let end = 0
  for (const p of protocol.phases) {
    end += p.seconds
    if (elapsed < end) return { ...p, remaining: Math.ceil(end - elapsed) }
  }
  return { label: 'Ride complete', cue: 'Save your actual time.', remaining: 0 }
}
