# VB.NET Formatter

[![Tests](https://github.com/BasicNullification/VBNetFormatter/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/BasicNullification/VBNetFormatter/actions/workflows/test.yml) [![Latest release](https://img.shields.io/github/v/release/BasicNullification/VBNetFormatter?include_prereleases)](https://github.com/BasicNullification/VBNetFormatter/releases) [![VS Code: 1.96+](https://img.shields.io/badge/VS%20Code-1.96%2B-007ACC)](package.json) [![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](tsconfig.json) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

A lightweight VB.NET formatter for Visual Studio Code, written in TypeScript.

**Early development — v0.1.0 pre-release.** Initial indentation supports standalone `Module`, `Class` and `Structure` blocks with comments and parameterless `Sub` members, including bare `Return` statements. These blocks also support bounded `Function` members with literal `Return` statements. Most VB.NET code is still left unchanged.

## Project goals

- Fast, lightweight formatting for `.vb` files.
- Preserve code behavior, comments, literals, Unicode and line endings.
- Handle incomplete or unsupported code conservatively.
- Keep the formatting engine independent of VS Code, with no runtime npm dependencies.

The scope is formatting. Language services such as IntelliSense, diagnostics and debugging are outside the project scope.

## Current capabilities

- A document-formatting provider for VS Code's Visual Basic (`vb`) language mode.
- A lossless tokenizer covering names, comments, strings, numeric/date literals, selected directive headers and a growing subset of interpolated strings.
- Initial indentation for standalone `Module`/`Class`/`Structure` blocks and their bounded `Sub` and `Function` members, using editor spaces/tabs settings.
- Automated checks for source preservation, token offsets and repeatable formatting.

Other executable statements, member/block forms, spacing and keyword casing are planned. Extension-specific settings, project configuration files and optional EditorConfig support are planned. See the [formatting scope](docs/formatting.md#comment-only-module-blocks) and [tokenizer reference](docs/tokenizer.md#overview) for current limits.

## Try it locally

You need VS Code 1.96 or newer, Node.js 22+ and npm for development. From the project directory:

```powershell
npm ci
npm test
```

Open the project in VS Code and press **F5** using **Run VB.NET Formatter**. In the Extension Development Host, open a `.vb` file, choose **Format Document With...**, and select **VB.NET Formatter**. Only the [supported Module](docs/formatting.md#comment-only-module-blocks), [comment-only Class](docs/formatting.md#comment-only-class-blocks) and [comment-only Structure](docs/formatting.md#comment-only-structure-blocks) shapes are formatted; other documents stay unchanged.

Activation and basic coexistence with VB.NET Language Support have passed a [VS Code smoke check](docs/host-validation.md#vs-code-smoke-completion-on-2026-12-23), and initial indentation has passed a [source-changing host check](docs/host-validation.md#source-changing-indentation-smoke-on-2026-12-23). See the [development guide](docs/development.md#validation-and-host-smoke-tests) for the repeatable checklist and verification limits.

## Documentation and contributing

Start with the [technical documentation](docs/README.md) for an architecture overview and links to the supporting guides.

- [Development guide](docs/development.md): setup, project structure, validation and host smoke tests, including Visual Studio 2026.
- [Automated testing](docs/testing.md): one-command validation, isolated VS Code host tests and CI.
- [Tokenizer reference](docs/tokenizer.md): supported syntax, preservation guarantees, limitations and VB.NET specification references.

Contributions should focus on small, independently testable improvements that preserve source behavior. See the [implementation principles](docs/development.md#implementation-principles) and run the [development checks](docs/development.md#build-and-run) before submitting changes.
