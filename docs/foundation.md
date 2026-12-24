# Foundation acceptance scope

[Documentation](README.md) · [Development guide](development.md#development-milestones) · [Tokenizer reference](tokenizer.md)

Foundation (0.1) establishes a tested lexical baseline and verifies the development hosts. It does not require a complete VB.NET parser. At Foundation completion the formatter returned the original source and the provider returned no edits; subsequent behavior is documented in the [formatting rules](formatting.md). Completing a lexical topic does not establish a safe source-changing formatting boundary.

## Coverage review

The initial 2026-12-22 scope review examined `src/formatter/lexer.ts`, the [regression suite](../src/test/formatter.test.ts), the standalone engine and the extension provider. At that checkpoint the automated suite passed 438 tests, including source reconstruction, contiguous UTF-16 offsets and no-op/idempotence checks. Recognition assertions and preservation fixtures provide different evidence: the original XML fixture passed preservation checks but did not prove XML recognition.

| Area | Foundation baseline | Review result |
| --- | --- | --- |
| Identifiers and Unicode | Documented plain/bracketed names, Unicode categories, bounded attached type characters and exact UTF-16 offsets. | Recognition and fallback tests exist; declaration validation and normalization are excluded. |
| Whitespace and comments | Zs/tab grouping, physical newlines, apostrophe/REM comments and bounded explicit continuations. | Boundary, recovery and preservation tests exist; logical-line assembly is excluded. |
| Ordinary literals | Documented string/character, integer/fraction/exponent/suffix and date/time shapes. | Recognition and malformed/incomplete fallback tests exist; value/range validation is excluded. |
| Directives | Region, conditional constant/branch, external source/checksum and warning headers. | Header recognition, BOM and recovery tests exist; arguments, nesting and branch evaluation are excluded. |
| Interpolation | Single-line text, name/member/dictionary holes, alignment and the documented raw format subset. | Recognition, whole-candidate fallback, offsets and opaque-content tests exist; general expressions and multiline interpolation are excluded. |
| XML | The bounded opaque forms specified below. | Bounded single-line XML comments, CDATA and empty elements have individual recognition/fallback tests. Combined recognition/recovery review passes for these subsets; broader XML remains unsupported and has preservation coverage only. |
| Host compatibility | VS Code activation/coexistence and Visual Studio 2026 loading/build. | Initially unverified; subsequent manual checks passed for the documented [VS Code sample](host-validation.md#vs-code-smoke-completion-on-2026-12-23) and [Visual Studio sample](host-validation.md#visual-studio-smoke-completion-on-2026-12-23). |

The detailed character sets, supported boundaries and limitations in the [tokenizer reference](tokenizer.md#contents) define the existing baseline. Additional numeric forms, Unicode boundary extensions, directive semantics and interpolation expression support are not prerequisites for closing the foundation tokenizer topic. They require separate scope decisions and regression coverage.

The implemented subsets are documented under [XML comments](tokenizer.md#xml-comments), [CDATA](tokenizer.md#cdata-sections) and [empty elements](tokenizer.md#empty-xml-elements). The final bounded-tokenizer review and subsequent host records supersede the initial scope checkpoint; broader syntax and host compatibility remain outside this bounded acceptance.

## Remaining XML acceptance scope

Foundation requires bounded, single-line opaque recognition for three XML shapes. These are lexical subsets, without XML evaluation or changes to their contents:

- Complete XML comments delimited by `<!--` and `-->`, with no internal `--` or trailing content hyphen. See the VB [XML comment grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#xml-comments) and [literal parts](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/xml-literals/xml-comment-literal#parts).
- Complete CDATA sections delimited by `<![CDATA[` and `]]>`. Embedded-expression-looking text remains opaque. See the [CDATA literal syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/xml-literals/xml-cdata-literal#syntax) and [remarks](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/xml-literals/xml-cdata-literal#remarks).
- Empty elements of the form `<name/>`, with an unprefixed ASCII name matching `[A-Za-z_][A-Za-z0-9_.-]*` and optional XML space/tab before `/>`. Attributes, namespace prefixes and embedded expressions are excluded. See the [element literal syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/xml-literals/xml-element-literal#syntax).

For the initial comment and CDATA subsets, contents are printable ASCII, Zs spaces or tabs, subject to each delimiter rule. Other Unicode contents remain preserved through fallback. Every supported candidate must close before a physical newline. Failed candidates consume only the opening `<` before ordinary tokenization resumes; this is lossless recovery, not protection of an entire unsupported XML region.

Each form needs exact recognition and UTF-16 offset assertions, delimiter/adjacency tests, opaque strings/comments, malformed and incomplete candidates, every supported physical newline, and preservation/idempotence coverage. XML-looking text inside comments, strings and recognized interpolation must retain its existing opaque boundaries. Recognition does not validate whether an XML literal is legal at its source location.

Nested/paired elements, attributes, namespaces, document declarations, processing instructions, embedded VB expressions, multiline XML and broader XML character coverage remain under [advanced XML/interpolation tracking](https://github.com/BasicNullification/VBNetFormatter/issues/21). This baseline does not remove those requirements. Before any source-changing rule is enabled, that rule must demonstrate that unsupported XML and ambiguous contexts remain unchanged; ordinary fallback tokens alone cannot justify edits.

## Readiness review

The bounded tokenizer review passed on 2026-12-22 with `npm run check` and `npm test` (465 tests including build). Existing individual syntax tests cover the reviewed baseline and all three XML subsets. Additional cross-syntax regression tests verify:

- Exact mixed token streams and UTF-16 offsets across BOM, supplementary names, attached type characters, formatted interpolation, directives, numeric/date/character literals, XML and explicit continuations, using every physical newline.
- XML tokens do not create directive starts or act as REM separators on the same line; ordinary whitespace and newline rules still apply.
- Malformed XML fallback can recover into a different supported XML form, interpolation, numbers, dates or next-line directives.
- Local recognition of `<child/>` inside unsupported paired XML does not protect or validate its parent region. Mixed-source reconstruction and no-op/idempotence remain exact.

No lexer changes were needed in this review. The tokenizer acceptance scope is implemented and verified, satisfying [issue #4](https://github.com/BasicNullification/VBNetFormatter/issues/4). This conclusion covers a bounded lexical baseline, not a complete VB.NET parser, XML safety for future edits, performance certification or host compatibility. At this review checkpoint the engine returned source unchanged without using the tokenizer, and the provider returned no edits. Advanced contexts remain in issue #21. Every source-changing rule still needs explicit preservation coverage for unsupported syntax.

## Completion gates

The [tokenizer foundation issue](https://github.com/BasicNullification/VBNetFormatter/issues/4) is complete for the bounded scope above: all three XML subsets have recognition/fallback tests, their limits are documented and the cross-syntax readiness review passed. Record actual check results; do not infer recognition from a preservation fixture or infer host activation from a build.

The [VS Code host checks](https://github.com/BasicNullification/VBNetFormatter/issues/5) and [Visual Studio 2026 checks](https://github.com/BasicNullification/VBNetFormatter/issues/6) are complete for the recorded [VS Code](host-validation.md#vs-code-smoke-completion-on-2026-12-23) and [Visual Studio](host-validation.md#visual-studio-smoke-completion-on-2026-12-23) smoke samples. Foundation is complete at 6 of 6 topics (100%). Milestone percentages count closed issues, not table rows or completed development slices. The next milestone is [Indentation](development.md#development-milestones); Foundation completion does not establish safety for future source-changing rules.
