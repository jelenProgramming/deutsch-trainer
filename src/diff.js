// Shows where a wrong answer went off. Not a real diff (LCS/Myers), for one verb form this is enough:
// strip what matches from the left, strip what matches from the right, whatever is left in the middle is the mistake.
// e.g. typed "fahrst", expected "fährst" -> same "f", same "hrst", middle: typed "a", expected "ä"
export function charDiff(typed, expected) {
  let start = 0
  while (start < typed.length && start < expected.length && typed[start] === expected[start]) start++ //same from the left

  let endTyped = typed.length
  let endExpected = expected.length
  //same from the right, but never past start, otherwise "gehe" vs "gehhe" would count the same 'h' twice
  while (endTyped > start && endExpected > start && typed[endTyped - 1] === expected[endExpected - 1]) {
    endTyped--
    endExpected--
  }

  return {
    prefix: expected.slice(0, start),
    typedMiddle: typed.slice(start, endTyped), //the wrong part
    expectedMiddle: expected.slice(start, endExpected), //what should be there instead
    suffix: expected.slice(endExpected),
  }
}
