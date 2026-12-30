const test = require('node:test');
const assert = require('node:assert/strict');
const { scoreAnswers } = require('./logic');

test('scores answers correctly when all answers match', () => {
  const answers = ['A', 'B', 'C'];
  const seed = [{ detail: 'A' }, { detail: 'B' }, { detail: 'C' }];
  const result = scoreAnswers(answers, seed);
  assert.strictEqual(result, 3);
});

test('scores answers correctly when no answers match', () => {
  const answers = ['A', 'B', 'C'];
  const seed = [{ detail: 'X' }, { detail: 'Y' }, { detail: 'Z' }];
  const result = scoreAnswers(answers, seed);
  assert.strictEqual(result, 0);
});

test('scores answers with partial matches', () => {
  const answers = ['A', 'B', 'C'];
  const seed = [{ detail: 'A' }, { detail: 'X' }, { detail: 'C' }];
  const result = scoreAnswers(answers, seed);
  assert.strictEqual(result, 2);
});

test('handles empty arrays correctly', () => {
  const answers = [];
  const seed = [];
  const result = scoreAnswers(answers, seed);
  assert.strictEqual(result, 0);
});
