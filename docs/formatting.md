# Formatting rules

[Documentation](README.md) · [Project overview](../README.md) · [Tokenizer reference](tokenizer.md)

The standalone engine currently supports bounded standalone Module, Class and Structure shapes, including the procedure, Return, Exit, If, While, Do/Loop, For/Next, Try, With, Using, SyncLock and Select Case subsets below. It validates the entire document before returning any changed source. Unsupported code leaves the entire document unchanged, including any otherwise supported declaration elsewhere in that document. Token recognition alone does not authorize indentation inside XML or other unsupported contexts. Procedure-body indentation levels below describe statements directly inside a procedure; each supported block or Try branch body adds one further level. Select Case adds a level for Case headers and a further level for their bodies.

## Comment-only Module blocks

A document may contain one `[Public | Friend] Module name` line, a body containing blank lines, comment-only lines and optional [supported Sub members](#comment-only-sub-members) or [Function members](#comment-only-module-function-members), and one `End Module` line. Blank lines and comments may also precede or follow the block. Both boundary lines may have trailing comments. Keywords are recognized case-insensitively and retain their original spelling.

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

The bounded declaration/terminator shape follows Microsoft's [Module syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/module-statement#syntax). One optional `Public` or `Friend` modifier is accepted before `Module`, separated by ASCII spaces/tabs, following the documented [Module access modifiers](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/module-statement#parts). Modifier casing and inline spacing remain exact; the declaration still moves to column zero. `Private`, `Protected`, repeated/combined modifiers, attributes and member statements other than the bounded Subs and Functions below remain excluded.

## Comment-only Sub members

Inside the supported Module, zero or more sibling procedures may use the shape `[Public | Friend | Private] Sub name()`, blank/comment-only body lines, then `End Sub`. Both boundary lines may have trailing comments. Keywords retain their original casing. Names follow the same lexical rules as Module names and require ASCII spaces/tabs after `Sub`. Empty parentheses are required; ASCII spaces/tabs before or inside them remain exact.

Sub declarations and terminators receive one indentation level. Sub body comments receive two. Comments between procedures receive the Module's one level. Blank-line whitespace and comments outside the Module retain their original indentation. For example, four-space formatting produces:

```vb
Module Example
    Sub Main()
        ' Keep this text exactly.
    End Sub
    ' Another member can follow.
    Sub Other ( )
    End Sub
End Module
```

An optional single `Public`, `Friend` or `Private` modifier is accepted before `Sub`, separated by ASCII spaces/tabs. Original modifier casing, spacing and trailing comments remain exact; indentation is the same as an unmodified Sub. Modified and unmodified sibling procedures can coexist. Repeated/combined access modifiers and other procedure modifiers are excluded. In particular, `Protected`, `Protected Friend` and `Private Protected` are outside this Module-only subset. The outer Module accepts only its own `Public`/`Friend` subset described above.

This subset follows Microsoft's [Sub syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/sub-statement#syntax) and [access-modifier list](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/sub-statement#parts), restricted by the [Protected declaration-context rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/modifiers/protected#rules). Parameter lists, omitted parentheses, type parameters, attributes, other modifiers, Handles/Implements clauses and executable statements other than the bare Returns, Exit Sub statements and literal-Boolean If blocks described below remain unsupported. Subs must be complete, directly inside the Module and never nested; an invalid or incomplete sibling prevents all formatting.

## Comment-only Module Function members

Inside the supported Module, sibling Functions may use `[Public | Friend | Private] Function name() As TypeName`, blank/comment-only body lines, then `End Function`. Functions and supported Subs may be interleaved. Function boundaries receive one editor-configured indentation level and body comments two; comments between procedures return to the Module's one level. For example, four-space indentation produces:

```vb
Module Example
    Public Function Read() As Integer
        ' Keep this text exactly.
    End Function
End Module
```

Function and return-type names must each be one lexical word or complete bracketed identifier, excluding a lone underscore. This does not validate reserved words, type resolution or compiler semantics. Empty parentheses and an explicit `As` clause are required for this subset, following the [Function syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/function-statement#syntax) and [return-type parts](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/function-statement#parts). ASCII spaces/tabs are required after `Function`, before `As` and between `As` and the type name. Existing spaces/tabs before or inside parentheses remain exact. Keywords are case-insensitive and retain their spelling. Trailing comments on boundaries are opaque; blank lines, outside comments, Unicode, BOM and line endings follow the existing preservation rules.

One optional `Public`, `Friend` or `Private` modifier may precede `Function`, separated by ASCII spaces/tabs. Modifier casing and inline spacing remain exact; modified and unmodified siblings share the same indentation. This follows the [Function access-modifier list](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/function-statement#parts), restricted by the [Protected declaration-context rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/modifiers/protected#rules).

`Protected`, combined/repeated access modifiers, other procedure modifiers, parameters, omitted parentheses/return clauses, generic/qualified/array/nullable return types, attributes, Handles/Implements clauses, other executable statements and nesting remain unsupported. Functions must be complete and directly inside the Module; Class and Structure Functions follow their respective subsets below. Any unsupported line preserves the entire document. A [Module Function host check](host-validation.md#module-function-smoke-on-2026-12-27) verified exact saved LF/tabs-at-4 and CRLF/spaces-at-2 output on unmodified Functions, mixed Sub/Function transitions, repeated formatting and unsupported-input preservation. Later modifier-bearing Module and Class samples are recorded in the [Class Function host check](host-validation.md#class-function-smoke-on-2026-12-27); broader host combinations remain unverified.

## Comment-only Class blocks

A document may instead contain one `[Public | Friend] Class name` declaration, blank/comment-only body lines and optional parameterless, comment-only Sub or Function siblings, then `End Class`. Both boundaries may have trailing comments, and blank lines/comments may precede or follow the block. Class boundaries move to column zero, Class body comments and procedure boundaries receive one editor-configured indentation level, and procedure body comments receive two. Comments between or after procedures return to one level; blank-line whitespace remains exact. Names follow the same lexical word/bracketed-identifier and ASCII separation checks as Module names; casing, inline/trailing spacing, comments, blank lines, Unicode, BOM and physical line endings remain exact.

One optional `Public` or `Friend` modifier may precede `Class`, separated by ASCII spaces/tabs. Raw modifier spelling and spacing remain exact; the declaration still moves to column zero. This follows the [Class access-modifier syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/class-statement#parts) within the standalone subset. `Private`, `Protected`, combined/repeated access modifiers and other type modifiers remain excluded; the [Private declaration-context rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/modifiers/private#rules) also distinguish nested members from source-file declarations. The outer modifier does not change which member access modifiers are supported.

For example, four-space indentation produces:

```vb
Class Example
    Sub Main()
        ' Keep this text exactly.
    End Sub
End Class
```

This bounded shape follows Microsoft's [Class syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/class-statement#syntax), excluding other Class modifiers, attributes, type parameters, Inherits/Implements clauses and members other than the bounded Subs and Functions described here. Subs follow the same lexical name, explicit empty-parentheses, ASCII spacing and preservation rules as the Module subset, with one optional `Public`, `Friend`, `Private` or `Protected` modifier before `Sub`, separated by ASCII spaces/tabs. Modifier casing and inline whitespace remain exact, and modified/unmodified siblings may coexist. This follows the [Sub access-modifier list](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/sub-statement#parts) and the [Protected declaration-context rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/modifiers/protected#rules): `Protected` is accepted on these Class members while remaining excluded from Module Subs and top-level headers. Repeated/combined access modifiers (including `Protected Friend` and `Private Protected`) and other procedure modifiers remain unsupported. Each Sub must be complete and directly inside its Class; nesting, parameters, Handles/Implements clauses and executable statements are excluded. Constructor-shaped names `New` and `[New]` (case-insensitively) are conservatively excluded; Microsoft documents the `New` constructor form in [Sub parts](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/sub-statement#parts). Nested classes and multiple/mixed top-level declarations are also excluded. Any unsupported line preserves the entire document, including tentative indentation changes.

Class Functions use the same parameterless, comment-only shape and simple explicit `As` return-type rules as [Module Functions](#comment-only-module-function-members), with one optional `Public`, `Friend`, `Private` or `Protected` modifier. Functions and Subs may be interleaved; `End Function` returns to Class indentation and each subsequent member retains its own body level. The [Function declaration contexts](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/function-statement#defining-a-function) include Class members; the existing Protected rule applies to Class Functions as well as Subs. Combined/procedure modifiers, parameters, complex return types, other executable statements and nesting remain excluded. See the sampled [Class Function host evidence](host-validation.md#class-function-smoke-on-2026-12-27).

## Comment-only Structure blocks

A document may instead contain one `[Public | Friend] Structure name` declaration, blank/comment-only body lines and optional parameterless, comment-only Sub or Function siblings, then one `End Structure` terminator. Blank lines/comments may precede or follow the block, and declaration/terminator lines may have trailing comments. Structure boundaries move to column zero; Structure body comments and procedure boundaries receive one editor-configured indentation level, and procedure body comments receive two. Comments between or after procedures return to one level. For example, four-space indentation produces:

```vb
Structure Example
    Sub Main()
        ' Keep this text exactly.
    End Sub
End Structure
```

One optional `Public` or `Friend` modifier may precede `Structure`, separated by ASCII spaces/tabs. Raw modifier casing and spacing remain exact, and the declaration still moves to column zero. This uses the [Structure access-modifier syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/structure-statement#parts) within the standalone subset. `Private`, `Protected`, repeated/combined access modifiers and other type modifiers remain excluded. The outer modifier does not change the supported member access levels.

Names follow the same lexical word/bracketed-identifier and ASCII separation checks as Module names. Casing, inline/trailing spacing, comment contents, blank-line whitespace, Unicode, BOM and physical line endings remain exact. This bounded shape follows Microsoft's [Structure syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/structure-statement#syntax) and [method-member list](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/structure-statement#parts); it does not validate declarations or compiler semantics. Subs use explicit empty parentheses and the same ASCII spacing and lexical name checks as the Module/Class subset. Constructor-shaped names `New` and `[New]` (case-insensitively) remain excluded; see the constructor form in [Sub parts](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/sub-statement#parts). Other Structure modifiers, combined/procedure member modifiers, other members, type parameters, attributes, Inherits/Implements clauses, parameters, Handles/Implements clauses, other executable statements and nested/mixed declarations remain unsupported. Each procedure must be complete and directly inside its Structure. An incomplete boundary or unsupported line preserves the entire document, including tentative indentation changes.

Subs may have one Public, Friend or Private modifier before Sub, separated by ASCII spaces/tabs. Modifier casing and inline spacing remain exact, and modified/unmodified siblings may coexist. This follows the [Sub access-modifier list](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/sub-statement#parts) within the [Structure member declaration rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/structure-statement#rules): Protected remains excluded on Structure Subs while supported on the bounded Class members. Repeated/combined access modifiers and other procedure modifiers remain excluded.

Structure Functions use the same parameterless, comment-only body and simple explicit `As` return-type rules as [Module Functions](#comment-only-module-function-members), optionally preceded by one `Public`, `Friend` or `Private` modifier. Functions and Subs may be interleaved; `End Function` returns to Structure scope. Function boundaries receive one indentation level and body comments two. The [Structure method-member list](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/structure-statement#parts) includes Functions, while its [member declaration rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/structure-statement#rules) exclude Protected members. Combined/repeated/procedure modifiers, parameters, complex return types, other executable statements and nesting remain unsupported and preserve the whole document. The [Structure Function host sample](host-validation.md#structure-function-smoke-on-2026-12-28) verifies LF/tabs output and repeated formatting.

## Bare Return statements in Subs

The supported parameterless Subs in Module, Class and Structure blocks may contain `Return` without a value. These lines receive two editor-configured indentation levels, like body comments. An opaque trailing apostrophe or `REM` comment is allowed. Original keyword casing, comment text, trailing whitespace, blank lines, Unicode, BOM and physical line endings remain exact. Multiple Returns and comments may coexist without reachability analysis; `Return` does not end the formatter's Sub scope, so following body comments keep their indentation until `End Sub`.

This follows Microsoft's [Sub Return rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/return-statement#remarks): a Sub Return has no expression. For example, four-space formatting produces:

```vb
Module Example
    Sub Main()
        Return ' early exit
    End Sub
End Module
```

Value-bearing Sub Returns, colon-separated statements, continuations, bare Returns in Functions and Returns outside a supported procedure remain unsupported. Any unsupported line or incomplete procedure boundary preserves the entire document, including earlier supported bare Returns. Parameter lists and nested procedure declarations remain outside this subset; `Exit Sub` is the additional supported statement below.

## Exit Sub statements

Supported parameterless Subs in Module, Class and Structure blocks may also contain `Exit Sub`. This follows Microsoft's [Exit Sub statement rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/exit-statement#statements). Exactly these two keyword tokens are accepted, separated by ASCII spaces/tabs and optionally followed by an opaque comment. Their original casing, internal spacing and trailing text remain exact; only leading indentation changes to two editor-configured levels.

An `Exit Sub` line does not close the formatter's Sub scope: subsequent body comments, bare Returns and Exit Sub statements retain their body indentation until `End Sub`. No reachability analysis is performed. Other Exit targets, missing/extra tokens, bracketed keywords, continuations, colon-separated statements and Exit Sub outside a supported Sub remain unsupported and preserve the entire document, including earlier accepted statements. `Exit Function` is supported only in the Functions described below; nested control flow is limited to the [literal-Boolean If blocks](#literal-boolean-multiline-if-blocks) described below.

## Exit Function statements

Supported parameterless Functions in Module, Class and Structure blocks may contain `Exit Function`, following Microsoft's [Exit Function statement rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/exit-statement#statements). Exactly these two keyword tokens are accepted, separated by ASCII spaces/tabs and optionally followed by an opaque comment. Only leading indentation changes to two editor-configured levels; casing, internal/trailing spacing, comments, Unicode, BOM and physical line endings remain exact.

Function scope remains active until `End Function`. Body comments, supported literal Returns and additional Exit Function statements may follow; no reachability, return-value or type analysis is performed. This rule does not add assignment statements or change the required simple explicit `As` return type. Other Exit targets, malformed/extra tokens, bracketed keywords, continuations, colon-separated statements, incomplete procedures and Exit Function outside a supported Function preserve the entire document, including earlier accepted statements. Exit Function in a Sub and Exit Sub in a Function remain unsupported.

## Literal Return statements in Functions

The supported Module, Class and Structure Functions described above may additionally contain `Return` followed by one literal, optionally preceded by a single `+` or `-` when the literal is numeric. These lines receive two editor-configured indentation levels, like Function body comments. Multiple Return lines and comments may coexist; this formatter does not analyze reachability or return-type compatibility. Subs may contain the bare Returns and Exit Sub statements described above.

Accepted values are one tokenizer-recognized number, character or date literal; one complete string with ASCII double-quote delimiters and doubled-quote escapes; or the case-insensitive words `True`, `False` and `Nothing`. Numeric, character and date forms retain the [tokenizer limitations](tokenizer.md#overview), including the absence of numeric range, date/calendar and compiler/type validation. Strings must be complete; incomplete string tokens are insufficient for acceptance. Curly-quote string delimiters are outside this subset.

A numeric Return may use one ASCII unary sign, such as `Return -42`, `Return + .25` or `Return -1.25e-2F`. This bounded shape follows the [unary plus result](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/addition-operator#result) and [unary minus remarks](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/subtraction-operator#remarks). The sign stays a separate token; literal recognition, suffixes and range/type limitations are unchanged. Repeated signs and signs on strings, dates, characters, Boolean/Nothing values, names or calls remain unsupported.

```vb
Module Example
    Function Read() As Integer
        Return 42
    End Function
End Module
```

This is a bounded subset of Microsoft's [Return syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/return-statement#syntax) and [Function return rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/return-statement#remarks). ASCII spaces/tabs must separate `Return` and the literal or sign. A numeric sign may touch its literal or be separated by ASCII spaces/tabs; that spacing is preserved. Only leading indentation changes: keyword casing, literal spelling, inline/trailing whitespace, opaque trailing comments, Unicode, BOM, blank lines and each physical EOL remain exact. Repeated signs, signed nonnumeric values, parentheses, names/calls, other operators, concatenation, XML, interpolation, continuations, bare Return in a Function, value-bearing Return in a Sub, Return outside a procedure, and statements outside the supported procedure and If subsets remain unsupported. Any unsupported line preserves the entire document, including earlier supported Returns. A [literal Return host sample](host-validation.md#literal-return-smoke-on-2026-12-28) verifies exact saved Module/CRLF/two-space output and repeated formatting.

## Literal-Boolean multiline If blocks

Supported parameterless Subs and Functions may contain complete `If True Then` or `If False Then` blocks, with zero or more `ElseIf True Then` or `ElseIf False Then` branches before one optional `Else`, and closed by `End If`. The keywords and Boolean word are case-insensitive. Adjacent words require ASCII spaces/tabs; spacing around parentheses is optional. If, ElseIf, Else and terminator lines may have opaque trailing comments. Else must occupy its own statement line without a condition or body statement on that line. `Then` is optional on both If and ElseIf headers, so `If True` and `ElseIf False` are also accepted as complete multiline headers. Omitting Then does not permit an inline body statement; the next non-comment token must be on a new physical line. The formatter preserves whether Then was present. This follows the bounded form of Microsoft's [multiline If syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/if-then-else-statement#multiline-syntax); [single-line If](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/if-then-else-statement#single-line-syntax) remains unsupported.

Any number of balanced parenthesis pairs may enclose the Boolean literal, following the [parenthesized-expression grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#parenthesized-expressions). Forms such as `If (True) Then`, `If(False)`, `ElseIf( True )Then` and `If(((False)))Then` are accepted; parentheses, inner spacing and keyword adjacency remain unchanged. The complete condition must stay on one physical line. Each opening parenthesis must have a matching closing parenthesis. Only the bounded condition forms described below are supported inside parentheses.

Zero or more `Not` operators may precede the Boolean literal or any enclosing parenthesized operand, as in `If Not True Then`, `ElseIf (Not False)`, `If nOt nOt(((True)))` or `If Not(Not(False))`. This is the bounded Boolean form of Microsoft's [Not operator](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/not-operator#remarks). ASCII spaces/tabs separate adjacent words; `Not` may touch an opening parenthesis. Spelling and spacing remain exact, and the formatter does not evaluate or simplify the negations. Grouping and repeated negations may be interleaved; supported binary subexpressions and other operand forms are described below.

A condition may also contain two or more literal-Boolean operands separated by `And`, `AndAlso`, `Or`, `OrElse` or `Xor`, following the bounded Boolean forms of Microsoft's [And operator](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/and-operator#remarks), [AndAlso operator](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/andalso-operator#remarks), [Or operator](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/or-operator#remarks), [OrElse operator](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/orelse-operator#remarks) and [Xor operator](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/xor-operator#remarks). For example, `If True AndAlso False Then`, `ElseIf False AndAlso True`, `If True AndAlso False AndAlso True` and `If False OrElse True OrElse False` are accepted. These operators may be mixed in the same chain, as in `If True OrElse False And True Or False Xor True`. Only Boolean operands are accepted; numeric/bitwise And, Or or Xor expressions remain unsupported. Each Boolean operand may have zero or more `Not` operators, as in `If Not True AndAlso False OrElse Not Not True`. ASCII spaces/tabs must separate Not from adjacent words. The formatter preserves operator order and every negation without reassociating or simplifying the condition. Adjacent words require ASCII spaces/tabs, and casing, spacing, comments and optional Then remain exact. The formatter reads the chain iteratively without a fixed operand-count limit and does not evaluate operands or select a branch. Balanced parentheses may enclose individual literals or whole binary subexpressions, with interleaved Not operators, as in `If (Not True) AndAlso Not((False))` or `If Not(True OrElse False) AndAlso (True OrElse Not False)`. Groups may nest; empty groups, missing operands/operators and unmatched parentheses preserve the whole document. Compact forms such as `If(True)AndAlso(False)Then` are accepted, and spacing around parentheses remains exact. The relational comparisons below are also supported; other operand forms are described below; additional operators and multiline conditions remain unsupported.

Relational comparisons (`=`, `<>`, `<`, `<=`, `>` and `>=`) are also accepted within this literal-only condition subset, following Microsoft's [comparison operator remarks](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/comparison-operators#remarks). Examples include `If True = False Then`, `ElseIf Not(True OrElse False)<>(True AndAlso False)` and `If True<=False OrElse Not False`. These operators may compare supported Boolean groups and mix with the logical operators above. Spacing around comparison operators is optional and preserved, but compound operators (`<>`, `<=` and `>=`) must be contiguous; parentheses, operator order and optional Then remain exact. The formatter does not evaluate comparisons or rewrite operator precedence. Direct mixed literal categories, assignments and malformed operators such as `==` or `< >` remain unsupported.

Numeric literal comparisons are also accepted as Boolean operands in If/ElseIf headers: two tokenizer-recognized number literals separated by one of `=`, `<>`, `<`, `<=`, `>` or `>=`, with optional Then. Either literal may have one ASCII unary `+` or `-`, touching its number or separated by spaces/tabs. Examples include `If 1 = 2 Then`, `If -1.25e-2>=+ .5F` and `ElseIf &H_FFus <= &B_1_0 Then`. This follows the bounded forms of Microsoft's [numeric comparisons](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/comparison-operators#comparing-numbers), [unary plus](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#unary-plus-operator) and [unary minus](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#unary-minus-operator). Literal spelling, signs, suffixes, separators, spacing and comments remain exact. Then and logical keywords must be separated from an adjacent number by ASCII spaces/tabs; punctuation boundaries may remain compact. Numeric range, overflow, type compatibility and comparison results are not evaluated; the existing tokenizer limitations still apply. Each numeric operand form requires exactly one comparison. Whole comparisons may be wrapped in balanced groups, negated with repeated Not and combined with Boolean literals or other numeric comparisons using And, AndAlso, Or, OrElse and Xor. Examples include `If Not(1 < 2) AndAlso True Then`, `ElseIf 1 = 2 OrElse Not(-3 >= +4)` and `If (1 < 2) = True`. The formatter preserves the original comparison and logical operator order, including Microsoft's [precedence rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/operator-precedence#precedence-rules); it does not evaluate expressions or add grouping. Ungrouped numeric comparisons cannot be operands of another relational comparison: `If True = 1 < 2` and `If 1 < 2 = True` preserve the whole document. Numeric operands may also have balanced nested parentheses and one unary sign at each grouping level, as in `If (1) < (+2)`, `If -(1) <= (-2)` and `If ((-(1))) >= -(-2)`. A sign may precede a numeric group or occur inside it; adjacent repeated signs such as `--1` remain unsupported. Only groups containing a single numeric operand qualify: arithmetic, Boolean contents and incomplete/empty groups preserve the whole document. Numeric groups remain distinct from Boolean comparison groups, so `(1)` alone is not a condition and `(True)` cannot be a numeric comparison operand. Bare numbers, arithmetic, numeric comparison chains and direct mixed Boolean/numeric operands remain unsupported. Numeric and Boolean forms may occur in the same group, block or procedure.

Same-kind string, character and date comparisons are also accepted with all six relational operators, following Microsoft's [relational operator type rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#relational-operators). Each pair must contain two strings, two characters or two dates; numeric comparison results and Boolean literals can combine with these comparison results through the existing groups, Not and logical operators. Individual operands may be parenthesized, but unary signs remain numeric-only. Strings must be complete ASCII-double-quoted literals with doubled-quote escapes; smart quote delimiters remain outside this string subset. Characters and dates use the existing tokenizer-recognized forms and limitations, including the absence of calendar or compiler/type validation. Examples include `If ("café ""😀""") = "then" Then`, `ElseIf Not(("a"c) < ("b"C))` and `If (#1/2/2026#) >= (#1/1/2026#) OrElse False`. Contents, spelling, escapes, suffixes, comments and all spacing remain exact. The formatter does not evaluate dates, character values or string comparison results, including the culture and Option Compare behavior described in Microsoft's [string comparison rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/comparison-operators#comparing-strings). Bare literals, mixed-category pairs, signed nonnumeric literals, concatenation, calls with unsupported arguments and unparenthesized chains of literal comparisons remain unsupported.

Simple unqualified identifier conditions are also accepted, including ordinary Unicode names and complete bracketed names from the [identifier grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/lexical-grammar#identifiers). Examples include `If ready Then`, `ElseIf Not(café) AndAlso [Class]`, `If [True]` and `If NotTrue OrElse [Await]`. Names may be parenthesized, negated with repeated Not and combined with Boolean literals or supported literal comparisons through the logical operators. The formatter preserves every name exactly and does not resolve declarations, types, values or implicit invocation semantics. Bare [reserved keywords](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/keywords/#reserved-keywords) and [contextual keywords](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/keywords/#unreserved-keywords) are conservatively excluded from ordinary name operands; brackets allow these spellings. Keyword matching uses the whole word, so names such as NotTrue remain names. A lone Unicode connector is not accepted as an ordinary name. ASCII spaces/tabs separate adjacent words; bracket and parenthesis boundaries may remain compact. Calls/indexers with unsupported arguments, type-character suffixes and comparisons involving logical expressions containing bare names remain unsupported. Unsupported or incomplete name syntax preserves the whole document.

Simple names may also participate in one relational comparison with another simple name or a supported Boolean, numeric, string, character or date literal. All six comparison operators above are supported, following the bounded [relational-expression grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#relational-operators). Either operand may have balanced parentheses; numeric literals retain their existing sign rules. Examples include `If ready = True Then`, `ElseIf (count) >= (-1)` and `If Not(ready <> [Class])`. Comparisons may use the existing Not, grouping and logical combinations, preserving every token without resolving names, operand types, conversions or comparison results. A name does not relax the restrictions on direct mixed-literal pairs. Ungrouped comparison chains, signed names, logical expressions used as named comparison operands and calls with unsupported arguments remain unsupported; `(ready = other) = True` is supported as a grouped Boolean result, while `ready = other = True` and `(ready And True) = False` preserve the whole document.

Dotted chains of ordinary or bracketed names may also be condition operands or either side of a supported named comparison, using a bounded form of the [member-access grammar](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#member-access-expressions). Examples include `If root.child.ready Then`, `ElseIf Not(root . [Class].ready)` and `If (root.count) >= (-1) OrElse other.ready = False`. ASCII spaces/tabs around each dot are preserved; whole chains may be parenthesized and use the existing Not/logical forms. The initial ordinary name follows the conservative name rules above. After a dot, an ordinary or bracketed name may also use keyword spellings such as `root.True`, `root.Not`, `root.Then` and `root.Rem`; these are member names, not literals, operators, header terminators or comments. The formatter does not resolve receivers, members, types or implicit invocation. Explicit calls/indexers with unsupported arguments, generic arguments, omitted or parenthesized receivers such as `.ready` or `(root).ready`, conditional/dictionary/XML access, malformed chains and multiline access remain unsupported. Literal-only category restrictions and whole-document fallback are unchanged.

Qualified keyword receivers are also accepted: `Global` chains in every supported container, `Me` chains in supported Class/Structure procedures, and `MyBase`/`MyClass` chains in supported Class procedures. Examples include `If Global.Flags.True Then`, `If Not(Me.ready)` and `ElseIf MyBase.ready OrElse MyClass.Not = True`. This uses the bounded [member-access receiver forms](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#member-access-expressions) and [instance-expression context](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#instance-expressions). Each receiver requires a dot and member; bare receivers, instance receivers in Module procedures, and MyBase/MyClass receivers in Structure procedures remain outside this subset. Receiver spelling/casing and every member remain exact. Only the known container context is checked; namespace, type, member, inheritance and implicit invocation resolution are not performed. Bracketed spellings such as `[Me]` remain ordinary names, independent of these keyword-receiver rules. Calls/indexers with unsupported arguments, omitted/parenthesized receivers and conditional/dictionary/XML access remain unsupported.

Reference comparisons with `Is` and `IsNot` are supported between two bounded name/member-chain operands, between a name/chain and `Nothing` in either order, or between two `Nothing` operands. This follows the bounded forms of the [Is remarks](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/is-operator#remarks) and [IsNot remarks](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/isnot-operator#remarks). Examples include `If value Is Nothing Then`, `ElseIf Not(root.value IsNot other)` and `If (Nothing) IsNot ([value]) AndAlso ready`. Either operand and whole comparisons may use balanced groups; existing Not/logical combinations, optional Then and grouped Boolean-result comparisons remain available. Adjacent words require ASCII spaces/tabs, while bracket/parenthesis boundaries may remain compact, such as `[value]IsNot(Nothing)`. Keyword spelling, spacing and every operand remain exact; `Is Not` is not accepted as the single `IsNot` operator. The formatter does not resolve types, compare identities or select branches. Bare Nothing, symbolic comparisons involving Nothing, non-Nothing literal operands, ungrouped comparison chains, logical expressions as reference operands and calls/indexers with unsupported arguments remain unsupported. A keyword such as `root.IsNot` remains a member name after its dot.

Bounded `TypeOf subject Is typename` and `TypeOf subject IsNot typename` conditions follow the [TypeOf syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/typeof-operator#syntax). The subject must be a supported name/member chain, optionally parenthesized. The type may be an ordinary or bracketed name, a dotted qualified name (including Global), or a built-in type keyword such as Object, String or Integer. Qualified type segments may use keyword spellings after dots; bare reserved/contextual words other than built-in type keywords remain excluded. Examples include `If TypeOf value Is Object Then`, `ElseIf Not(TypeOf (root.value) IsNot Global.Types.Widget)` and `If TypeOf [value] Is [Class] OrElse ready`. Whole tests support existing grouping, Not/logical combinations and optional Then; only explicitly grouped test results may enter another comparison. Type-name parentheses, generic/array/nullable type syntax, instance keywords as type-name roots, Nothing/literal subjects, calls/indexers with unsupported arguments and incomplete tests remain unsupported. Spelling, spacing, comments and every token remain exact. The formatter performs no type lookup or compatibility evaluation; see the [TypeOf remarks](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/typeof-operator#remarks) for language semantics.

Bounded `Like` conditions accept supported names/member chains or complete ASCII-double-quoted string literals on either side, following the [Like syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/like-operator#syntax). Examples include `If value Like "[!A-Z]?#*" Then`, `ElseIf Not((root.value) Like (pattern))` and `If "café"Like[root].pattern OrElse ready`. Operands and whole comparisons may be grouped and use existing Not/logical combinations; explicitly grouped Boolean results may participate in another comparison. Keyword members such as `root.Like` remain names. Only leading indentation changes; patterns, escapes, Unicode and spacing remain exact. Pattern syntax, match results, overloads and the [comparison method](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/operators/like-operator#comparison-method) are not evaluated, so even a string containing a malformed runtime pattern is preserved as opaque text. Nothing, numeric/Boolean/character/date literals, incomplete or smart-quoted strings, concatenation, calls/indexers with unsupported arguments, logical expressions as operands and ungrouped comparison chains remain unsupported.

A supported ordinary/bracketed name or dotted target may also have one parenthesis pair with an empty or bounded argument list, as in `If Ready() Then`, `ElseIf Not(service.Ready ( ))` or `If getValue() IsNot Nothing AndAlso getText() Like "caf*"`. This is a bounded [invocation-expression shape](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#invocation-expressions); the same syntax may represent [property/index access](https://learn.microsoft.com/en-us/dotnet/visual-basic/reference/language-specification/expressions#index-expressions). The formatter does not distinguish those meanings, bind a target, resolve its return type or execute it. The resulting operand can use existing grouping, Not/logical and symbolic/reference/Like comparisons, and can be a TypeOf subject. Type names still cannot have parentheses. Each supplied argument value is a supported literal (including Nothing), name/member chain or nested call/index operand, optionally grouped; numeric literals retain their sign rules. Examples include `If Ready(1, True, Nothing) Then`, `ElseIf service.Check(root.value, nested(-2))` and `If getText("café", (2)) Like getPattern("*")`. Commas, grouping, parentheses and all spaces/tabs remain exact. General argument expressions (including arithmetic, comparisons and logical operators), generic arguments, repeated invocation pairs, access after an invocation result (`factory().ready`), parenthesized targets (`(Ready)()`), literal/keyword-only targets and unsupported contexts remain excluded.

Positional slots may be omitted with commas, including leading, consecutive and trailing slots, as in `Ready(, 1,,)`; the formatter does not check whether the corresponding parameters are optional. Named arguments use an ordinary/bracketed name or keyword followed by contiguous `:=` and a supported value, such as `Ready(1, fallback:=nested(,2), [Class]:=Nothing)`. Named values are required, and after the first named argument this subset accepts only further named arguments. This deliberately excludes the newer positional-after-named form described in Microsoft's [mixed argument ordering](https://learn.microsoft.com/en-us/dotnet/visual-basic/programming-guide/language-features/procedures/passing-arguments-by-position-and-by-name#mixing-arguments-by-position-and-by-name), whose validity can depend on parameter positions. Parameter existence, duplicate names, optionality and overload applicability are not resolved. Missing named values, separated `: =`, malformed names and omitted slots after named arguments preserve the whole document. Qualified receivers keep their existing container restrictions. This does not add invocation statements to procedure bodies or invocation expressions to Return statements.

An outer If, ElseIf, Else or End If line receives two editor-configured indentation levels. Each nested If adds one level to its boundaries and body; body comments and already supported procedure statements receive one level more than their containing If boundaries. Nested blocks are accepted in any branch, with Else/ElseIf order checked independently for each open block, following the structure of Microsoft's [nested If example](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/if-then-else-statement#nested-syntax-example). Subs may use bare Return or Exit Sub; Functions may use supported literal Returns or Exit Function. Blank-line whitespace, comments, literal text, casing, inline/trailing spacing, Unicode, BOM and each physical line ending remain exact. Any branch may be empty, and successive blocks are allowed. After End If, formatting returns to the enclosing branch's indentation, or the containing procedure's two-level body indentation when the outer block closes. Neither Boolean value causes the formatter to select or discard code.

```vb
Module Example
    Function Read() As Integer
        If Not(Not True) Then
            If ((False))
                Return 42
            Else
                Return 41
            End If
        ElseIf(False)
            Return 2
        ElseIf Not(True OrElse False) And (True OrElse Not False) Then
            Return 3
        Else
            Return 1
        End If
        Return 0
    End Function
End Module
```

General conditions, single-line statements, labels and control-flow forms other than the supported If, While, Do/Loop, For/Next, Try, With, Using, SyncLock and Select Case blocks remain unsupported. An ElseIf or Else outside an open If, an ElseIf after Else, duplicate Else branches, malformed branch lines, unmatched/malformed terminators and a procedure ending before all its If blocks close preserve the entire document. If blocks outside a supported procedure and unsupported statements, XML, interpolation or directives in any branch also preserve the entire document, including any earlier tentative indentation.

## While blocks

Complete multiline `While condition` / `End While` blocks are accepted inside the supported Subs and Functions, following Microsoft's [While syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/while-end-while-statement#syntax). Conditions reuse the bounded operands, calls, comparisons, grouping and logical operators described [above](#literal-boolean-multiline-if-blocks); no separate expression grammar or type evaluation is introduced. Unlike If/ElseIf, a While header cannot end with `Then`. Conditions must fit on one physical line, and trailing comments remain opaque.

While boundaries use the surrounding procedure-body depth; contents receive one additional level. Loops may be empty, successive or nested, and If blocks and While loops may contain one another. The block order must match: Else/ElseIf applies only to the immediately enclosing If, and End If/End While must close the top block. Closing a loop restores its enclosing body's indentation.

For example, with four-space indentation:

```vb
Module Example
    Sub Run()
        While ready(, fallback:=True)
            If stopRequested Then
                Exit While
            Else
                Continue While
            End If
        End While
        Return
    End Sub
End Module
```

The bounded [Exit While and Continue While forms](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/while-end-while-statement#exit-while) are accepted anywhere inside an enclosing While, including nested If branches. Outside a While they preserve the whole document. Existing bare Sub Returns, literal Function Returns and matching Exit Sub/Exit Function statements remain supported at the combined supported-block depth; this formatter does not execute loops or validate return/condition types.

Only leading indentation changes. All keyword casing, inline/trailing spacing, blank-line whitespace, comments, literals, Unicode, BOM and physical line endings remain exact. Missing/crossed boundaries, malformed branches, unsupported conditions or body statements, and a procedure/container closing with open blocks preserve the entire original document. For Each, legacy Wend, standalone declarations, assignments, invocation statements, inline bodies and multiline conditions remain unsupported.

## Do/Loop blocks

Complete multiline Do/Loop blocks are accepted in supported Subs and Functions, following Microsoft's [Do/Loop syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/do-loop-statement#syntax). Supported forms are `Do While condition … Loop`, `Do Until condition … Loop`, `Do … Loop While condition`, `Do … Loop Until condition` and unconditional `Do … Loop`. Here the ellipsis denotes separate body lines, not inline syntax. A condition may appear at only one end; supplying one requires a complete condition on the same physical line. The existing [bounded condition subset](#literal-boolean-multiline-if-blocks) is reused without interpreting values or changing evaluation order. Bare Nothing, general expressions, Then, inline bodies and continuations remain outside this subset.

Do and Loop boundaries use the surrounding body depth; their contents receive one additional indentation level. Empty, sibling and nested loops are supported, including nesting in either direction with If and While. A Loop must close the immediately enclosing Do, and Else/ElseIf cannot cross an open loop. Comments and supported procedure statements use the combined block depth; after Loop the enclosing indentation is restored.

For example, with four-space indentation:

```vb
Module Example
    Sub Run()
        Do
            If ready Then
                Exit Do
            Else
                Continue Do
            End If
        Loop Until finished(, fallback:=False)
        Return
    End Sub
End Module
```

The [Continue Do and Exit Do forms](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/do-loop-statement#syntax) require an enclosing Do, including through nested If or While blocks. Existing While exits likewise require an enclosing While. The formatter only checks that the requested enclosing loop kind exists; it does not execute control flow. Microsoft describes the innermost-Do exit behavior in [Exit Do](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/do-loop-statement#exit-do).

Only leading indentation changes; casing, inline/trailing spacing, blank-line whitespace, comments, literals, Unicode, BOM and each physical EOL remain exact. Conditions at both ends, missing conditions/terminators, crossed blocks, orphan exits or branches, unsupported statements and premature procedure/container closure preserve the whole original document. For Each, standalone declarations, assignments, invocation statements and broader expression syntax remain unsupported.

## For/Next blocks

A bounded numeric `For counter [As numericType] = start To end [Step step]` header and matching `Next [counter]` are accepted inside supported Subs and Functions, following Microsoft's [For syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/for-next-statement#syntax). The counter must be a simple ordinary or bracketed name, with the same conservative keyword/Unicode boundaries as condition names. Optional type keywords are Byte, SByte, Short, UShort, Integer, UInteger, Long, ULong, Decimal, Single and Double. Other type forms, member/index counters and type-character suffixes remain excluded.

Start, end and Step each accept an existing indexed number or name operand: numeric literals with their supported signs/groups, simple or dotted names, or bounded calls/indexers, optionally grouped. Examples include `For i = -1 To (+2)`, `For [index] As Integer = 0 To limits.End(, fallback:=5) Step stride` and `For n As Double = 2 To 0 Step -.25`. Adjacent words/numbers require ASCII separation; punctuation boundaries may remain compact. General arithmetic, logical/comparison expressions, signed names, and direct Boolean/string/character/date/Nothing bounds remain unsupported. The formatter does not resolve operand types, numeric ranges, overloads, conversions or [Step behavior](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/for-next-statement#step-argument), including zero or negative values.

Next closes only the top For block. A supplied counter must be a simple name matching that block after removing brackets and comparing lowercased spelling; casing/bracketing changes remain exact in source, as in `For [index] = 1 To 2` / `Next INDEX`. This is a lexical check without Unicode normalization, declaration lookup or alias resolution; uncertain name matches preserve the document. Bare Next is also supported. A counter list such as `Next inner, outer` remains excluded. Microsoft documents the corresponding counter requirement under [Counter Argument](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/for-next-statement#counter-argument).

For and Next boundaries use the enclosing body depth, and contents add one level. Empty, successive and nested loops are supported, including both directions of nesting with If, While and Do. Existing comments, Returns and procedure exits follow the combined block depth. The bounded [Exit For and Continue For](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/for-next-statement#exit-for-and-continue-for) statements require an enclosing For, including through other supported blocks.

For example, with four-space indentation:

```vb
Module Example
    Sub Run()
        For [index] As Integer = 1 To 3 Step 1
            If skip Then
                Continue For
            Else
                Exit For
            End If
        Next INDEX
        Return
    End Sub
End Module
```

Only leading indentation changes; keyword/name spelling, literals, spacing, comments, blank-line whitespace, Unicode, BOM and physical EOLs remain exact. Missing/mismatched Next, crossed block boundaries, orphan branches/exits, malformed headers, unsupported body statements and premature procedure/container closure preserve the entire original document. For Each, multi-counter Next, user-defined/qualified counter types, standalone declarations, assignments and invocation statements remain unsupported. The formatter performs no loop execution or compiler validation, including uniqueness checks for nested counter declarations.

## Try/Catch/Finally blocks

Complete multiline Try blocks accept one bare Catch, one Finally, or a bare Catch followed by Finally, ending with End Try. This bounded subset follows Microsoft's [Try syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/try-catch-finally-statement#syntax) and [Finally requirements](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/try-catch-finally-statement#finally-block). At least one Catch or Finally is required. A bare Catch catches all exceptions, so another Catch after it is rejected. Catch after Finally, duplicate Finally and branch transitions across an open nested block are also rejected.

Try, Catch, Finally and End Try align at the surrounding body depth; each branch's contents add one level. Empty branches and nesting in either direction with supported If/loop/Try blocks are accepted. Comments and existing supported procedure statements follow the combined block depth. For example, with four-space indentation:

```vb
Module Example
    Sub Run()
        Try
            If stopRequested Then
                Exit Try
            End If
        Catch
            Exit Try
        Finally
            ' cleanup
        End Try
        Return
    End Sub
End Module
```

[Exit Try](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/try-catch-finally-statement#parts) requires an enclosing Try or Catch branch. Existing Return, Exit Sub/Function and loop exits remain supported, subject to the [Finally transfer restriction](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/try-catch-finally-statement#finally-block): a transfer cannot leave any enclosing Finally. A loop or nested Try created inside Finally may use its own local exits; an exit targeting a loop outside that Finally preserves the whole document. Continue Try is unsupported. This is structural validation, without exception binding, reachability analysis or execution.

Only leading indentation changes; comments, literals, casing, other spacing, blank-line whitespace, Unicode, BOM and physical EOLs remain exact. Missing/crossed boundaries, orphan or malformed branches/exits, unsupported statements and premature procedure/container closure preserve the entire original document. Exception-variable/type declarations, Catch When filters, Throw/rethrow, On Error and broader exception-handling syntax remain unsupported.

## With, Using and SyncLock blocks

Complete multiline `With expression … End With`, `Using expression … End Using` and `SyncLock expression … End SyncLock` blocks are accepted inside supported Subs and Functions. The ellipsis denotes separate body lines. These follow Microsoft's [With syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/with-end-with-statement#syntax), [Using expression form](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/using-statement#syntax) and [SyncLock syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/synclock-statement#syntax).

Each header accepts one bounded name operand: an ordinary/bracketed name, supported dotted member chain or call/indexer, optionally grouped. Existing argument-list and qualified-receiver restrictions apply. Examples include `With (customer.Address)`, `Using resources.Current` and `SyncLock Global.Gates.Get(, fallback:=gate)`. Direct literals/Nothing, New, operators, result-member access, multiple resources and Using declarations remain excluded. Header words/numbers require ASCII separation; punctuation boundaries may remain compact. Each header must fit on one physical line.

Opening and matching End boundaries align at the surrounding body depth; contents receive one additional level. Empty, sibling and nested blocks are accepted, including mixed nesting with supported If, loops and Try branches. An End must match the top block, and Else/ElseIf/Catch/Finally cannot cross an open block. Comments and existing Returns/procedure/loop/Try exits follow the combined depth, retaining the Finally transfer restrictions. There are no Exit With, Exit Using or Exit SyncLock forms.

For example, with four-space indentation:

```vb
Module Example
    Sub Run()
        Using resources.Current
            SyncLock gate
                With customer.Address
                    ' supported body
                End With
            End SyncLock
        End Using
        Return
    End Sub
End Module
```

The formatter checks syntax boundaries without resolving types, resource acquisition/disposal or locks. It does not establish IDisposable compatibility or reference-type/nullness requirements; see Microsoft's [Using behavior](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/using-statement#behavior) and [SyncLock rules](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/synclock-statement#rules). With's implicit leading-dot members, assignments and invocation statements remain outside the supported body subset, as do other new executable statements.

Only leading indentation changes. Casing, literals, comments, inline/trailing spacing, blank-line whitespace, Unicode, BOM and physical EOLs remain exact. Unsupported headers/bodies, orphan or crossed boundaries, malformed branches/exits, missing terminators and premature procedure/container closure preserve the whole original document.

## Select Case blocks

Complete multiline `Select Case selector … End Select` blocks are accepted inside supported Subs and Functions, following Microsoft's [Select syntax](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/select-case-statement#syntax). The opening Case keyword is required by this bounded subset. Selectors accept one existing indexed scalar or name operand: number/string/character/date/Boolean literals, supported names/member chains/calls/indexers, and their supported grouping/sign forms. Direct Nothing and general expressions remain excluded.

A Case header accepts a comma-separated list of bounded operands, `lower To upper` ranges or symbolic comparisons using =, <>, <, <=, > and >=, optionally prefixed with Is. For example, `Case -1 To (+2), Is >= limit, 7`. These follow Microsoft's [case clause forms](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/select-case-statement#parts); Is here introduces a comparison rather than an object-reference test. A single Case Else may appear last, including as the only case. Empty selections and empty case bodies are accepted. Only comments and blank lines may occur before the first Case. Each header fits on one physical line, with ASCII word/number separation and contiguous compound comparison punctuation.

Select and End Select align with the surrounding body. Case headers indent one level inside Select, and their contents indent one further level. Comments before the first Case align with case headers; comments after a Case align with its body. Nested selections and other supported blocks must close before the next Case or End Select; Else/ElseIf/Catch/Finally cannot cross an open selection. Closing a selection restores the enclosing depth.

For example, with four-space indentation:

```vb
Module Example
    Sub Run()
        Select Case value
            Case -1 To 2, Is >= limit
                Exit Select
            Case Else
                Return
        End Select
    End Sub
End Module
```

[Exit Select and nesting](https://learn.microsoft.com/en-us/dotnet/visual-basic/language-reference/statements/select-case-statement#remarks) are supported within a case body, including through intervening supported blocks. Exit Select targets the nearest selection and cannot cross a Finally boundary; a selection created inside Finally may use its own local exit. Continue Select remains unsupported. Existing comments, Returns and other exits use the combined branch/body depth and retain their prior restrictions.

Only leading indentation changes. Operand spelling, literals, clause order, operators, comments, other spacing, blank-line whitespace, Unicode, BOM and physical EOLs remain exact. No selector-type conversion, range ordering, duplicate/overlapping match detection, short-circuit evaluation or Option Compare behavior is evaluated. Unsupported expressions/statements, missing operands, malformed lists/ranges/comparisons, duplicate or nonfinal Case Else, orphan/crossed boundaries and premature closure preserve the entire original document. Omitted Case in the opening Select, inline bodies, labels and continuations remain excluded.

## Options and preservation

The engine receives `tabSize` and `insertSpaces` from the editor. Spaces use `tabSize` characters per level; tabs use one tab. A positive integer tab size from 1 through 32 is supported. Invalid or unsupported option values return the original source without throwing or allocating an excessive indentation string. These are editor options, not new extension-specific settings.

CRLF, LF, CR, U+2028 and U+2029 are preserved individually, including mixed line endings and the presence or absence of a final newline. One initial BOM is retained. Non-ASCII whitespace tokens and unsupported controls (including vertical tab, form feed and NEL) cause whole-document preservation. Unicode within recognized names, supported literals and comments remains raw.

## Unsupported contexts and verification

Other member declarations/bodies, Namespace blocks, unsupported Structure/Class members/modifiers, multiple or nested declarations, unsupported Module/Sub modifiers, attributes, Option/Imports statements, directives, continuations and incomplete boundaries are not formatted. Outside the supported literal Return statements, strings, interpolation and XML outside comments also cause whole-document preservation, even when the tokenizer recognizes an individual literal. This includes multiline XML text and attributes containing apparent VB declarations or comments.

Structure/Sub tests cover exact output and sibling transitions with spaces/tabs, preservation and idempotence, and whole-document fallback for unsupported input. A [Structure/Sub host check](host-validation.md#structure-member-smoke-on-2026-12-25) also verified exact saved LF/tabs-at-4 and CRLF/spaces-at-2 output, repeated formatting and unsupported-input preservation. A subsequent [Structure access-modifier host check](host-validation.md#structure-access-modifier-smoke-on-2026-12-27) verified Public/Friend headers and mixed Public/Friend/Private/unmodified Subs in those same two option/EOL combinations. Broader host combinations remain unverified.

Tests verify exact Module/Sub and comment-only Class output and sibling transitions with spaces/tabs, idempotence, unchanged non-whitespace tokens, mixed line endings/BOM/Unicode, and whole-document fallback after tentative edits. The existing unsupported-syntax preservation fixtures remain unchanged. A [source-changing VS Code host smoke check](host-validation.md#source-changing-indentation-smoke-on-2026-12-23) verified LF/tabs at size 4 and CRLF/spaces at size 2, repeated formatting and unchanged unsupported input. A subsequent [modifier-bearing host check](host-validation.md#modifier-bearing-indentation-smoke-on-2026-12-24) verified Public/Friend Modules with mixed Sub access modifiers in the same two option/EOL combinations. A [Class/Sub host check](host-validation.md#class-member-indentation-smoke-on-2026-12-24) verified unmodified Class members with exact saved output, repeated formatting and unsupported-input preservation in the same two option/EOL combinations. A subsequent [Class access-modifier host check](host-validation.md#class-access-modifier-smoke-on-2026-12-24) verified Public/Friend Class headers and Public/Friend/Private/Protected Sub members in those two option/EOL combinations, including repeated formatting and unsupported-input preservation. Broader host matrices and cancellation remain unverified. These tests do not establish complete VB.NET syntax validation or broad host compatibility.
