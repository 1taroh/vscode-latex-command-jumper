'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { activate } = require('../extension');

// Numeric positions model one line of the editor for these command tests.
class Selection {
  constructor(anchor, active) {
    this.anchor = anchor;
    this.active = active;
    this.start = Math.min(anchor, active);
    this.end = Math.max(anchor, active);
  }
}

const content = String.raw`\alpha + \beta + \gamma`;
const registered = new Map();
const window = {};
activate({ subscriptions: [] }, {
  Selection,
  window,
  commands: {
    registerCommand(id, handler) {
      registered.set(id, handler);
      return { dispose() {} };
    }
  }
});

function editorWith(selections, languageId = 'latex') {
  const document = {
    languageId,
    getText: () => content,
    offsetAt: position => position,
    positionAt: offset => offset
  };
  const editor = {
    document,
    selections,
    revealRange(selection) {
      this.revealed = selection;
    }
  };
  window.activeTextEditor = editor;
  return editor;
}

const jumpLeft = registered.get('latexCommandJumper.jumpLeft');
const jumpRight = registered.get('latexCommandJumper.jumpRight');

test('move cursors independently and retain the cursor without a target', () => {
  const unmatched = new Selection(17, 17);
  const editor = editorWith([unmatched, new Selection(2, 2), new Selection(9, 9)]);
  jumpRight();
  assert.deepEqual(editor.selections, [unmatched, new Selection(9, 9), new Selection(17, 17)]);
  assert.equal(editor.selections[0], unmatched);
  assert.equal(editor.revealed, editor.selections[1]);
});

test('jump from the relevant edge of a reversed selection', () => {
  const reversed = new Selection(13, 4);
  const editor = editorWith([reversed]);
  jumpRight();
  assert.deepEqual(editor.selections, [new Selection(17, 17)]);
  editor.selections = [reversed];
  jumpLeft();
  assert.deepEqual(editor.selections, [new Selection(0, 0)]);
  assert.equal(editor.document.getText(), content);
});

test('leave selections unchanged when no jump is available', () => {
  const selections = [new Selection(0, 13)];
  const editor = editorWith(selections);
  jumpLeft();
  assert.equal(editor.selections, selections);
  assert.equal(editor.revealed, undefined);
});

test('ignore non-LaTeX editors and calls without an editor', () => {
  const selections = [new Selection(0, 0)];
  const editor = editorWith(selections, 'plaintext');
  jumpRight();
  assert.equal(editor.selections, selections);
  assert.equal(editor.revealed, undefined);
  window.activeTextEditor = undefined;
  jumpRight();
});
