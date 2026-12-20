# VB.NET Formatter

A lightweight formatter-only VS Code extension written in TypeScript. Initial development scaffold, version 0.1.0.

## Prerequisites

- VS Code stable (minimum supported version 1.96)
- Node.js 20+ and npm (development only)
- Optional: Visual Studio 2026 with the JavaScript/TypeScript project system and Node.js tooling

## Start development

From the project directory:

```powershell
npm ci
npm run check
npm test
```

Open this directory in VS Code and press F5 to launch an Extension Development Host. Open a .vb file and choose Format Document. If another formatter is installed, select VB.NET Formatter in Format Document With.

Open the .slnx file in Visual Studio for project navigation and npm-driven builds. Install dependencies manually first; Visual Studio does not automatically run npm install in this scaffold. VS Code is the supported extension debug host.

## Current behavior

The provider registers for the vb language identifier and deliberately returns no edits. The standalone engine is a no-op, and the starter tokenizer preserves raw source. It does not yet fully recognize VB.NET syntax (e.g. XML literals, interpolation, REM comments or Unicode identifiers).

This is a foundation for adding safe formatting rules in small slices, not a working production formatter. No runtime npm dependencies. Development dependencies are pinned by the tracked package-lock.json. The extension identifier is `basicnullification.vbnet-formatter`.

## Foundation validation

The automated suite checks exact source reconstruction, contiguous UTF-16 token offsets, string/comment boundaries, newline token boundaries, and no-op formatting with spaces and tabs. Fixtures include incomplete syntax, Unicode, directives, interpolation and XML. Preservation coverage does not imply that the tokenizer recognizes those constructs.

Host smoke tests still need to be run; successful unit tests do not verify extension activation or compatibility with other extensions:

1. Run `npm ci`, `npm run check` and `npm test`. The test command also builds `dist/extension.js`.
2. In VS Code stable, press F5 using **Run VB.NET Formatter**. In the Extension Development Host, open a `.vb` file and confirm its language mode is **Visual Basic** (`vb`).
3. Choose **Format Document With...**, select **VB.NET Formatter**, and confirm the document stays unchanged. Use **Developer: Show Running Extensions** to confirm activation and check the Debug Console for errors.
4. Repeat with the VB.NET extensions you normally use enabled. Confirm the language identifier remains `vb`, the formatter remains selectable, and the existing default formatter is respected. Record the extension names and versions when reporting results.
5. In Visual Studio 2026, open `VBNetFormatter.slnx`, confirm project loading, and build the solution after installing dependencies. Confirm the npm build succeeds. Extension debugging remains in VS Code.

The shared `.vscode/launch.json` and `.vscode/tasks.json` provide the F5 launch and build task. `AGENTS.md` and `ROADMAP.md` are local planning files and intentionally remain untracked.

## Next step

Complete the host smoke tests, then expand lossless tokenization one syntax construct at a time before implementing indentation. See the local roadmap and agent instructions.
