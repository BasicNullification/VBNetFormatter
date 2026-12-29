# Technical documentation

[Project overview](../README.md)

VB.NET Formatter is a TypeScript extension with a standalone formatting engine and a lossless tokenizer. This documentation covers the implementation, supported syntax and development workflow.

## Architecture and current status

The VS Code provider registers for the `vb` language mode, passes document text and indentation options to the engine, and returns no edits when the output is unchanged or the request is cancelled. The engine uses tokenized physical lines to indent one complete, standalone `Module` containing comments and supported [comment-only Sub members](formatting.md#comment-only-sub-members) and [comment-only Functions](formatting.md#comment-only-module-function-members) with an explicit simple return type and an optional Public/Friend/Private modifier. It also accepts one standalone [comment-only Class](formatting.md#comment-only-class-blocks), with parameterless, comment-only Sub and Function siblings, an optional Public/Friend Class modifier and single Public/Friend/Private/Protected member modifiers. It also accepts one standalone [comment-only Structure](formatting.md#comment-only-structure-blocks), with an optional Public/Friend header modifier and parameterless, comment-only Sub/Function siblings optionally marked Public/Friend/Private. Supported Subs may contain [bare Return statements](formatting.md#bare-return-statements-in-subs). Supported Functions may also contain [literal Return statements](formatting.md#literal-return-statements-in-functions). It returns the entire source unchanged if any line falls outside these bounded shapes.

The tokenizer remains independent of VS Code and supplies lexical tokens to the formatting engine. It groups supported lexical shapes while preserving raw text and UTF-16 offsets. It does not resolve names, evaluate expressions or validate complete VB.NET syntax. Token recognition alone does not establish a safe formatting boundary.

The engine remains independent of VS Code, with no runtime npm dependencies. Changes should preserve semantics, literals, comments, XML contents, Unicode and line endings, and leave ambiguous syntax unchanged. See the [implementation principles](development.md#implementation-principles).

## Guides and references

| Document                                     | Contents                                                                                                         |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [Development guide](development.md)          | Prerequisites, build commands, project structure, contribution principles and manual host validation.            |
| [Automated testing](testing.md)              | Unit and isolated VS Code host commands, CI, version selection and validation limits.                            |
| [Formatting rules](formatting.md)            | Supported source-changing rules, options, preservation boundaries and limitations.                               |
| [Tokenizer reference](tokenizer.md)          | Supported lexical subsets, token boundaries, fallback behavior, limitations and VB.NET specification references. |
| [Foundation acceptance scope](foundation.md) | Coverage review, remaining bounded XML requirements, deferred contexts and completion gates.                     |
| [Host validation record](host-validation.md) | Reusable VB smoke fixture, host observations and outstanding verification.                                       |

Useful starting points:

- [Build and run](development.md#build-and-run) the extension locally.
- Review the [project structure](development.md#project-structure) before changing the implementation.
- Check [syntax coverage](tokenizer.md#contents) before extending a tokenizer rule.
- Run the [validation and host smoke tests](development.md#validation-and-host-smoke-tests) when assessing changes.

## Validation boundaries

Automated tests cover source reconstruction, token offsets, recovery boundaries, exact indentation output and preservation/idempotence. Preservation fixtures include unsupported syntax; passing those fixtures does not imply syntax recognition. The [VS Code host smoke sample](host-validation.md#vs-code-smoke-completion-on-2026-12-23) verifies activation and basic coexistence with VB.NET Language Support, and the [Visual Studio 2026 sample](host-validation.md#visual-studio-smoke-completion-on-2026-12-23) verifies solution/project loading and the npm-driven build. The [indentation host sample](host-validation.md#source-changing-indentation-smoke-on-2026-12-23) additionally verifies source-changing Module/Sub output for LF/tabs and CRLF/spaces, repeated formatting and unsupported-input preservation. The [automated host suite](testing.md#extension-host-runner) now checks activation, provider dispatch, exact applied/saved output, repeat calls and unsupported-input preservation in isolation. Cancellation and broader compatibility remain unverified.

## Keeping documentation organized

Keep the root README focused on the user-facing overview and current capabilities. Keep this page as a concise technical overview and index. Add detailed behavior to the relevant supporting guide, and link new guides here so readers have one place to start. See the [documentation guidance](development.md#documentation-changes).
