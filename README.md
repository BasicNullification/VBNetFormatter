# VB.NET Formatter

A lightweight formatter-only VS Code extension written in TypeScript. Initial development scaffold, version 0.1.0.

## Prerequisites

- VS Code stable (minimum supported version 1.96)
- Node.js 20+ and npm (development only)
- Optional: Visual Studio 2026 with the JavaScript/TypeScript project system and Node.js tooling

## Start development

From the project directory:

```powershell
npm install
npm run check
npm test
```

Open this directory in VS Code and press F5 to launch an Extension Development Host. Open a .vb file and choose Format Document. If another formatter is installed, select VB.NET Formatter in Format Document With.

Open the .slnx file in Visual Studio for project navigation and npm-driven builds. Install dependencies manually first; Visual Studio does not automatically run npm install in this scaffold. VS Code is the supported extension debug host.

## Current behavior

The provider registers for the vb language identifier and deliberately returns no edits. The standalone engine is a no-op, and the starter tokenizer preserves raw source. It does not yet fully recognize VB.NET syntax (e.g. XML literals, interpolation, REM comments or Unicode identifiers).

This is a foundation for adding safe formatting rules in small slices, not a working production formatter. No runtime npm dependencies. The publisher is a local placeholder; change it before publishing to the Marketplace. No package lock is included until dependencies can be installed.

## Next step

Validate the scaffold and tests before implementing the first indentation slice. See the roadmap and agent instructions.
