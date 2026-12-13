import { test } from 'node:test'
import assert from 'node:assert/strict'
import { charDiff } from './diff.js'

// the "You" row is prefix + typedMiddle + suffix, so those three have to give back exactly what was typed
test('prefix + typedMiddle + suffix is the typed word', () => {
  const diff = charDiff('fahrst', 'fährst')
  assert.equal(diff.typedMiddle, 'a')
  assert.equal(diff.expectedMiddle, 'ä')
  assert.equal(diff.prefix + diff.typedMiddle + diff.suffix, 'fahrst') //before the fix the row showed only "fa"
  assert.equal(diff.prefix + diff.expectedMiddle + diff.suffix, 'fährst')
})

test('extra letter in the middle', () => {
  const diff = charDiff('gehhe', 'gehe')
  assert.equal(diff.typedMiddle, 'h')
  assert.equal(diff.expectedMiddle, '')
  assert.equal(diff.prefix + diff.typedMiddle + diff.suffix, 'gehhe')
})
