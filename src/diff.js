// Lightweight character-level diff for showing exactly where a wrong
// answer went astray. Not a full LCS/Myers diff - just aligns from the
// left and from the right and marks the mismatched middle, which is
// enough for single-word verb forms (no reordering to worry about).
export function charDiff(input, expected) {
  const a = input, b = expected
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start++ //same from the left

  //same from the right, but never past start, otherwise "gehe" vs "gehhe" would count the same 'h' twice
  let endA = a.length, endB = b.length
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--
    endB--
  }

  return {
    prefix: b.slice(0, start),
    typedMiddle: a.slice(start, endA), //the wrong part
    expectedMiddle: b.slice(start, endB), //what should be there instead
    suffix: b.slice(endB), //same in both words, "fahrst" vs "fährst" -> "f" + "a"/"ä" + "hrst"
  }
}
