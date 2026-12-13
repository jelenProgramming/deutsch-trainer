// Leitner boxes: every verb sits in box 1-5. Box 1 comes up the most, box 5 the least.
// Right answer = one box up, wrong answer = straight back to box 1.
// boxes is a plain object { 'praesens:fahren': 3, ... }, a verb that isn't in it yet is in box 1.
const STORAGE_KEY = 'dt_leitner_v1'
const BOX_COUNT = 5
const BOX_WEIGHTS = [10, 6, 3, 2, 1] //box 1 is 10x more likely to come up than box 5

export function cardId(tense, inf) {
  return tense + ':' + inf //only tense + verb, the pronoun is random, "do you know fahren" is one fact, not six
}

export function loadBoxes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && typeof saved === 'object') return saved
  } catch {
    //broken JSON or storage blocked, just start fresh
  }
  return {}
}

function saveBoxes(boxes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(boxes))
  } catch {
    //private mode / quota full, the boxes still work in memory until reload
  }
}

export function boxOf(boxes, id) {
  return boxes[id] || 1
}

export function moveCard(boxes, id, correct) {
  const newBoxes = { ...boxes } //copy, React only re-renders if it gets a new object
  if (correct) newBoxes[id] = Math.min(boxOf(boxes, id) + 1, BOX_COUNT)
  else newBoxes[id] = 1
  saveBoxes(newBoxes)
  return newBoxes
}

// weighted random pick, imagine every verb gets a slice of a line as long as its weight
// (box 1 = 10, box 5 = 1), then I throw a random point on the line and see whose slice it hit
export function pickVerb(boxes, tense, verbs) {
  let total = 0
  for (const verb of verbs) total += BOX_WEIGHTS[boxOf(boxes, cardId(tense, verb.inf)) - 1]

  let roll = Math.random() * total
  for (const verb of verbs) {
    roll -= BOX_WEIGHTS[boxOf(boxes, cardId(tense, verb.inf)) - 1]
    if (roll <= 0) return verb
  }
  return verbs[verbs.length - 1] //only reached on float rounding, roll can stay a hair above 0
}

export function countBoxes(boxes, tense, verbs) {
  const counts = [0, 0, 0, 0, 0] //how many verbs are in box 1..5
  for (const verb of verbs) counts[boxOf(boxes, cardId(tense, verb.inf)) - 1]++
  return counts
}
