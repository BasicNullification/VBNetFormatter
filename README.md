# VB.NET Formatter

A lightweight VB.NET formatter for Visual Studio Code, written in TypeScript.

**Early development — v0.1.0 pre-release.** The extension currently leaves your code unchanged. Work is focused on recognizing VB.NET source safely before adding formatting rules.

## Project goals

- Fast, lightweight formatting for `.vb` files.
- Preserve code behavior, comments, literals, Unicode and line endings.
- Handle incomplete or unsupported code conservatively.
- Keep the formatting engine independent of VS Code, with no runtime npm dependencies.

The scope is formatting. Language services such as IntelliSense, diagnostics and debugging are outside the project scope.

## Current capabilities

- A document-formatting provider for VS Code's Visual Basic (`vb`) language mode.
- A lossless tokenizer covering names, comments, strings, numeric/date literals, selected directive headers and a growing subset of interpolated strings.
- Automated checks for source preservation, token offsets and repeatable formatting.

Indentation, spacing and keyword casing are planned. Source-changing formatting rules, extension-specific settings and Prettier configuration compatibility are not implemented yet. Syntax coverage is incomplete; see the [tokenizer reference](docs/tokenizer.md#overview) for details.

## Try it locally

You need VS Code 1.96 or newer, Node.js 20+ and npm. From the project directory:

```powershell
npm ci
npm test
```

Open the project in VS Code and press **F5** using **Run VB.NET Formatter**. In the Extension Development Host, open a `.vb` file, choose **Format Document With...**, and select **VB.NET Formatter**. The document should stay unchanged at this stage.

Activation and basic coexistence with VB.NET Language Support have passed a [VS Code smoke check](docs/host-validation.md#vs-code-smoke-completion-on-2026-12-23). See the [development guide](docs/development.md#validation-and-host-smoke-tests) for the repeatable checklist and verification limits.

## Documentation and contributing

Start with the [technical documentation](docs/README.md) for an architecture overview and links to the supporting guides.

- [Development guide](docs/development.md): setup, project structure, validation and host smoke tests, including Visual Studio 2026.
- [Tokenizer reference](docs/tokenizer.md): supported syntax, preservation guarantees, limitations and VB.NET specification references.

Contributions should focus on small, independently testable improvements that preserve source behavior. See the [implementation principles](docs/development.md#implementation-principles) and run the [development checks](docs/development.md#build-and-run) before submitting changes.
