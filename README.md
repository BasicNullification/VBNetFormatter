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

The provider registers for the vb language identifier and deliberately returns no edits. The standalone engine is a no-op, and the tokenizer preserves raw source. Complete ASCII bracketed identifiers such as `[Class]` and `[_value2]` are recognized as distinct `bracketedIdentifier` tokens, including their brackets and original casing. Malformed, incomplete and non-ASCII bracketed names retain the existing word/punctuation tokenization. Strings and apostrophe comments remain opaque. The tokenizer does not yet fully recognize VB.NET syntax (e.g. XML literals, interpolation or Unicode bracketed identifiers).

Bracketed-name recognition follows the ASCII subset of the [VB lexical grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar): a letter followed by letters, digits or underscores, or a leading underscore followed by at least one such character. It does not validate declarations or surrounding syntax, and does not treat doubled closing brackets as an escape sequence.

Unbracketed names such as `café`, `日本語`, decomposed `é` and supplementary Unicode letters are grouped into `word` tokens using the categories in the [VB identifier grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar). Starts accept letters (Lu/Ll/Lt/Lm/Lo), letter numbers (Nl) and connectors (Pc); continuations also accept decimal digits (Nd), nonspacing/spacing combining marks (Mn/Mc) and formatting characters (Cf). Scanning advances by complete code points while offsets remain UTF-16 code units. Raw spelling, case, combining sequences and formatting characters are retained without normalization. This is word grouping, not identifier validation: keywords and lone connectors (including the existing `_` case) remain words, and identifier type characters remain separate. Non-start digits/marks, symbols and lone surrogates retain fallback tokenization. Unicode bracketed names still use separate brackets and fallback word tokens. Recognition uses the host JavaScript runtime's Unicode category data; XML/interpolation context and Unicode whitespace/line-break recognition remain unsupported. A Unicode continuation prevents a word beginning with `REM` from being recognized as the ASCII REM keyword.

Complete character literals such as `"A"C`, `"é"c` and `""""c` are recognized as distinct `character` tokens including the suffix, following the [VB character literal grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar). Recognition requires ASCII quotes, exactly one non-surrogate BMP character (or a doubled quote), an immediately attached `C`/`c`, and the same supported suffix boundaries listed below for numbers. Empty or longer contents, supplementary characters, lone surrogates, Unicode line separators U+2028/U+2029, incomplete quotes and unsupported suffix boundaries retain string/word/punctuation tokenization. For example, `"ab"c` stays a string plus `c`, as does `"a"Class` with its separate `Class` word. No character decoding, normalization or source changes occur. Smart quotes and XML/interpolation context remain unsupported.

Case-insensitive `REM` comments are recognized at the start of a physical line, after `:`, or after spaces/tabs following code. The keyword must be followed by a space, tab, newline or end of input. The comment token includes the keyword and all remaining text before CR/LF; `_` does not continue it onto the next line. This supports the standalone and trailing forms in Microsoft's [REM documentation](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/rem-statement). Member access through `.` or `!` (including intervening spaces/tabs), bracketed names, strings and apostrophe comments are excluded. Non-ASCII separators, a leading BOM before REM, and XML/interpolation contexts are not recognized by this rule.

Consecutive ASCII decimal digits are grouped into `number` tokens, retaining leading zeros and exact text without numeric conversion or range validation. Decimal tokens also include an immediately attached integral suffix: case-insensitive `S`, `I`, `L`, `US`, `UI`, `UL`, or `%`/`&`, following the [VB integer literal grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar). Suffix recognition requires EOF, ASCII space/tab/CR/LF, or supported punctuation (`(`, `)`, `,`, `.`, `:`, `+`, `-`, `*`, `/`, `\`, `^`, `=`, `<`, `>`, apostrophe or double quote) after the suffix. Other suffix boundaries conservatively retain component tokens; for example, `42ULong` remains `42` and `ULong`. An attached `34&` is one number token; `34 & 2` retains a separate `&` operator. Signs remain separate, and digits inside recognized identifiers, strings and comments keep their existing token boundaries.

Decimal integer tokens also retain single underscores between ASCII digits, such as `001_234` and `1_000_000UL`, matching the common grouped form in Microsoft's [digit-separator examples](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/data-types/ushort-data-type). Group sizes are unrestricted. Leading, trailing, repeated and suffix-adjacent underscores are outside this supported subset and retain component tokenization: `_123` is a word, `12__345` is `12` plus `__345`, and `1_234_` is `1_234` plus `_`. Recognition never crosses whitespace or a newline.

Hexadecimal integers are recognized as `number` tokens with a case-insensitive `&H` prefix and at least one ASCII hex digit (`0–9`, `A–F`, `a–f`). Single underscores between digits, one optional underscore immediately after the prefix, and the same bounded integral suffixes are supported, following Microsoft's [hexadecimal literal examples](https://learn.microsoft.com/en-us/dotnet/visual-basic/programming-guide/language-features/data-types/type-characters). Spelling is preserved without conversion or range checking. `D` and `F` are hex digits. Missing-digit prefixes such as `&H` or `&H_` retain their existing punctuation/word tokens; unsupported tails retain the recognized numeric prefix plus separate components (for example, `&HFFG` becomes `&HFF` and `G`).

Binary integers use a case-insensitive `&B` prefix and at least one ASCII `0` or `1`, following Microsoft's [binary literal examples](https://learn.microsoft.com/en-us/dotnet/visual-basic/programming-guide/language-features/data-types/type-characters). They support the same single separators, optional single separator after the prefix, and bounded integral suffixes as hexadecimal tokens. Missing-digit prefixes such as `&B_` retain punctuation/word tokens. Invalid tails remain separate: `&B102` becomes `&B10` plus `2`, and `&B10F` becomes `&B10` plus `F`. Recognition preserves raw text without interpreting or validating the value.

Octal integers use a case-insensitive `&O` prefix and at least one ASCII digit `0–7`, following Microsoft's [octal literal reference](https://learn.microsoft.com/en-us/dotnet/visual-basic/programming-guide/language-features/data-types/type-characters). They support the same single separators, optional single separator after the prefix, and bounded integral suffixes as binary and hexadecimal tokens. Missing-digit prefixes such as `&O_` retain punctuation/word tokens. Invalid tails remain separate: `&O078` becomes `&O07` plus `8`, and `&O07F` becomes `&O07` plus `F`. Recognition preserves raw text without conversion or range validation.

Unsuffixed decimal fractions such as `12.5`, `.5` and `1_234.50_00` are recognized as single `number` tokens. Recognition requires an ASCII digit immediately after the decimal point, consistent with the [VB floating-point grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar). Single separators between digits are supported on either side of the point, and all zeros and digits remain unchanged. Signs stay separate. A trailing dot (`12.`) and member access (`12.ToString`) keep their existing boundaries. Base-prefixed and integrally suffixed numbers do not absorb fractional tails; adjacent unsupported components may still be tokenized separately (for example, `&HFF.5` becomes `&HFF` and `.5`).

Decimal integers and fractions can include an `E`/`e` exponent with an optional `+`/`-` and at least one ASCII digit, following the [VB exponent grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar). Examples include `1E3`, `1.25e-2`, `.5E+1` and `1e1_000`; single separators between exponent digits retain their original spelling. Exponent signs stay inside the number while expression signs stay separate. Incomplete forms such as `1e+` keep `1`, `e` and `+` as separate tokens. Exponents are not attached to base-prefixed integers or integrally suffixed forms; hex `E` remains a hex digit. No exponent value is calculated or range-checked.

Decimal integers, fractions and exponents include attached case-insensitive `D`, `F`, `R`, or symbolic `@`, `!`, `#` suffixes, following the [VB floating-point literal grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar). Examples include `42D`, `.5!` and `1.25E3F`. The same conservative suffix boundaries listed above apply: `42Double` and `1.25FD` retain separate components. Floating-point suffixes do not attach to base-prefixed integers; hexadecimal `D` and `F` remain digits. Values are never converted or range-checked.

Date-only forms such as `#12/20/2026#` and `# 12-20-2026 #` are recognized as distinct `date` tokens, including both hashes and optional space/tab padding inside them. Recognition follows the date-only shape in the [VB date literal grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar): three nonempty ASCII digit groups in month/day/year order with matching `/` or `-` separators and no internal spacing. Digits and leading zeros are retained without conversion, calendar/range validation or year-width checks; a `date` token is not proof of a valid date. The closing hash ends the token even when an identifier or punctuation follows. Incomplete dates, mixed separators, digit separators, Unicode digits/whitespace, named months and unsupported date/time components retain fallback tokens. A failed candidate consumes only its opening hash before normal tokenization resumes. Directives remain unsupported, and numeric `#` suffixes keep their existing behavior. Recognition never crosses a newline and does not establish XML/interpolation context.

Time-only forms also use `date` tokens, following the time alternative in the [VB date literal grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar). Supported shapes are `#H:M#`, `#H:M:S#` with optional case-insensitive `AM`/`PM`, and `#H AM#`/`#H PM#` (the space is optional). Examples include `#23:59#`, `#01:02:03 pM#` and `#1AM#`. Each component requires ASCII digits; optional spaces/tabs may surround the contents and precede AM/PM, with no spaces around colons. All digits, zeros, padding and suffix casing are retained without time conversion or range validation. Incomplete components, fractional seconds, extra colons, Unicode separators and time zones keep fallback tokenization. As with date-only forms, recognition requires the closing hash and never crosses a line break.

Combined date/time forms such as `#1/2/2026 12:30#`, `# 01-02-2026 03:04:05 pM #` and `#1/2/2026 1AM#` also form one `date` token. The supported date and time shapes above must be separated by at least one ASCII space or tab, matching the combined alternative in the [VB date literal grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar). Padding, zeros, separators and AM/PM casing are preserved. Missing whitespace, incomplete components, Unicode whitespace, line breaks, fractional seconds, time zones and reversed time/date order remain outside this subset. Calendar validity, numeric ranges and year width are not checked; recognition never changes source text.

Numeric support is incomplete: repeated separators and unsupported date/time forms may span multiple tokens. Fractional and exponent tokens leave integral suffixes separate. Unsupported tails retain their recognized prefix plus separate components. A `number` token alone does not establish a complete literal or a safe formatting boundary in unsupported syntax.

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

Complete the host smoke tests and take Unicode bracketed identifier recognition as the next tokenizer slice. Continue expanding lossless tokenization one syntax construct at a time before implementing indentation. See the local roadmap and agent instructions.
