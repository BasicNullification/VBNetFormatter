# Foundation acceptance scope

[Documentation](README.md) · [Development guide](development.md#development-milestones) · [Tokenizer reference](tokenizer.md)

Foundation (0.1) establishes a tested lexical baseline and verifies the development hosts. It does not require a complete VB.NET parser. The formatter still returns the original source, and the provider returns no edits. Completing a lexical topic does not establish a safe source-changing formatting boundary.

## Coverage review

The 2026-12-22 review examined `src/formatter/lexer.ts`, the [regression suite](../src/test/formatter.test.ts), the standalone engine and the extension provider. The automated suite passes 438 tests, including source reconstruction, contiguous UTF-16 offsets and no-op/idempotence checks. Recognition assertions and preservation fixtures provide different evidence: the XML fixture passes preservation checks but does not prove XML recognition.

| Area | Foundation baseline | Review result |
| --- | --- | --- |
| Identifiers and Unicode | Documented plain/bracketed names, Unicode categories, bounded attached type characters and exact UTF-16 offsets. | Recognition and fallback tests exist; declaration validation and normalization are excluded. |
| Whitespace and comments | Zs/tab grouping, physical newlines, apostrophe/REM comments and bounded explicit continuations. | Boundary, recovery and preservation tests exist; logical-line assembly is excluded. |
| Ordinary literals | Documented string/character, integer/fraction/exponent/suffix and date/time shapes. | Recognition and malformed/incomplete fallback tests exist; value/range validation is excluded. |
| Directives | Region, conditional constant/branch, external source/checksum and warning headers. | Header recognition, BOM and recovery tests exist; arguments, nesting and branch evaluation are excluded. |
| Interpolation | Single-line text, name/member/dictionary holes, alignment and the documented raw format subset. | Recognition, whole-candidate fallback, offsets and opaque-content tests exist; general expressions and multiline interpolation are excluded. |
| XML | The bounded opaque forms specified below. | Bounded single-line XML comments, CDATA and empty elements have individual recognition/fallback tests. Combined readiness review remains open; broader XML has preservation coverage only. |
| Host compatibility | VS Code activation/coexistence and Visual Studio 2026 loading/build. | Unverified; shared launch files and successful TypeScript builds are insufficient evidence. |

The detailed character sets, supported boundaries and limitations in the [tokenizer reference](tokenizer.md#contents) define the existing baseline. Additional numeric forms, Unicode boundary extensions, directive semantics and interpolation expression support are not prerequisites for closing the foundation tokenizer topic. They require separate scope decisions and regression coverage.

XML checkpoint (2026-12-22): `npm run check` and `npm test` pass (459 tests including build). Individual assertions verify opaque single-line comments and CDATA plus bounded empty elements, delimiters, unsupported/incomplete fallback, exact offsets, adjacency and every physical newline. The original 438-test scope review above predates these implementations. Combined cross-syntax readiness review and host checks remain open. See the implemented [XML comment subset](tokenizer.md#xml-comments), [CDATA subset](tokenizer.md#cdata-sections) and [empty-element subset](tokenizer.md#empty-xml-elements).

## Remaining XML acceptance scope

Foundation requires bounded, single-line opaque recognition for three XML shapes. These are lexical subsets, without XML evaluation or changes to their contents:

- Complete XML comments delimited by `<!--` and `-->`, with no internal `--` or trailing content hyphen. See the VB [XML comment grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#xml-comments) and [literal parts](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/xml-literals/xml-comment-literal#parts).
- Complete CDATA sections delimited by `<![CDATA[` and `]]>`. Embedded-expression-looking text remains opaque. See the [CDATA literal syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/xml-literals/xml-cdata-literal#syntax) and [remarks](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/xml-literals/xml-cdata-literal#remarks).
- Empty elements of the form `<name/>`, with an unprefixed ASCII name matching `[A-Za-z_][A-Za-z0-9_.-]*` and optional XML space/tab before `/>`. Attributes, namespace prefixes and embedded expressions are excluded. See the [element literal syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/xml-literals/xml-element-literal#syntax).

For the initial comment and CDATA subsets, contents are printable ASCII, Zs spaces or tabs, subject to each delimiter rule. Other Unicode contents remain preserved through fallback. Every supported candidate must close before a physical newline. Failed candidates consume only the opening `<` before ordinary tokenization resumes; this is lossless recovery, not protection of an entire unsupported XML region.

Each form needs exact recognition and UTF-16 offset assertions, delimiter/adjacency tests, opaque strings/comments, malformed and incomplete candidates, every supported physical newline, and preservation/idempotence coverage. XML-looking text inside comments, strings and recognized interpolation must retain its existing opaque boundaries. Recognition does not validate whether an XML literal is legal at its source location.

Nested/paired elements, attributes, namespaces, document declarations, processing instructions, embedded VB expressions, multiline XML and broader XML character coverage remain under [advanced XML/interpolation tracking](https://github.com/BasicNullification/VBNetFormatter/issues/21). This baseline does not remove those requirements. Before any source-changing rule is enabled, that rule must demonstrate that unsupported XML and ambiguous contexts remain unchanged; ordinary fallback tokens alone cannot justify edits.

## Completion gates

Keep the [tokenizer foundation issue](https://github.com/BasicNullification/VBNetFormatter/issues/4) open until all three XML subsets have recognition/fallback tests, the reference documents their limits, and a final cross-syntax readiness review passes. Record actual check results; do not infer recognition from a preservation fixture or infer host activation from a build.

The Foundation milestone also requires the separate [VS Code host checks](https://github.com/BasicNullification/VBNetFormatter/issues/5) and [Visual Studio 2026 checks](https://github.com/BasicNullification/VBNetFormatter/issues/6). They remain open until manually verified using the [host checklist](development.md#validation-and-host-smoke-tests). Milestone percentages count closed issues, not table rows or completed development slices.
