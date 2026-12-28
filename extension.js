'use strict';

const { commandOffsets, jumpOffset } = require('./navigation');

function jump(vscode, direction) {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document.languageId !== 'latex') {
    return;
  }

  const { document } = editor;
  const offsets = commandOffsets(document.getText());
  const previousSelections = editor.selections;
  const selections = previousSelections.map(selection => {
    const edge = direction === 'left' ? selection.start : selection.end;
    const target = jumpOffset(offsets, document.offsetAt(edge), direction);
    if (target === undefined) {
      return selection;
    }
    const position = document.positionAt(target);
    return new vscode.Selection(position, position);
  });

  const firstMoved = selections.find((selection, index) => selection !== previousSelections[index]);
  if (firstMoved) {
    editor.selections = selections;
    editor.revealRange(firstMoved);
  }
}

function activate(context, vscode = require('vscode')) {
  context.subscriptions.push(
    vscode.commands.registerCommand('latexCommandJumper.jumpLeft', () => jump(vscode, 'left')),
    vscode.commands.registerCommand('latexCommandJumper.jumpRight', () => jump(vscode, 'right'))
  );
}

module.exports = { activate };
