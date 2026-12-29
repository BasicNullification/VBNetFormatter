# Development guide

[Documentation](README.md) · [Project overview](../README.md) · [Tokenizer reference](tokenizer.md)

## Prerequisites

- VS Code stable (minimum supported version 1.96)
- Node.js 22+ and npm (required by the development-only VS Code test runner)
- Optional: Visual Studio 2026 with the JavaScript/TypeScript project system and Node.js tooling

## Build and run

From the project directory:

```powershell
npm ci
npm run check
npm test
npm run test:host
```

`npm run check` runs strict TypeScript checking. `npm test` builds the project and runs the unit tests. `npm run test:host` launches isolated automated VS Code integration checks. `npm run test:all` runs all three layers; see [automated testing](testing.md#commands) for setup, version selection and CI. Use `npm run build` for a build alone or `npm run watch` while developing.

The npm scripts use the project's pinned TypeScript version. VS Code can use a newer bundled version: `compilerOptions.types` explicitly includes `node` so the existing `@types/node` dependency supplies built-in modules and globals such as `node:fs` and `__dirname` in both environments. TypeScript 6 no longer automatically includes every visible ambient type package; see the [types option](https://www.typescriptlang.org/tsconfig/types).

Open this directory in VS Code and press F5 using **Run VB.NET Formatter** to launch an Extension Development Host. Open a `.vb` file and choose **Format Document With...**, then **VB.NET Formatter**. The provider formats the [supported Module](formatting.md#comment-only-module-blocks), [comment-only Class](formatting.md#comment-only-class-blocks) and [comment-only Structure](formatting.md#comment-only-structure-blocks) shapes and leaves other documents unchanged.

Open `VBNetFormatter.slnx` in Visual Studio 2026 for project navigation and npm-driven builds. Install dependencies manually first; Visual Studio does not automatically run npm install in this scaffold. VS Code is the supported extension debug host.

## Project structure

- `src/extension.ts`: VS Code formatter registration and cancellation handling.
- `src/formatter/`: standalone formatting engine and lossless tokenizer, independent of VS Code.
- `src/test/formatter.test.ts`: tokenizer and preservation tests.
- `src/test/host/`: isolated VS Code launcher and provider integration assertions.
- `.github/workflows/test.yml`: Windows/Linux automated validation.
- `.vscode/launch.json` and `.vscode/tasks.json`: shared extension debug launch and build task.
- `VBNetFormatter.slnx` and `VBNetFormatter.esproj`: Visual Studio entry point.

## Implementation principles

Use strict TypeScript and conservative, context-aware tokenization. Preserve source semantics, literals, comments, XML contents, line endings, Unicode and exact UTF-16 offsets. Leave ambiguous or unsupported syntax unchanged; formatting must be deterministic and idempotent. There are no runtime npm dependencies, and development dependencies are pinned by the tracked `package-lock.json`.

## Validation and host smoke tests

The automated suite checks exact source reconstruction, contiguous UTF-16 token offsets, string/comment boundaries, newline token boundaries, and exact formatting/preservation with spaces and tabs. Fixtures include incomplete syntax, Unicode, directives, interpolation and XML. Preservation coverage does not imply that the tokenizer recognizes those constructs.

The [automated host suite](testing.md#extension-host-runner) verifies activation, provider dispatch, exact edits, saved output and repeat-call behavior in an isolated VS Code instance. Unit tests alone do not establish host integration. Use manual smoke checks for UI behavior and coexistence with other extensions. The validation record documents the completed [VS Code smoke sample](host-validation.md#vs-code-smoke-completion-on-2026-12-23) and [Visual Studio 2026 loading/build check](host-validation.md#visual-studio-smoke-completion-on-2026-12-23), with their limits:

Use the [reusable fixture and host validation record](host-validation.md#reusable-vs-code-fixture) to record actual results and outstanding checks.

1. Run `npm ci`, `npm run check` and `npm test`. The test command also builds `dist/extension.js`.
2. In VS Code stable, press F5 using **Run VB.NET Formatter**. In the Extension Development Host, open a `.vb` file and confirm its language mode is **Visual Basic** (`vb`).
3. Choose **Format Document With...**, select **VB.NET Formatter**, and confirm the document stays unchanged. Use **Developer: Show Running Extensions** to confirm activation and check the Debug Console for errors.
4. Repeat with the VB.NET extensions you normally use enabled. Confirm the language identifier remains `vb`, the formatter remains selectable, and the existing default formatter is respected. Record the extension names and versions when reporting results.
5. In Visual Studio 2026, open `VBNetFormatter.slnx`, confirm project loading, and build the solution after installing dependencies. Confirm the npm build succeeds. Extension debugging remains in VS Code.

The shared `.vscode/launch.json` and `.vscode/tasks.json` provide the F5 launch and build task. `AGENTS.md` and `ROADMAP.md` are local planning files and intentionally remain untracked.

## Documentation changes

Keep the root README focused on the project overview, current capabilities and how to try it. Keep the [documentation hub](README.md) as a concise technical overview and index of supporting guides. Put tokenizer rules, supported boundaries, fallback cases and syntax limitations in the [tokenizer reference](tokenizer.md). Keep build instructions and host validation here. Link new guides from the hub, and link external references to the relevant section fragment whenever available.

## Development milestones

Foundation (0.1) is complete: the [bounded lexical baseline and tokenizer readiness review](foundation.md#readiness-review), [VS Code activation/coexistence smoke checks](host-validation.md#vs-code-smoke-completion-on-2026-12-23) and [Visual Studio 2026 project loading/build](host-validation.md#visual-studio-smoke-completion-on-2026-12-23) are verified for their documented samples. General XML and interpolation expressions remain in Advanced Syntax (0.5).

**Current milestone — Indentation (0.2):** introduce conservative indentation for supported declarations, member bodies and control-flow blocks, including nesting, incomplete code, and tabs versus spaces. Each source-changing rule needs explicit safety and regression coverage, including preservation of unsupported XML and ambiguous contexts.

Indentation feature work has resumed after the automated integration testing capability from Settings and Tooling (0.6) was brought forward, reviewed and merged. The [automated host suite](testing.md) is available; [issue #26](https://github.com/BasicNullification/VBNetFormatter/issues/26) retains the remaining settings/cancellation acceptance. Existing milestone acceptance criteria remain in place.

**Upcoming milestone — Whitespace and punctuation (0.3):** add context-aware operator spacing, punctuation and member-access rules while preserving meaningful whitespace and continuations. Keep unsupported contexts unchanged and verify preservation and idempotence for each supported rule.

Track completion through the [GitHub milestones](https://github.com/BasicNullification/VBNetFormatter/milestones). Each milestone groups broad outcome-based issues with acceptance checklists. Its percentage reflects completed issues, not estimated effort or individual checklist items. Update those checklists at meaningful checkpoints and close an issue only when its acceptance criteria are implemented and verified. Keep partial work and unverified host checks open; avoid duplicate milestone issues for individual slices unless a separate deliverable is needed.

Update this section when milestone status or scope changes. Keep individual development slices and immediate next steps in the local `ROADMAP.md`; they do not require changes to this guide.
