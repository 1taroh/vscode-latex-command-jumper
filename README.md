# LaTeX Command Jumper

A lightweight Visual Studio Code extension that moves the cursor directly to the starts of LaTeX commands. It runs on demand and has no runtime dependencies or telemetry.

## Shortcuts

| Shortcut (Windows) | Action |
| --- | --- |
| Alt+Left | Jump to the previous LaTeX command start |
| Alt+Right | Jump to the next LaTeX command start |

The shortcuts apply when the editor has focus and the language mode is LaTeX (`latex`). You can change them in VS Code's Keyboard Shortcuts editor. On Windows they take precedence over the default history shortcuts in LaTeX editors.

Each cursor moves to the nearest command start strictly in the chosen direction, across lines if needed. A jump lands immediately before the backslash. A double backslash (`\\`) counts as one stop, and a trailing single backslash also counts. A selection jumps from its left edge when moving left and its right edge when moving right. It collapses on success. Each cursor or selection stays in place if there is no target in that direction.

## Example

Here `¦` marks a jump target.

```latex
¦\bm{A} + ¦\alpha + ¦\mathcal{L}_{12}
¦\left¦\{ x ¦\right¦\}
¦\\
```

## Migrating from the Select By prototype

Remove the two custom Alt+Left and Alt+Right shortcuts that invoke `moveby.regex`. User shortcuts take precedence over extension defaults. You can keep Select By installed for other commands.

## Package and install locally

Use VS Code 1.74 or later. From the repository root, run the following commands with Node.js and npm available.

```sh
npx @vscode/vsce package --no-dependencies
code --install-extension latex-command-jumper-0.1.0.vsix
```

You can also choose **Extensions: Install from VSIX...** in the Command Palette and select the generated file.

## Test

Run the automated tests from the repository root with Node.js 22 or later.

```sh
node --test
```

To start an Extension Development Host from source, run `code --extensionDevelopmentPath="$PWD"` from the repository root in PowerShell. Open a `.tex` file and confirm the status bar shows LaTeX. Use the example above with the `¦` markers removed.

### v0.1.0 verification

The following checks passed in an isolated Extension Development Host on Windows with VS Code 1.151.1.

- The `.tex` file opened in LaTeX mode. Alt+Left and Alt+Right moved to command starts, including across lines, with neither Select By nor Bracket Jumper loaded.
- Ctrl+Left and Ctrl+Right retained standard word movement in LaTeX.
- Alt+Left and Alt+Right retained editor history navigation from a Plain Text editor.
- With Bracket Jumper 1.1.8 loaded alongside LaTeX Command Jumper as a development extension, Ctrl+Alt+Left and Ctrl+Alt+Right moved between brackets, and Alt+Left and Alt+Right continued to move between command starts.

The VSIX installed successfully via the VS Code CLI into a separate temporary profile and was listed as `local.latex-command-jumper@0.1.0`.

## License

[Apache License 2.0](LICENSE).
