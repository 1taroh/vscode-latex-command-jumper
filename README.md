# vscode-latex-command-jumper
Jump between LaTeX control sequences in Visual Studio Code.

## LaTeX Command Jumper

A lightweight VS Code extension that moves the cursor directly to the starts of LaTeX commands. It is designed to complement native word movement and independent bracket navigation, not to replace them.

**Status:** planned v0.1.0; implementation is not yet included in this repository.

### Planned shortcuts

| Shortcut (Windows) | Action |
| --- | --- |
| Alt+Left | Jump to the previous LaTeX command start |
| Alt+Right | Jump to the next LaTeX command start |

Both move to the position immediately before a backslash. A double backslash (`\\`) is treated as one unit for navigation. These shortcuts are scoped to LaTeX files and will be included in the extension itself.

### Example

`¦` indicates a jump target (not actual source text):

```latex
¦\bm{A} + ¦\alpha + ¦\mathcal{L}_{12}
¦\left¦\{ x ¦\right¦\}
¦\\
```

### Design goals

- Small, readable implementation with no runtime dependencies.
- No network access, telemetry, macro expansion, or external parser.
- Default shortcuts bundled with the extension; no separate settings required.
- Compatible with standard VS Code word movement and optional bracket navigation extensions.

See [SPECIFICATION.md](SPECIFICATION.md) for detailed behavior, constraints, acceptance tests, and migration from the Select By prototype.

## License

[Apache License 2.0](LICENSE).
