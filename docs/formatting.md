# Formatting rules

[Documentation](README.md) · [Project overview](../README.md) · [Tokenizer reference](tokenizer.md)

The standalone engine currently supports one bounded declaration shape. It validates the entire document before returning any changed source. Unsupported code leaves the entire document unchanged, including any otherwise supported Module elsewhere in that document. Token recognition alone does not authorize indentation inside XML or other unsupported contexts.

## Comment-only Module blocks

A document may contain one `Module name` line, a body containing only blank lines and comment-only lines, and one `End Module` line. Blank lines and comments may also precede or follow the block. Both boundary lines may have trailing comments. Keywords are recognized case-insensitively and retain their original spelling.

For example, this input:

```vb
  Module Example
' Keep this text exactly.
      End Module
```

becomes, with four-space indentation:

```vb
Module Example
    ' Keep this text exactly.
End Module
```

The declaration and terminator move to column zero. Body comments receive one indentation level. Only leading ASCII spaces/tabs on these lines change; blank-line whitespace, comments outside the block, inline spacing, trailing whitespace and comment contents remain exact. Apostrophe comments (including the tokenizer's curly apostrophes) and `REM` comments are opaque. Code-looking text inside a comment is preserved.

Names must be a single word or complete bracketed identifier recognized by the tokenizer, separated from `Module` by ASCII spaces/tabs. A lone underscore is excluded. Names retain their Unicode spelling without normalization. This is a lexical boundary check, not compiler validation of reserved words, declarations, name resolution or project context.

The bounded declaration/terminator shape follows Microsoft's [Module syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/module-statement#syntax). The formatter currently excludes the optional attributes, access modifiers and member statements shown in that syntax.

## Options and preservation

The engine receives `tabSize` and `insertSpaces` from the editor. Spaces use `tabSize` characters per level; tabs use one tab. A positive integer tab size from 1 through 32 is supported. Invalid or unsupported option values return the original source without throwing or allocating an excessive indentation string. These are editor options, not new extension-specific settings.

CRLF, LF, CR, U+2028 and U+2029 are preserved individually, including mixed line endings and the presence or absence of a final newline. One initial BOM is retained. Non-ASCII whitespace tokens and unsupported controls (including vertical tab, form feed and NEL) cause whole-document preservation. Unicode within recognized names and comments remains raw.

## Unsupported contexts and verification

Member declarations/bodies, Class/Structure/Namespace blocks, multiple or nested modules, modifiers, attributes, Option/Imports statements, directives, continuations and incomplete boundaries are not formatted. Strings, interpolation and XML outside comments also cause whole-document preservation, even when the tokenizer recognizes an individual literal. This includes multiline XML text and attributes containing apparent VB declarations or comments.

Tests verify exact output with spaces/tabs, idempotence, unchanged non-whitespace tokens, mixed line endings/BOM/Unicode, and whole-document fallback after tentative edits. The existing unsupported-syntax preservation fixtures remain unchanged. This rule has not yet received a source-changing VS Code host smoke check; earlier [host validation](host-validation.md) exercised the no-op Foundation engine. These tests do not establish complete VB.NET syntax validation or broad host compatibility.
