'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { commandOffsets, jumpOffset } = require('../navigation');

const slash = '\\';
const markedExamples = [
  '',
  'A + B',
  String.raw`¦\alpha`,
  String.raw`¦\bm{A} + ¦\beta`,
  String.raw`¦\\`,
  String.raw`¦\\¦\alpha`,
  String.raw`¦\\¦\\`,
  String.raw`¦\left¦\{`,
  String.raw`a¦\b` + '\n' + String.raw`¦\c`,
  'end¦' + slash,
  '数😀¦' + slash + 'a\r\n式¦' + slash + 'b'
];

for (const marked of markedExamples) {
  test('command targets in ' + JSON.stringify(marked), () => {
    const expected = [];
    let input = '';
    for (const character of marked) {
      if (character === '¦') {
        expected.push(input.length);
      } else {
        input += character;
      }
    }
    assert.deepEqual(commandOffsets(input), expected);
  });
}

test('jump strictly in either direction without wrapping', () => {
  const offsets = commandOffsets(String.raw`\alpha + \beta`);
  assert.equal(jumpOffset(offsets, 0, 'right'), 9);
  assert.equal(jumpOffset(offsets, 9, 'left'), 0);
  assert.equal(jumpOffset(offsets, 3, 'left'), 0);
  assert.equal(jumpOffset(offsets, 3, 'right'), 9);
  assert.equal(jumpOffset(offsets, 0, 'left'), undefined);
  assert.equal(jumpOffset(offsets, 9, 'right'), undefined);
  assert.equal(jumpOffset([], 0, 'left'), undefined);
  assert.equal(jumpOffset([], 0, 'right'), undefined);
});

test('jump across a paired backslash, CRLF and non-ASCII text', () => {
  const offsets = commandOffsets('😀' + slash.repeat(2) + '\r\n数' + slash + 'c');
  assert.equal(jumpOffset(offsets, 3, 'left'), 2);
  assert.equal(jumpOffset(offsets, 3, 'right'), 7);
  assert.equal(jumpOffset(offsets, 7, 'left'), 2);
});
