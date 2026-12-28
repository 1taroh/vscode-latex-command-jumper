# Implementation specification — LaTeX Command Jumper

Status: requirements for the first implementation (v0.1.0).  
Project: `vscode-latex-command-jumper`  
Extension display name: **LaTeX Command Jumper**  
License: Apache-2.0.

## 1. Objective

Create a very small Visual Studio Code extension for moving the text cursor between LaTeX command starts. The motivating workflow is writing mathematical LaTeX documents with three independent kinds of navigation:

| Shortcut (Windows) | Navigation |
| --- | --- |
| Left / Right | Character (VS Code) |
| Ctrl+Left / Ctrl+Right | Word (VS Code) |
| Alt+Left / Alt+Right | LaTeX command start (this extension) |
| Ctrl+Alt+Left / Ctrl+Alt+Right | Bracket (a separate extension, e.g. Bracket Jumper) |

A working prototype using Select By's `moveby.regex` and custom keybindings has already been tried by the project owner and works well. This project replaces that prototype with a dedicated, auditable implementation, removing the dependency on Select By and the need to maintain separate user keybindings.

Bracket Jumper is mentioned only to describe the workflow; it must not be an extension dependency.

## 2. Navigation rules

Use a deliberately lightweight, lexical definition of a command start, not a complete TeX tokenizer.

- A jump target is the position immediately **before** a backslash (U+005C) that starts a command.
- Move to the strictly previous or strictly next jump target, respectively. Both directions land immediately to the **left** of the target backslash, not after the command or its argument.
- If already at a target, skip that target when moving in either direction.
- Search across line boundaries in the active document. Do not wrap from the end of the document to the beginning or vice versa.
- If there is no target in the chosen direction, keep the cursor (or selection) unchanged.
- Consecutive backslashes represent pairs for this purpose: within a maximal run of backslashes, only offsets 0, 2, 4, … are targets. Thus `\\` has exactly one stop; `\\\alpha` has two stops (the line break and `\alpha`).
- Command names, arguments, braces, operators, spaces and other characters are not inspected and are not additional jump targets.
- A lone, incomplete backslash is a target, even during typing.
- An invocation must not change the document content. Reveal the resulting cursor position if needed.
- The default keybindings and commands are active for the `latex` language ID only. A command invoked directly outside that language or without an active editor should do nothing.

The implementation is intentionally based on literal backslashes. It does not distinguish comments, verbatim environments, catcodes, mathematical contexts or macro definitions.

### Examples

In the following text, `¦` marks a jump target; it is not actually part of the document.

```latex
¦\alpha + ¦\beta
¦\bm{A}_1 + ¦\mathcal{L}_{22}
¦\bm{¦\mathcal{L}}
¦\left[ ¦\bm{A} + ¦\bm{B} ¦\right]
¦\left¦\{ x ¦\right¦\}
¦\section*{Title}
¦\\
¦\\¦\alpha
¦\\¦\\
¦\mathcal{L}_¦\mathrm{Kron} = ¦\mathcal{L}_1
```

Note that `\left\{` deliberately has two targets, while `\left[` has one. There is no need to identify composite delimiters or match braces.

## 3. Selection and cursor edge cases

For a collapsed selection, search from its current position. For a non-empty selection, search strictly before its start when moving left and strictly after its end when moving right. Collapse it to the target on success; otherwise leave it unchanged.

Handle each existing cursor independently, preserving cursors with no target. Use the editor's existing selection order and let VS Code apply its normal handling of coincident selections. Do not create additional cursors.

Only plain movement is in scope. Do not add Shift+Alt selection shortcuts in v0.1.0.

## 4. VS Code integration

- Extension package name: `latex-command-jumper`.
- Declare two commands, for example `latexCommandJumper.jumpLeft` and `latexCommandJumper.jumpRight`, with readable Command Palette titles.
- Contribute default keybindings in the extension manifest:

  | Command | Key | When |
  | --- | --- | --- |
  | Jump Left | `alt+left` | `editorTextFocus && editorLangId == latex` |
  | Jump Right | `alt+right` | `editorTextFocus && editorLangId == latex` |

- Users may change the keybindings with VS Code's standard Keyboard Shortcuts UI. No additional setting or user `keybindings.json` entry should be required for normal use.
- Ensure the active editor is supported even if a command is invoked outside its keybinding context.
- Standard VS Code editor commands outside LaTeX files must remain unaffected.
- On Windows the keybindings are intentionally overriding the editor's default history navigation only in LaTeX files. Other platforms can use the same defaults if supported; Windows is the primary acceptance-test platform.
- For compatibility with the prototype, do not change standard Ctrl+arrow word movement or Ctrl+Alt+arrow bracket movement.

## 5. Implementation guidance and constraints

Prefer the smallest maintainable implementation, written independently of Select By. Plain JavaScript/CommonJS using only the VS Code API is sufficient. A separate pure function for identifying jump offsets and finding the next/previous offset will allow tests without launching a VS Code instance.

A simple linear scan over the document's UTF-16 string is sufficient: skip two backslashes when the current backslash is followed by another, otherwise skip one; collect the offset at each such start. Find the closest offset strictly less/greater than the caret's current offset. Use `TextDocument.offsetAt()` and `positionAt()` to convert between offsets and VS Code positions. The already validated Select By regex matched the same candidate positions:

```regex
(?<=(?:^|[^\\])(?:\\\\)*)\\
```

The regex is a reference behavior, not a mandatory implementation approach; a straightforward linear scanner may be easier to audit and avoids complex lookbehind.

- No runtime npm dependencies or dependencies on other extensions.
- No external parser, Tree-sitter, LaTeX engine or macro expansion.
- No external processes, network calls, telemetry, file writes/reads outside the active editor, clipboard access, dynamic code execution (`eval` / `Function`), or modification of user settings.
- No background polling or continuous parsing; activate on demand and run only on command invocation.
- No extra UI, themes, visual highlighting, settings panel, configuration flags, or unrelated editing features.
- Avoid bundlers, frameworks and build steps unless actually needed. Keep code readable and easily reviewable. Use built-in Node tooling for unit tests where practical.
- Do not copy the implementation of Select By or Bracket Jumper. The behavior is designed independently here.

## 6. Acceptance tests

At minimum, add automated unit tests for the pure navigation logic.

| Input (notation: `¦` is a stop) | Expected targets |
| --- | --- |
| empty document | none |
| `A + B` | none |
| `¦\alpha` | one, at offset 0 |
| `¦\bm{A} + ¦\beta` | two |
| `¦\\` | one, at the first backslash |
| `¦\\¦\alpha` | two |
| `¦\\¦\\` | two |
| `¦\left¦\{` | two |
| `a¦\b` followed by a newline and `¦\c` | both lines' targets |
| Document ending in a single backslash | last backslash is a target |

Also verify navigation, not merely target detection:

- From `¦\alpha + \beta`, Right lands on `\alpha + ¦\beta`; Left returns to `¦\alpha + \beta`.
- From inside the first command in `\alpha + \beta`, Left goes to the start of `\alpha`; Right goes to the start of `\beta`.
- At the first target, Left does not move; at the last target, Right does not move.
- From the middle of a two-backslash run, searching left finds the first backslash; searching right skips that run's second backslash.
- Multi-line input, including CRLF and non-ASCII text, works without offset errors.
- Multiple cursors each move to their own nearest target; an unmatched cursor is retained.
- An existing selection collapses to the target when a jump succeeds, with the document unchanged.

Manually check in an Extension Development Host:

1. Open a LaTeX document whose language ID is `latex`.
2. Confirm Alt+Left / Alt+Right jumps to the specified positions.
3. Confirm Ctrl+Left / Ctrl+Right retains the standard word movement.
4. Open a non-LaTeX editor and confirm the extension's default shortcuts do not override its usual behavior.
5. Confirm it operates with Select By and Bracket Jumper disabled or uninstalled, and that it does not interfere with Bracket Jumper when that separate extension is enabled.
6. Document any checks not actually performed; do not claim untested behavior was verified.

## 7. Migration, packaging and completion

- Document testing, local installation and VSIX packaging instructions in the README. A VSIX should be installable without additional runtime packages.
- Existing prototype users must remove only the two old user-defined `Alt+Left` / `Alt+Right` bindings that invoke `moveby.regex`; user keybindings take precedence over extension defaults. They may keep Select By for unrelated functions. Do not automatically rewrite preferences.
- Set Apache-2.0 in package metadata, retain the repository's LICENSE, and use the specified project/display names.
- Deliver the minimal source, manifest, tests, and updated README. A versioned VSIX is desirable for local testing where the environment supports packaging.
- Do not publish to the VS Code Marketplace, create publisher accounts, or enable unrelated integrations in this implementation task. Marketplace publication is a separate owner decision.

## 8. References

- VS Code extension API: https://code.visualstudio.com/api/references/vscode-api
- Extension manifest contribution points: https://code.visualstudio.com/api/references/contribution-points#contributes.keybindings
- Keyboard shortcut configuration: https://code.visualstudio.com/docs/configure/keybindings
- Select By (prototype only): https://github.com/rioj7/select-by
