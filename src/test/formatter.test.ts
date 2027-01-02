// @ts-ignore Node built-in types are supplied when the tests are run.
import assert from 'node:assert/strict';
// @ts-ignore Node built-in types are supplied when the tests are run.
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { tokenize } from '../formatter/lexer';
import { formatDocument } from '../formatter/formatter';

const indentationOptions = [
	{ tabSize: 4, insertSpaces: true },
	{ tabSize: 2, insertSpaces: true },
	{ tabSize: 4, insertSpaces: false }
];

test('supported host fixture has exact tab and space output with LF and CRLF', () => {
	const input = readFileSync(`${__dirname}/../../src/test/fixtures/host-indent.vb`, 'utf8').replace(/\r\n/g, '\n');
	for (const eol of ['\n', '\r\n']) {
		for (const options of [
			{ tabSize: 4, insertSpaces: false },
			{ tabSize: 2, insertSpaces: true }
		]) {
			const indent = options.insertSpaces ? '  ' : '\t';
			const expected = [
				'Module HostIndent',
				`${indent}' module café 😀`,
				`${indent}Sub Main() ' first`,
				`${indent.repeat(2)}REM body <a/> $"{name}"`,
				`${indent}End Sub`,
				`${indent}' between`,
				`${indent}Sub Other ( )`,
				`${indent.repeat(2)}\u2018 second body`,
				`${indent}End Sub`,
				'End Module',
				''
			].join(eol);
			assert.equal(formatDocument(input.replace(/\n/g, eol), options), expected);
			assert.equal(formatDocument(expected, options), expected);
		}
	}
});

test('modifier host fixture has exact output and is idempotent for both Module access levels', () => {
	const input = readFileSync(`${__dirname}/../../src/test/fixtures/host-modifiers.vb`, 'utf8').replace(/\r\n/g, '\n');
	for (const modifier of ['pUbLiC', 'fRiEnD']) {
		for (const eol of ['\n', '\r\n']) {
			for (const options of indentationOptions) {
				const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
				const expected = [
					`${modifier}\tModule [HostModifiers] ' header`,
					`${indent}' module café 😀`,
					`${indent}Public Sub First()`,
					`${indent.repeat(2)}REM body <a/> $"{name}"`,
					`${indent}End Sub`,
					`${indent}Private\tSub Other ( )`,
					`${indent.repeat(2)}‘ second body`,
					`${indent}End Sub`,
					`${indent}Friend Sub Third()`,
					`${indent}End Sub`,
					`${indent}Sub Last()`,
					`${indent}End Sub`,
					'End Module',
					''
				].join(eol);
				assert.equal(formatDocument(input.replace('pUbLiC', modifier).replace(/\n/g, eol), options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	}
});

test('Class host fixture has exact tab and space output with LF and CRLF', () => {
	const input = readFileSync(`${__dirname}/../../src/test/fixtures/host-class.vb`, 'utf8').replace(/\r\n/g, '\n');
	for (const eol of ['\n', '\r\n']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			const expected = [
				"cLaSs [HostClass] ' header",
				`${indent}' class café 😀`,
				`${indent}Sub First()`,
				`${indent.repeat(2)}REM body <a/> $"{name}"`,
				`${indent}End Sub`,
				`${indent}' between`,
				`${indent}SuB Other ( )`,
				`${indent.repeat(2)}‘ second body`,
				`${indent}End Sub`,
				`${indent}' after`,
				'End Class',
				''
			].join(eol);
			assert.equal(formatDocument(input.replace(/\n/g, eol), options), expected);
			assert.equal(formatDocument(expected, options), expected);
		}
	}
});

test('Structure host fixture has exact tab and space output with LF and CRLF', () => {
	const input = readFileSync(`${__dirname}/../../src/test/fixtures/host-structure.vb`, 'utf8').replace(/\r\n/g, '\n');
	for (const eol of ['\n', '\r\n']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			const expected = [
				"sTrUcTuRe [HostStructure] ' header",
				`${indent}' structure café 😀`,
				`${indent}Sub First()`,
				`${indent.repeat(2)}REM body <a/> $"{name}"`,
				`${indent}End Sub`,
				`${indent}' between`,
				`${indent}SuB Other ( )`,
				`${indent.repeat(2)}‘ second body`,
				`${indent}End Sub`,
				`${indent}' after`,
				'End Structure',
				''
			].join(eol);
			assert.equal(formatDocument(input.replace(/\n/g, eol), options), expected);
			assert.equal(formatDocument(expected, options), expected);
		}
	}
});

test('Class modifier host fixture preserves exact LF and CRLF output for both outer access levels', () => {
	const input = readFileSync(`${__dirname}/../../src/test/fixtures/host-class-modifiers.vb`, 'utf8').replace(/\r\n/g, '\n');
	for (const modifier of ['pUbLiC', 'fRiEnD']) {
		for (const eol of ['\n', '\r\n']) {
			for (const options of indentationOptions) {
				const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
				const expected = [
					`${modifier}\tcLaSs [HostClassModifiers] ' header`,
					`${indent}' class café 😀`,
					`${indent}Public Sub First()`,
					`${indent.repeat(2)}REM body <a/> $"{name}"`,
					`${indent}End Sub`,
					`${indent}Private\tSub Other ( )`,
					`${indent.repeat(2)}‘ second body`,
					`${indent}End Sub`,
					`${indent}Friend Sub Third()`,
					`${indent}End Sub`,
					`${indent}Protected Sub Fourth()`,
					`${indent}End Sub`,
					`${indent}Sub Last()`,
					`${indent}End Sub`,
					`${indent}' after`,
					'End Class',
					''
				].join(eol);
				assert.equal(formatDocument(input.replace('pUbLiC', modifier).replace(/\n/g, eol), options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	}
});

test('Structure modifier host fixture preserves exact LF and CRLF output for both outer access levels', () => {
	const input = readFileSync(`${__dirname}/../../src/test/fixtures/host-structure-modifiers.vb`, 'utf8').replace(/\r\n/g, '\n');
	for (const modifier of ['pUbLiC', 'fRiEnD']) {
		for (const eol of ['\n', '\r\n']) {
			for (const options of indentationOptions) {
				const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
				const expected = [
					`${modifier}\tsTrUcTuRe [HostStructureModifiers] ' header`,
					`${indent}' structure café 😀`,
					`${indent}Public Sub First()`,
					`${indent.repeat(2)}REM body <a/> $"{name}"`,
					`${indent}End Sub`,
					`${indent}Private\tSub Other ( )`,
					`${indent.repeat(2)}‘ second body`,
					`${indent}End Sub`,
					`${indent}Friend Sub Third()`,
					`${indent}End Sub`,
					`${indent}Sub Last()`,
					`${indent}End Sub`,
					`${indent}' after`,
					'End Structure',
					''
				].join(eol);
				assert.equal(formatDocument(input.replace('pUbLiC', modifier).replace(/\n/g, eol), options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	}
});

test('Module Function host fixture has exact output and is idempotent with LF and CRLF', () => {
	const input = readFileSync(`${__dirname}/../../src/test/fixtures/host-functions.vb`, 'utf8').replace(/\r\n/g, '\n');
	for (const eol of ['\n', '\r\n']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			const expected = [
				"pUbLiC Module [HostFunctions] ' header",
				`${indent}' module café 😀`,
				`${indent}Private Sub Before()`,
				`${indent}End Sub`,
				`${indent}Function First() As Integer`,
				`${indent.repeat(2)}REM body <a/> $"{name}"`,
				`${indent}End Function`,
				`${indent}' between`,
				`${indent}fUnCtIoN [Other] ( ) aS String`,
				`${indent.repeat(2)}‘ second body`,
				`${indent}End Function`,
				`${indent}Friend Sub After()`,
				`${indent}End Sub`,
				`${indent}' after`,
				'End Module',
				''
			].join(eol);
			assert.equal(formatDocument(input.replace(/\n/g, eol), options), expected);
			assert.equal(formatDocument(expected, options), expected);
		}
	}
});

test('unsupported host fixture stays unchanged with tabs and spaces', () => {
	const input = readFileSync(`${__dirname}/../../src/test/fixtures/host-smoke.vb`, 'utf8').replace(/\r\n/g, '\n');
	for (const eol of ['\n', '\r\n']) {
		const source = input.replace(/\n/g, eol);
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
	test(`comment-only Module indentation preserves ${JSON.stringify(eol)} and is idempotent`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const finalEol of ['', eol]) {
				const source = ` \tModule M${eol}' body 😀${eol} \tREM more${eol}\t End Module${finalEol}`;
				const expected = `Module M${eol}${indent}' body 😀${eol}${indent}REM more${eol}End Module${finalEol}`;
				assert.equal(formatDocument(source, options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	});
}

test('Module indentation preserves BOM, mixed EOLs, casing, spacing and opaque comment text', () => {
	const source = '\uFEFF\t\' outside\r\n  mOdUlE\t[café]  \' header\n\t\t\r \u2018<body> $"{x}" _\u2028\tReM\u2003End Module <a/>\u2029   eNd\tMoDuLe\u2019tail\r\n \tREM outside\t';
	const expected = '\uFEFF\t\' outside\r\nmOdUlE\t[café]  \' header\n\t\t\r    \u2018<body> $"{x}" _\u2028    ReM\u2003End Module <a/>\u2029eNd\tMoDuLe\u2019tail\r\n \tREM outside\t';
	assert.equal(formatDocument(source), expected);
	assert.equal(formatDocument(expected), expected);
	const opaque = (text: string) =>
		tokenize(text)
			.filter((token) => token.kind !== 'whitespace')
			.map(({ kind, text }) => ({ kind, text }));
	assert.deepEqual(opaque(expected), opaque(source));
});

test('empty Module boundaries and identifier spelling are retained', () => {
	for (const name of ['M', 'café', '\u{10400}２', '[Class]', '[_name]', '[日本語]']) {
		const source = ` \tModule ${name}\t\r\n\tEnd Module  `;
		assert.equal(formatDocument(source), `Module ${name}\t\r\nEnd Module  `);
	}
	assert.equal(formatDocument("\tModule M REM header\nEnd Module 'end"), "Module M REM header\nEnd Module 'end");
});

test('Module blank lines and comments outside the block retain their indentation', () => {
	const source = " \t\n  ' preamble\n  Module M\n \t\n' body  \n\t\t\n End Module\n \t\n  ' epilogue\n";
	const expected = " \t\n  ' preamble\nModule M\n \t\n    ' body  \n\t\t\nEnd Module\n \t\n  ' epilogue\n";
	assert.equal(formatDocument(source), expected);
});

const unsupportedModuleBodies = [
	'Dim x = 1',
	'Sub Main(x As Integer)\nEnd Sub',
	'Class C\nEnd Class',
	'Module N\nEnd Module',
	'If ok(1 + 2) Then\nEnd If',
	'#If DEBUG Then\n#End If',
	'#Region "name"\n#End Region',
	'"unfinished',
	'$"{If(ok, "yes", "no")}"',
	'$"{name}"',
	'Dim x = _\n1',
	'<a/>',
	'<!-- comment -->',
	'<![CDATA[ text ]]>',
	'<a attr="text"/>',
	'<a>\nModule M\nEnd Module\n</a>',
	"<a>\n' XML text\n</a>",
	'<a attr="\n\' XML attribute\n">',
	"<!--\n' XML comment\n-->",
	"<![CDATA[\n' CDATA text\n]]>",
	'<%= value %>',
	':',
	'End Module\nEnd Module'
];

for (const body of unsupportedModuleBodies) {
	test(`unsupported Module body preserves the entire document: ${JSON.stringify(body)}`, () => {
		const source = ` \tModule M\n' tentative edit\n  ${body}\n  End Module\n`;
		for (const options of indentationOptions) {
			assert.equal(formatDocument(source, options), source);
			assert.equal(formatDocument(formatDocument(source, options), options), source);
		}
	});
}

test('incomplete or unsupported Module boundaries leave all source unchanged', () => {
	for (const source of [
		"  Module M\n' comment",
		'  End Module',
		'  Module\nEnd Module',
		'  Module _\nEnd Module',
		'  Module[M]\nEnd Module',
		'  Module [unfinished\nEnd Module',
		'  Module [a b]\nEnd Module',
		'  Module M$\nEnd Module',
		'  Module M extra\nEnd Module',
		'  Module M : End Module',
		'  Module M\nEnd Module extra',
		'  Module M\nEnd [Module]',
		'  Private Module M\nEnd Module',
		'  Protected Module M\nEnd Module',
		'  <Attr> Module M\nEnd Module',
		'  Private Class M\nEnd Class',
		'  Module M\nEnd Module\nModule N\nEnd Module',
		'  Namespace N\nModule M\nEnd Module\nEnd Namespace',
		'  Option Strict On\nModule M\nEnd Module',
		'  Imports System\nModule M\nEnd Module',
		'  #Const x = True\nModule M\nEnd Module',
		'  <outer>\nModule M\nEnd Module\n</outer>',
		'  $"unfinished\nModule M\nEnd Module',
		"  Module M\n' tentative edit\nEnd Module\nunknown"
	]) {
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

test('unsupported separators and control characters do not cause partial indentation', () => {
	for (const separator of ['\u00A0', '\u2003', '\u3000', '\u0000', '\v', '\f', '\u0085', '\uFEFF']) {
		for (const source of [
			` ${separator}Module M\n' comment\n End Module`,
			` Module${separator}M\n' comment\n End Module`,
			` Module M\n${separator}' comment\n End Module`,
			` Module M\n' comment\n End${separator}Module`
		])
			assert.equal(formatDocument(source), source);
	}
});

test('invalid indentation options leave supported source unchanged', () => {
	const source = "  Module M\n' body\n End Module";
	for (const tabSize of [0, -1, 1.5, NaN, Infinity, 33, Number.MAX_SAFE_INTEGER]) {
		for (const insertSpaces of [true, false]) assert.equal(formatDocument(source, { tabSize, insertSpaces }), source);
	}
	for (const tabSize of [1, 32]) {
		assert.equal(formatDocument(source, { tabSize, insertSpaces: true }), `Module M\n${' '.repeat(tabSize)}' body\nEnd Module`);
	}
});

for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
	test(`comment-only Sub indentation preserves ${JSON.stringify(eol)} and is idempotent`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const finalEol of ['', eol]) {
				const source = `  Module M${eol}' module${eol}\tSub Main()${eol}' body 😀${eol}\tEnd Sub${eol}REM between${eol}Sub Other ( )${eol}End Sub${eol} End Module${finalEol}`;
				const expected = `Module M${eol}${indent}' module${eol}${indent}Sub Main()${eol}${indent.repeat(2)}' body 😀${eol}${indent}End Sub${eol}${indent}REM between${eol}${indent}Sub Other ( )${eol}${indent}End Sub${eol}End Module${finalEol}`;
				assert.equal(formatDocument(source, options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	});
}

test('Sub indentation retains names, casing, inline whitespace, trailing comments and raw comment contents', () => {
	for (const name of ['Main', 'café', '\u{10400}２', '[Sub]', '[_name]', '[日本語]']) {
		const source = `\uFEFF\tModule M\r\n' before\nsUb\t${name}\t( \t)  REM header\u2028\u2018<a/> $"{x}" _\u2029\t\teNd\tsUb\u2019end\r' after\n End Module\t`;
		const expected = `\uFEFFModule M\r\n    ' before\n    sUb\t${name}\t( \t)  REM header\u2028        \u2018<a/> $"{x}" _\u2029    eNd\tsUb\u2019end\r    ' after\nEnd Module\t`;
		assert.equal(formatDocument(source), expected);
		assert.equal(formatDocument(expected), expected);
		const opaque = (text: string) =>
			tokenize(text)
				.filter((token) => token.kind !== 'whitespace')
				.map(({ kind, text }) => ({ kind, text }));
		assert.deepEqual(opaque(expected), opaque(source));
	}
});

test('Sub indentation preserves blank lines and comments outside the Module', () => {
	const source = " \t' outside\n  Module M\n\t\nSub Main()\n \t\n' body  \n\t \nEnd Sub\n \t\nEnd Module\n\t' outside\n";
	const expected = " \t' outside\nModule M\n\t\n    Sub Main()\n \t\n        ' body  \n\t \n    End Sub\n \t\nEnd Module\n\t' outside\n";
	assert.equal(formatDocument(source), expected);
	assert.equal(formatDocument("Module M\nSub Main()'header\nEnd Sub REM end\nEnd Module"), "Module M\n    Sub Main()'header\n    End Sub REM end\nEnd Module");
});

test('unsupported or malformed Sub signatures preserve the entire document', () => {
	for (const header of [
		'Sub',
		'Sub Main',
		'Sub _()',
		'Sub[Main]()',
		'Sub [unfinished()',
		'Sub [a b]()',
		'Sub Main$()',
		'Sub Main(',
		'Sub Main)',
		'Sub Main(,)',
		'Sub Main(())',
		'Sub Main(x As Integer)',
		'Sub Main(Optional x As Integer = 1)',
		'Sub Main(Of T)()',
		'Sub Main() As Integer',
		'Sub Main() Handles x.Click',
		'Sub Main() Implements I.Main',
		'Sub Main() extra',
		'Public Private Sub Main()',
		'Private Protected Sub Main()',
		'Shared Sub Main()',
		'Async Sub Main()',
		'Partial Sub Main()',
		'<Attr> Sub Main()',
		'Function Main()',
		'Sub Main() : End Sub',
		'Sub Main( _\n)',
		'Sub Main(\n)',
		"Sub Main('comment\n)",
		'Sub Main(\u00A0)',
		'Sub\u2003Main()',
		'Sub Main()\u3000'
	]) {
		const source = ` \tModule M\n' tentative module edit\n${header}\n' tentative body edit\nEnd Sub\nEnd Module`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

test('incomplete, misplaced, nested or mismatched Sub boundaries preserve the entire document', () => {
	for (const source of [
		"  Sub Main()\n' body\nEnd Sub",
		'  Sub Main()\nEnd Sub\nModule M\nEnd Module',
		'  Module M\nEnd Module\nSub Main()\nEnd Sub',
		"  Module M\nSub Main()\n' body",
		'  Module M\nSub Main()\nEnd Sub',
		'  Module M\nSub Main()\nEnd Module',
		'  Module M\nEnd Sub\nEnd Module',
		'  Module M\nSub Main()\nEnd Sub\nEnd Sub\nEnd Module',
		'  Module M\nSub Main()\nEnd Function\nEnd Module',
		'  Module M\nSub Main()\nEnd [Sub]\nEnd Module',
		'  Module M\nSub Main()\nEnd Sub extra\nEnd Module',
		'  Module M\nSub Main()\nEnd Sub()\nEnd Module',
		'  Module M\nSub Main()\nEnd Sub : End Module',
		'  Module M\nSub Main()\nSub Nested()\nEnd Sub\nEnd Sub\nEnd Module',
		'  Module M\nSub First()\nEnd Sub\nSub Incomplete()\nEnd Module',
		"  Module M\nSub First()\n' tentative edit\nEnd Sub\nEnd Module\nunknown"
	]) {
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

for (const body of [...unsupportedModuleBodies, 'Exit Function', 'Return 1', 'Call Main()', 'If ok(1 + 2) Then\nEnd If', 'Sub Nested()\nEnd Sub']) {
	test(`unsupported Sub body prevents all indentation: ${JSON.stringify(body)}`, () => {
		const source = ` \tModule M\n' module\nSub Main()\n' tentative body edit\n${body}\nEnd Sub\nEnd Module`;
		for (const options of indentationOptions) {
			assert.equal(formatDocument(source, options), source);
			assert.equal(formatDocument(formatDocument(source, options), options), source);
		}
	});
}

test('unsupported code between sibling Subs prevents all indentation', () => {
	for (const line of ['Dim x As Integer', '#If DEBUG Then', '<a/>', '$"{name}"', 'Class C', 'Imports System']) {
		const source = `  Module M\nSub First()\n' body\nEnd Sub\n${line}\nSub Second()\nEnd Sub\nEnd Module`;
		assert.equal(formatDocument(source), source);
	}
});

for (const modifier of ['Public', 'Friend', 'Private', 'pUbLiC', 'fRiEnD', 'pRiVaTe']) {
	test(`Sub access modifier retains raw spelling and indentation: ${modifier}`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
				for (const finalEol of ['', eol]) {
					const source = `  Module M${eol}' before${eol}\t${modifier}\tSuB\t[café] ( \t) ' header${eol}ReM body 😀${eol} End Sub${eol}' after${eol} End Module${finalEol}`;
					const expected = `Module M${eol}${indent}' before${eol}${indent}${modifier}\tSuB\t[café] ( \t) ' header${eol}${indent.repeat(2)}ReM body 😀${eol}${indent}End Sub${eol}${indent}' after${eol}End Module${finalEol}`;
					assert.equal(formatDocument(source, options), expected);
					assert.equal(formatDocument(expected, options), expected);
				}
			}
		}
	});
}

test('access modifiers coexist with unmodified sibling Subs without changing other tokens', () => {
	const source = '\uFEFF  Module M\r\nPublic Sub First()\n\t\rPrivate\tSub [Sub]() REM header\u2028\u2018 body <a/> $"{name}"\u2029 End Sub\nEnd Sub\nEnd Module';
	// A nested procedure still rejects the whole source, including its modifiers.
	assert.equal(formatDocument(source), source);
	const input =
		'\uFEFF  Module M\r\nPublic Sub First()\nEnd Sub\rPrivate\tSub [Sub]() REM header\u2028\u2018 body <a/> $"{name}"\u2029 End Sub\nFriend Sub café()\r\nEnd Sub\nSub Last()\nEnd Sub\nEnd Module';
	const expected =
		'\uFEFFModule M\r\n    Public Sub First()\n    End Sub\r    Private\tSub [Sub]() REM header\u2028        \u2018 body <a/> $"{name}"\u2029    End Sub\n    Friend Sub café()\r\n    End Sub\n    Sub Last()\n    End Sub\nEnd Module';
	assert.equal(formatDocument(input), expected);
	assert.equal(formatDocument(expected), expected);
	const opaque = (text: string) =>
		tokenize(text)
			.filter((token) => token.kind !== 'whitespace')
			.map(({ kind, text }) => ({ kind, text }));
	assert.deepEqual(opaque(input), opaque(expected));
});

test('invalid, combined and unsupported Sub modifiers preserve the entire document', () => {
	for (const prefix of [
		'Public Public',
		'Friend Friend',
		'Private Private',
		'Public Private',
		'Private Public',
		'Public Friend',
		'Friend Public',
		'Private Friend',
		'Friend Private',
		'Protected',
		'Protected Friend',
		'Friend Protected',
		'Private Protected',
		'Protected Private',
		'Public Protected',
		'Public Shared',
		'Shared Public',
		'Private Async',
		'Async Private',
		'Friend Partial',
		'Public Overloads',
		'Private Overrides',
		'Public Shadows',
		'[Public]',
		'Public_',
		'Public$'
	]) {
		const source = `  Module M\nSub First()\n' tentative edit\nEnd Sub\n${prefix} Sub Main()\n' body\nEnd Sub\nEnd Module`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

test('access modifier recovery never accepts incomplete or malformed Sub signatures', () => {
	for (const header of [
		'Public',
		'Public Sub',
		'Public Sub Main',
		'Public Sub Main(',
		'Public Sub Main(x As Integer)',
		'Public Sub Main(Of T)()',
		'Private Sub Main() Handles x.Click',
		'Friend Sub Main() Implements I.Main',
		'Public Sub Main() extra',
		'Public Sub Main() : End Sub',
		'Private Sub[Main]()',
		'Public [Sub] Main()',
		'PublicSub Main()',
		'Public\u2003Sub Main()',
		'Friend\u00A0Sub Main()',
		'Private\uFEFFSub Main()',
		'Public Sub _()',
		'Public Sub [unfinished()',
		'Public Sub Main$()',
		'Public Sub Main(\u3000)',
		'Public _\nSub Main()',
		"Public 'comment\nSub Main()",
		'Public\nSub Main()'
	]) {
		const source = `  Module M\n' tentative edit\n${header}\n' body\nEnd Sub\nEnd Module`;
		assert.equal(formatDocument(source), source);
	}
	for (const source of [
		'  Public Sub Main()\nEnd Sub',
		'  Private Module M\nSub Main()\nEnd Sub\nEnd Module',
		'  Module M\nPublic Sub Main()\nEnd Module',
		'  Module M\nPublic Sub Main()\nEnd Sub',
		'  Module M\nPublic End Sub\nEnd Module',
		'  Module M\nPrivate End Module',
		'  Module M\nPublic Sub Main()\nPrivate End Sub\nEnd Module',
		'  Module M\nEnd Module\nPrivate Sub Main()\nEnd Sub'
	])
		assert.equal(formatDocument(source), source);
});

for (const body of [...unsupportedModuleBodies, 'Exit Function', 'Return 1', 'Call Main()']) {
	test(`access modifiers do not relax unsupported Sub body fallback: ${JSON.stringify(body)}`, () => {
		for (const modifier of ['Public', 'Friend', 'Private']) {
			const source = `  Module M\n${modifier} Sub First()\n' tentative edit\n${body}\nEnd Sub\nEnd Module`;
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
		}
	});
}

for (const modifier of ['Public', 'Friend', 'pUbLiC', 'fRiEnD']) {
	test(`Module access modifier preserves spelling, indentation and physical EOLs: ${modifier}`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
				for (const finalEol of ['', eol]) {
					for (const name of ['M', 'café', '\u{10400}２', '[Module]', '[日本語]']) {
						const source = ` \t${modifier}\tMoDuLe ${name}  REM header${eol}' body 😀${eol}\tEnd Module${finalEol}`;
						const expected = `${modifier}\tMoDuLe ${name}  REM header${eol}${indent}' body 😀${eol}End Module${finalEol}`;
						assert.equal(formatDocument(source, options), expected);
						assert.equal(formatDocument(expected, options), expected);
					}
				}
			}
		}
	});
}

test('modified Modules retain BOM, mixed EOLs, blank lines, outside comments and mixed Sub modifiers', () => {
	for (const modifier of ['Public', 'Friend']) {
		const source = `\uFEFF  ' outside\r\n \t${modifier} Module [café]\u2019header\n \t\r' module\u2028Public Sub First()\n' body <a/> $"{name}"\u2029 End Sub\rPrivate\tSub Other ( )\nEnd Sub\nFriend Sub Third()\nEnd Sub\nSub Last()\nEnd Sub\n End Module\t\n  REM outside`;
		const expected = `\uFEFF  ' outside\r\n${modifier} Module [café]\u2019header\n \t\r    ' module\u2028    Public Sub First()\n        ' body <a/> $"{name}"\u2029    End Sub\r    Private\tSub Other ( )\n    End Sub\n    Friend Sub Third()\n    End Sub\n    Sub Last()\n    End Sub\nEnd Module\t\n  REM outside`;
		assert.equal(formatDocument(source), expected);
		assert.equal(formatDocument(expected), expected);
		const opaque = (text: string) =>
			tokenize(text)
				.filter((token) => token.kind !== 'whitespace')
				.map(({ kind, text }) => ({ kind, text }));
		assert.deepEqual(opaque(source), opaque(expected));
		assert.equal(formatDocument(`  ${modifier} Module M\n End Module`), `${modifier} Module M\nEnd Module`);
	}
});

test('Module prefixes reject unsupported, combined, repeated and malformed modifiers', () => {
	for (const prefix of [
		'Private',
		'Protected',
		'Protected Friend',
		'Private Protected',
		'Public Public',
		'Friend Friend',
		'Public Friend',
		'Friend Public',
		'Public Private',
		'Private Public',
		'Friend Private',
		'Private Friend',
		'Public Protected',
		'Protected Public',
		'Friend Protected',
		'Shared',
		'Public Shared',
		'Shared Public',
		'Partial',
		'Friend Partial',
		'Partial Friend',
		'Shadows',
		'Public Shadows',
		'[Public]',
		'Public_',
		'Public$'
	]) {
		const source = `  ${prefix} Module M\n' body\n End Module`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
	for (const header of [
		'Public',
		'Friend Module',
		'PublicModule M',
		'Public [Module] M',
		'Public Module[M]',
		'Public Module _',
		'Public Module [unfinished',
		'Public Module M$',
		'Public Module M extra',
		'Public Module M()',
		'Public\u2003Module M',
		'Friend\u00A0Module M',
		'Public\uFEFFModule M',
		'Public _\nModule M',
		"Public 'comment\nModule M",
		'Public\nModule M',
		'<Attr> Public Module M'
	]) {
		const source = `  ${header}\n' body\n End Module`;
		assert.equal(formatDocument(source), source);
	}
});

test('Module modifiers remain context-specific and cannot repair incomplete or misplaced declarations', () => {
	for (const source of [
		"  Public Module M\n' body",
		'  Friend Module M\nSub Main()\nEnd Module',
		'  Public Module M\nPublic End Module',
		'  Friend Module M\nEnd Module\nPublic Module N\nEnd Module',
		'  Module M\nPublic Module N\nEnd Module\nEnd Module',
		'  Public Module M\nSub Main()\nFriend Module N\nEnd Module\nEnd Sub\nEnd Module',
		'  Public Sub Main()\nEnd Sub',
		'  Private Class C\nEnd Class',
		'  Public Module M\nFriend End Sub\nEnd Module',
		'  Friend Module M\nEnd Module\nunknown'
	]) {
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

for (const body of unsupportedModuleBodies) {
	test(`Module modifiers preserve unsupported bodies after tentative edits: ${JSON.stringify(body)}`, () => {
		for (const modifier of ['Public', 'Friend']) {
			for (const options of indentationOptions) {
				for (const contents of [body, `Private Sub Main()\n' tentative body edit\n${body}\nEnd Sub`]) {
					const source = `  ${modifier} Module M\n' tentative module edit\n${contents}\n End Module`;
					assert.equal(formatDocument(source, options), source);
					assert.equal(formatDocument(formatDocument(source, options), options), source);
				}
			}
		}
	});
}

for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
	test(`comment-only Structure indentation preserves ${JSON.stringify(eol)} and is idempotent`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const finalEol of ['', eol]) {
				for (const name of ['C', 'café', '\u{10400}２', '[Structure]', '[_name]', '[日本語]']) {
					const source = ` \tStRuCtUrE\t${name}  ' header${eol}' body 😀${eol}\tREM more${eol} \teNd\tStRuCtUrE${finalEol}`;
					const expected = `StRuCtUrE\t${name}  ' header${eol}${indent}' body 😀${eol}${indent}REM more${eol}eNd\tStRuCtUrE${finalEol}`;
					assert.equal(formatDocument(source, options), expected);
					assert.equal(formatDocument(expected, options), expected);
				}
			}
		}
	});
}

test('Structure indentation preserves mixed EOLs, BOM, blank lines and opaque comments', () => {
	const source = '\uFEFF  \' outside\r\n  Structure [café]\u2019header\n \t\r\u2018<a/> $"{name}" _\u2028REM\u2003End Structure\u2029 End Structure\t\r\n\tREM outside';
	const expected = '\uFEFF  \' outside\r\nStructure [café]\u2019header\n \t\r    \u2018<a/> $"{name}" _\u2028    REM\u2003End Structure\u2029End Structure\t\r\n\tREM outside';
	assert.equal(formatDocument(source), expected);
	assert.equal(formatDocument(expected), expected);
	const opaque = (text: string) =>
		tokenize(text)
			.filter((token) => token.kind !== 'whitespace')
			.map(({ kind, text }) => ({ kind, text }));
	assert.deepEqual(opaque(source), opaque(expected));
	assert.equal(formatDocument('  Structure C\n\tEnd Structure  '), 'Structure C\nEnd Structure  ');
	assert.equal(formatDocument('  Structure C REM header\n \t\n End Structure'), 'Structure C REM header\n \t\nEnd Structure');
});

test('malformed Structure boundaries and unsupported modifiers preserve the entire document', () => {
	for (const header of [
		'Structure',
		'Structure _',
		'Structure[C]',
		'Structure [unfinished',
		'Structure [bad name]',
		'Structure C$',
		'Structure C extra',
		'Structure C()',
		'Structure C(Of T)',
		'Structure C : End Structure',
		'Structure _\nC',
		'Public Private Structure C',
		'Friend Partial Structure C',
		'Private Structure C',
		'Protected Structure C',
		'Protected Friend Structure C',
		'Private Protected Structure C',
		'Partial Structure C',
		'MustInherit Structure C',
		'NotInheritable Structure C',
		'Shadows Structure C',
		'<Attr> Structure C',
		'[Structure] C'
	]) {
		const source = `  ${header}\n' body\n End Structure`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
	for (const tail of ['', 'End', 'End Module', 'End Class', 'End [Structure]', 'EndStructure', 'End Structure extra', 'End Structure()', 'End Structure :']) {
		const source = `  Structure C\n' tentative edit\n ${tail}`;
		assert.equal(formatDocument(source), source);
	}
});

for (const body of [
	...unsupportedModuleBodies,
	'Public Friend Sub Main()\nEnd Sub',
	'Inherits Base',
	'Implements I',
	'Sub Main(x As Integer)\nEnd Sub',
	'Public Shared Sub Main()\nEnd Sub',
	'Property P As Integer',
	'Structure S\nEnd Structure'
]) {
	test(`unsupported Structure body preserves the whole document: ${JSON.stringify(body)}`, () => {
		const source = `  Structure C\n' tentative edit\n${body}\n End Structure`;
		for (const options of indentationOptions) {
			assert.equal(formatDocument(source, options), source);
			assert.equal(formatDocument(formatDocument(source, options), options), source);
		}
	});
}

test('Structure formatting declines mixed declarations, nesting and unsupported surrounding code', () => {
	for (const source of [
		'  Structure C\nEnd Structure\nStructure D\nEnd Structure',
		'  Structure C\nEnd Structure\nClass D\nEnd Class',
		'  Class D\nEnd Class\nStructure C\nEnd Structure',
		'  Structure C\nClass D\nEnd Class\nEnd Structure',
		'  Class D\nStructure C\nEnd Structure\nEnd Class',
		'  Structure C\nEnd Structure\nModule M\nEnd Module',
		'  Module M\nEnd Module\nStructure C\nEnd Structure',
		'  Structure C\nStructure D\nEnd Structure\nEnd Structure',
		'  Module M\nStructure C\nEnd Structure\nEnd Module',
		'  Structure C\nModule M\nEnd Module\nEnd Structure',
		'  Namespace N\nStructure C\nEnd Structure\nEnd Namespace',
		'  Imports System\nStructure C\nEnd Structure',
		'  Option Strict On\nStructure C\nEnd Structure',
		'  Structure C\nEnd Structure\nunknown',
		'<a attr="\nStructure C\nEnd Structure\n">',
		'<a>\nStructure C\nEnd Structure\n</a>',
		'<!--\nStructure C\nEnd Structure\n-->',
		'<![CDATA[\nStructure C\nEnd Structure\n]]>'
	]) {
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

test('Structure formatting retains option and whitespace safety guards', () => {
	for (const separator of ['\u00A0', '\u2003', '\u3000', '\u0000', '\v', '\f', '\u0085', '\uFEFF']) {
		for (const source of [
			` ${separator}Structure C\n' body\n End Structure`,
			` Structure${separator}C\n' body\n End Structure`,
			` Structure C\n${separator}' body\n End Structure`,
			` Structure C\n' body\n End${separator}Structure`
		])
			assert.equal(formatDocument(source), source);
	}
	const source = "  Structure C\n' body\n End Structure";
	for (const tabSize of [0, -1, 1.5, NaN, Infinity, 33]) {
		for (const insertSpaces of [true, false]) assert.equal(formatDocument(source, { tabSize, insertSpaces }), source);
	}
	for (const tabSize of [1, 32]) assert.equal(formatDocument(source, { tabSize, insertSpaces: true }), `Structure C\n${' '.repeat(tabSize)}' body\nEnd Structure`);
});

for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
	test(`comment-only Class indentation preserves ${JSON.stringify(eol)} and is idempotent`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const finalEol of ['', eol]) {
				for (const name of ['C', 'café', '\u{10400}２', '[Class]', '[_name]', '[日本語]']) {
					const source = ` \tClAsS\t${name}  ' header${eol}' body 😀${eol}\tREM more${eol} \teNd\tClAsS${finalEol}`;
					const expected = `ClAsS\t${name}  ' header${eol}${indent}' body 😀${eol}${indent}REM more${eol}eNd\tClAsS${finalEol}`;
					assert.equal(formatDocument(source, options), expected);
					assert.equal(formatDocument(expected, options), expected);
				}
			}
		}
	});
}

test('Class indentation preserves mixed EOLs, BOM, blank lines and opaque comments', () => {
	const source = '\uFEFF  \' outside\r\n  Class [café]\u2019header\n \t\r\u2018<a/> $"{name}" _\u2028REM\u2003End Class\u2029 End Class\t\r\n\tREM outside';
	const expected = '\uFEFF  \' outside\r\nClass [café]\u2019header\n \t\r    \u2018<a/> $"{name}" _\u2028    REM\u2003End Class\u2029End Class\t\r\n\tREM outside';
	assert.equal(formatDocument(source), expected);
	assert.equal(formatDocument(expected), expected);
	const opaque = (text: string) =>
		tokenize(text)
			.filter((token) => token.kind !== 'whitespace')
			.map(({ kind, text }) => ({ kind, text }));
	assert.deepEqual(opaque(source), opaque(expected));
	assert.equal(formatDocument('  Class C\n\tEnd Class  '), 'Class C\nEnd Class  ');
	assert.equal(formatDocument('  Class C REM header\n \t\n End Class'), 'Class C REM header\n \t\nEnd Class');
});

test('malformed Class boundaries and unsupported modifiers preserve the entire document', () => {
	for (const header of [
		'Class',
		'Class _',
		'Class[C]',
		'Class [unfinished',
		'Class [bad name]',
		'Class C$',
		'Class C extra',
		'Class C()',
		'Class C(Of T)',
		'Class C : End Class',
		'Class _\nC',
		'Public Private Class C',
		'Friend Partial Class C',
		'Private Class C',
		'Protected Class C',
		'Protected Friend Class C',
		'Private Protected Class C',
		'Partial Class C',
		'MustInherit Class C',
		'NotInheritable Class C',
		'Shadows Class C',
		'<Attr> Class C',
		'[Class] C'
	]) {
		const source = `  ${header}\n' body\n End Class`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
	for (const tail of ['', 'End', 'End Module', 'End Structure', 'End [Class]', 'EndClass', 'End Class extra', 'End Class()', 'End Class :']) {
		const source = `  Class C\n' tentative edit\n ${tail}`;
		assert.equal(formatDocument(source), source);
	}
});

for (const body of [
	...unsupportedModuleBodies,
	'Inherits Base',
	'Implements I',
	'Sub Main(x As Integer)\nEnd Sub',
	'Public Shared Sub Main()\nEnd Sub',
	'Property P As Integer',
	'Structure S\nEnd Structure'
]) {
	test(`unsupported Class body preserves the whole document: ${JSON.stringify(body)}`, () => {
		const source = `  Class C\n' tentative edit\n${body}\n End Class`;
		for (const options of indentationOptions) {
			assert.equal(formatDocument(source, options), source);
			assert.equal(formatDocument(formatDocument(source, options), options), source);
		}
	});
}

test('Class formatting declines mixed declarations, nesting and unsupported surrounding code', () => {
	for (const source of [
		'  Class C\nEnd Class\nClass D\nEnd Class',
		'  Class C\nEnd Class\nModule M\nEnd Module',
		'  Module M\nEnd Module\nClass C\nEnd Class',
		'  Class C\nClass D\nEnd Class\nEnd Class',
		'  Module M\nClass C\nEnd Class\nEnd Module',
		'  Class C\nModule M\nEnd Module\nEnd Class',
		'  Namespace N\nClass C\nEnd Class\nEnd Namespace',
		'  Imports System\nClass C\nEnd Class',
		'  Option Strict On\nClass C\nEnd Class',
		'  Class C\nEnd Class\nunknown',
		'<a attr="\nClass C\nEnd Class\n">',
		'<a>\nClass C\nEnd Class\n</a>',
		'<!--\nClass C\nEnd Class\n-->',
		'<![CDATA[\nClass C\nEnd Class\n]]>'
	]) {
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

test('Class formatting retains option and whitespace safety guards', () => {
	for (const separator of ['\u00A0', '\u2003', '\u3000', '\u0000', '\v', '\f', '\u0085', '\uFEFF']) {
		for (const source of [
			` ${separator}Class C\n' body\n End Class`,
			` Class${separator}C\n' body\n End Class`,
			` Class C\n${separator}' body\n End Class`,
			` Class C\n' body\n End${separator}Class`
		])
			assert.equal(formatDocument(source), source);
	}
	const source = "  Class C\n' body\n End Class";
	for (const tabSize of [0, -1, 1.5, NaN, Infinity, 33]) {
		for (const insertSpaces of [true, false]) assert.equal(formatDocument(source, { tabSize, insertSpaces }), source);
	}
	for (const tabSize of [1, 32]) assert.equal(formatDocument(source, { tabSize, insertSpaces: true }), `Class C\n${' '.repeat(tabSize)}' body\nEnd Class`);
});

for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
	test(`Structure Sub siblings preserve ${JSON.stringify(eol)} and are idempotent`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const finalEol of ['', eol]) {
				const source = `  Structure C${eol}' structure${eol}Sub First() ' header${eol}' body 😀${eol} End Sub${eol}' between${eol}\tSub Other ( )${eol}REM second${eol}End Sub${eol}' after${eol} End Structure${finalEol}`;
				const expected = `Structure C${eol}${indent}' structure${eol}${indent}Sub First() ' header${eol}${indent.repeat(2)}' body 😀${eol}${indent}End Sub${eol}${indent}' between${eol}${indent}Sub Other ( )${eol}${indent.repeat(2)}REM second${eol}${indent}End Sub${eol}${indent}' after${eol}End Structure${finalEol}`;
				assert.equal(formatDocument(source, options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	});
}

test('Structure Sub indentation preserves names, mixed EOLs, BOM, blank lines and raw comments', () => {
	for (const name of ['Main', 'café', '\u{10400}２', '[Sub]', '[_name]', '[日本語]']) {
		const source = `\uFEFF  ' outside\r\n  Structure [café]\n\t\rSuB\t${name}\t( \t) REM header\u2028\u2018<a/> $"{name}" _\u2029 \t\n End\tSuB\u2019tail\r' structure\nSub Last()\nEnd Sub\n End Structure\t\n  REM outside`;
		const expected = `\uFEFF  ' outside\r\nStructure [café]\n\t\r    SuB\t${name}\t( \t) REM header\u2028        \u2018<a/> $"{name}" _\u2029 \t\n    End\tSuB\u2019tail\r    ' structure\n    Sub Last()\n    End Sub\nEnd Structure\t\n  REM outside`;
		assert.equal(formatDocument(source), expected);
		assert.equal(formatDocument(expected), expected);
		const opaque = (text: string) =>
			tokenize(text)
				.filter((token) => token.kind !== 'whitespace')
				.map(({ kind, text }) => ({ kind, text }));
		assert.deepEqual(opaque(source), opaque(expected));
	}
});

test('Structure Subs reject constructors, unsupported modifiers and malformed signatures after a valid sibling', () => {
	for (const header of [
		'Sub New()',
		'Sub nEw()',
		'Sub [New]()',
		'Sub [nEw]()',
		'Shared Sub New()',
		'Public Shared Sub Main()',
		'Friend Partial Sub Main()',
		'Private Async Sub Main()',
		'Protected Sub Main()',
		'PublicSub Main()',
		'[Sub] Main()',
		'Public Public Sub Main()',
		'Private Private Sub Main()',
		'Friend Friend Sub Main()',
		'Protected Protected Sub Main()',
		'Protected Friend Sub Main()',
		'Private Protected Sub Main()',
		'Shared Sub Main()',
		'Async Sub Main()',
		'Partial Sub Main()',
		'Overrides Sub Main()',
		'Overloads Sub Main()',
		'<Attr> Sub Main()',
		'Sub Main(x As Integer)',
		'Sub Main(Of T)()',
		'Sub Main',
		'Sub Main() Handles x.Click',
		'Sub Main() Implements I.Main',
		'Sub Main() extra',
		'Sub',
		'Sub _()',
		'Sub[Main]()',
		'Sub [unfinished()',
		'Sub Main$()',
		'Sub Main(',
		'Sub Main(())',
		'Sub Main() : End Sub',
		'Sub Main( _\n)',
		'Sub\u2003Main()',
		'Sub Main(\u00A0)',
		'Sub Main()\u3000'
	]) {
		const source = `  Structure C\nSub First()\n' tentative edit\nEnd Sub\n${header}\n' body\nEnd Sub\nEnd Structure`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

test('Structure Sub boundaries cannot close a different parent or permit nesting', () => {
	for (const contents of [
		"Sub Main()\n' incomplete",
		'Sub Main()\nEnd Structure',
		'Sub Main()\nEnd Class',
		'Sub Main()\nEnd Module',
		'Sub Main()\nEnd Function',
		'Sub Main()\nEnd [Sub]',
		'Sub Main()\nEnd Sub extra',
		'Sub Main()\nSub Nested()\nEnd Sub\nEnd Sub',
		'End Sub',
		'Sub Main()\nEnd Sub\nEnd Sub',
		'Sub First()\nEnd Sub\nSub Incomplete()',
		'Sub Main()\nStructure Nested\nEnd Structure\nEnd Sub',
		'Sub Main()\nClass C\nEnd Class\nEnd Sub',
		'Sub Main()\nModule M\nEnd Module\nEnd Sub'
	]) {
		const source = `  Structure C\n' tentative edit\n${contents}\nEnd Structure`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
	for (const source of [
		'  Structure C\nSub Main()\nEnd Sub\nEnd Module',
		'  Module M\nSub Main()\nEnd Sub\nEnd Structure',
		'  Structure C\nSub Main()\nEnd Sub',
		'  Structure C\nSub Main()\nEnd Sub\nEnd Structure\nSub Other()\nEnd Sub',
		'  Structure C\nSub Main()\nEnd Sub\nEnd Structure\nModule M\nEnd Module'
	])
		assert.equal(formatDocument(source), source);
});

for (const body of [...unsupportedModuleBodies, 'Exit Function', 'Return 1', 'Call Main()', 'Inherits Base', 'Implements I', 'Structure Nested\nEnd Structure', 'Function F()\nEnd Function']) {
	test(`Structure Subs preserve unsupported content and structure-level code: ${JSON.stringify(body)}`, () => {
		for (const contents of [`Sub Main()\n' body\n${body}\nEnd Sub`, `Sub First()\nEnd Sub\n${body}\nSub Last()\nEnd Sub`]) {
			const source = `  Structure C\n' tentative structure edit\n${contents}\nEnd Structure`;
			for (const options of indentationOptions) {
				assert.equal(formatDocument(source, options), source);
				assert.equal(formatDocument(formatDocument(source, options), options), source);
			}
		}
	});
}

for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
	test(`Class Sub siblings preserve ${JSON.stringify(eol)} and are idempotent`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const finalEol of ['', eol]) {
				const source = `  Class C${eol}' class${eol}Sub First() ' header${eol}' body 😀${eol} End Sub${eol}' between${eol}\tSub Other ( )${eol}REM second${eol}End Sub${eol}' after${eol} End Class${finalEol}`;
				const expected = `Class C${eol}${indent}' class${eol}${indent}Sub First() ' header${eol}${indent.repeat(2)}' body 😀${eol}${indent}End Sub${eol}${indent}' between${eol}${indent}Sub Other ( )${eol}${indent.repeat(2)}REM second${eol}${indent}End Sub${eol}${indent}' after${eol}End Class${finalEol}`;
				assert.equal(formatDocument(source, options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	});
}

test('Class Sub indentation preserves names, mixed EOLs, BOM, blank lines and raw comments', () => {
	for (const name of ['Main', 'café', '\u{10400}２', '[Sub]', '[_name]', '[日本語]']) {
		const source = `\uFEFF  ' outside\r\n  Class [café]\n\t\rSuB\t${name}\t( \t) REM header\u2028\u2018<a/> $"{name}" _\u2029 \t\n End\tSuB\u2019tail\r' class\nSub Last()\nEnd Sub\n End Class\t\n  REM outside`;
		const expected = `\uFEFF  ' outside\r\nClass [café]\n\t\r    SuB\t${name}\t( \t) REM header\u2028        \u2018<a/> $"{name}" _\u2029 \t\n    End\tSuB\u2019tail\r    ' class\n    Sub Last()\n    End Sub\nEnd Class\t\n  REM outside`;
		assert.equal(formatDocument(source), expected);
		assert.equal(formatDocument(expected), expected);
		const opaque = (text: string) =>
			tokenize(text)
				.filter((token) => token.kind !== 'whitespace')
				.map(({ kind, text }) => ({ kind, text }));
		assert.deepEqual(opaque(source), opaque(expected));
	}
});

test('Class Subs reject constructors, unsupported modifiers and malformed signatures after a valid sibling', () => {
	for (const header of [
		'Sub New()',
		'Sub nEw()',
		'Sub [New]()',
		'Sub [nEw]()',
		'Shared Sub New()',
		'Public Public Sub Main()',
		'Private Private Sub Main()',
		'Friend Friend Sub Main()',
		'Protected Protected Sub Main()',
		'Protected Friend Sub Main()',
		'Private Protected Sub Main()',
		'Shared Sub Main()',
		'Async Sub Main()',
		'Partial Sub Main()',
		'Overrides Sub Main()',
		'Overloads Sub Main()',
		'<Attr> Sub Main()',
		'Sub Main(x As Integer)',
		'Sub Main(Of T)()',
		'Sub Main',
		'Sub Main() Handles x.Click',
		'Sub Main() Implements I.Main',
		'Sub Main() extra',
		'Sub',
		'Sub _()',
		'Sub[Main]()',
		'Sub [unfinished()',
		'Sub Main$()',
		'Sub Main(',
		'Sub Main(())',
		'Sub Main() : End Sub',
		'Sub Main( _\n)',
		'Sub\u2003Main()',
		'Sub Main(\u00A0)',
		'Sub Main()\u3000'
	]) {
		const source = `  Class C\nSub First()\n' tentative edit\nEnd Sub\n${header}\n' body\nEnd Sub\nEnd Class`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

test('Class Sub boundaries cannot close a different parent or permit nesting', () => {
	for (const contents of [
		"Sub Main()\n' incomplete",
		'Sub Main()\nEnd Class',
		'Sub Main()\nEnd Module',
		'Sub Main()\nEnd Function',
		'Sub Main()\nEnd [Sub]',
		'Sub Main()\nEnd Sub extra',
		'Sub Main()\nSub Nested()\nEnd Sub\nEnd Sub',
		'End Sub',
		'Sub Main()\nEnd Sub\nEnd Sub',
		'Sub First()\nEnd Sub\nSub Incomplete()',
		'Sub Main()\nClass Nested\nEnd Class\nEnd Sub',
		'Sub Main()\nModule M\nEnd Module\nEnd Sub'
	]) {
		const source = `  Class C\n' tentative edit\n${contents}\nEnd Class`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
	for (const source of [
		'  Class C\nSub Main()\nEnd Sub\nEnd Module',
		'  Module M\nSub Main()\nEnd Sub\nEnd Class',
		'  Class C\nSub Main()\nEnd Sub',
		'  Class C\nSub Main()\nEnd Sub\nEnd Class\nSub Other()\nEnd Sub',
		'  Class C\nSub Main()\nEnd Sub\nEnd Class\nModule M\nEnd Module'
	])
		assert.equal(formatDocument(source), source);
});

for (const body of [...unsupportedModuleBodies, 'Exit Function', 'Return 1', 'Call Main()', 'Inherits Base', 'Implements I']) {
	test(`Class Subs preserve unsupported content and class-level code: ${JSON.stringify(body)}`, () => {
		for (const contents of [`Sub Main()\n' body\n${body}\nEnd Sub`, `Sub First()\nEnd Sub\n${body}\nSub Last()\nEnd Sub`]) {
			const source = `  Class C\n' tentative class edit\n${contents}\nEnd Class`;
			for (const options of indentationOptions) {
				assert.equal(formatDocument(source, options), source);
				assert.equal(formatDocument(formatDocument(source, options), options), source);
			}
		}
	});
}

for (const modifier of ['Public', 'Friend', 'pUbLiC', 'fRiEnD']) {
	test(`Structure header access modifier preserves spelling, spacing and indentation: ${modifier}`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
				for (const finalEol of ['', eol]) {
					for (const name of ['C', 'café', '\u{10400}２', '[Structure]', '[日本語]']) {
						const source = ` \t${modifier}\tStRuCtUrE ${name}  REM header${eol}' structure${eol}Sub Main()${eol}' body 😀${eol} End Sub${eol}' after${eol} End Structure${finalEol}`;
						const expected = `${modifier}\tStRuCtUrE ${name}  REM header${eol}${indent}' structure${eol}${indent}Sub Main()${eol}${indent.repeat(2)}' body 😀${eol}${indent}End Sub${eol}${indent}' after${eol}End Structure${finalEol}`;
						assert.equal(formatDocument(source, options), expected);
						assert.equal(formatDocument(expected, options), expected);
					}
				}
			}
		}
	});
}

test('modified Structure headers retain empty bodies, BOM, mixed EOLs and opaque contents', () => {
	for (const modifier of ['Public', 'Friend']) {
		const source = `\uFEFF  ' outside\r\n \t${modifier} Structure [café]\u2019header\n \t\r' structure\u2028Sub First()\n' body <a/> $"{name}"\u2029 End Sub\rSub Other ( )\nEnd Sub\n' after\n End Structure\t\n  REM outside`;
		const expected = `\uFEFF  ' outside\r\n${modifier} Structure [café]\u2019header\n \t\r    ' structure\u2028    Sub First()\n        ' body <a/> $"{name}"\u2029    End Sub\r    Sub Other ( )\n    End Sub\n    ' after\nEnd Structure\t\n  REM outside`;
		assert.equal(formatDocument(source), expected);
		assert.equal(formatDocument(expected), expected);
		const opaque = (text: string) =>
			tokenize(text)
				.filter((token) => token.kind !== 'whitespace')
				.map(({ kind, text }) => ({ kind, text }));
		assert.deepEqual(opaque(source), opaque(expected));
		assert.equal(formatDocument(`  ${modifier} Structure C\n End Structure`), `${modifier} Structure C\nEnd Structure`);
	}
});

test('Structure headers reject unsupported, repeated, combined and malformed prefixes', () => {
	for (const prefix of [
		'Private',
		'Protected',
		'Protected Friend',
		'Friend Protected',
		'Private Protected',
		'Public Public',
		'Friend Friend',
		'Public Friend',
		'Friend Public',
		'Public Private',
		'Private Public',
		'Friend Private',
		'Private Friend',
		'Public Protected',
		'Protected Public',
		'Shared',
		'Public Shared',
		'Partial',
		'Public Partial',
		'Friend Partial',
		'Partial Friend',
		'MustInherit',
		'Public MustInherit',
		'NotInheritable',
		'Friend NotInheritable',
		'Shadows',
		'Public Shadows',
		'[Public]',
		'Public_',
		'Public$'
	]) {
		const source = `  ${prefix} Structure C\n' body\n End Structure`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
	for (const header of [
		'Public',
		'Friend Structure',
		'PublicStructure C',
		'Public [Structure] C',
		'Public Structure[C]',
		'Public Structure _',
		'Public Structure [unfinished',
		'Public Structure C$',
		'Public Structure C extra',
		'Public Structure C()',
		'Friend Structure C(Of T)',
		'Public\u2003Structure C',
		'Friend\u00A0Structure C',
		'Public\uFEFFStructure C',
		'Public _\nStructure C',
		"Public 'comment\nStructure C",
		'Public\nStructure C',
		'<Attr> Public Structure C'
	]) {
		const source = `  ${header}\n' body\n End Structure`;
		assert.equal(formatDocument(source), source);
	}
});

test('Structure header modifiers cannot migrate into member or nested declaration contexts', () => {
	for (const source of [
		"  Public Structure C\n' incomplete",
		'  Friend Structure C\nSub Main()\nEnd Structure',
		'  Public Structure C\nPublic End Structure',
		'  Friend Structure C\nEnd Module',
		'  Public Structure C\nEnd Structure\nFriend Structure D\nEnd Structure',
		'  Module M\nPublic Structure C\nEnd Structure\nEnd Module',
		'  Structure C\nFriend Structure D\nEnd Structure\nEnd Structure',
		'  Public Structure C\nSub Main()\nPublic Structure D\nEnd Structure\nEnd Sub\nEnd Structure'
	])
		assert.equal(formatDocument(source), source);
	for (const modifier of ['Public', 'Friend']) {
		for (const header of ['Protected Sub Main()', 'Public Shared Sub Main()', 'Friend Partial Sub Main()', 'Private Async Sub Main()', 'Protected Friend Sub Main()', 'Sub New()', 'Sub [New]()']) {
			const source = `  ${modifier} Structure C\nSub First()\n' tentative edit\nEnd Sub\n${header}\nEnd Sub\nEnd Structure`;
			assert.equal(formatDocument(source), source);
		}
	}
});

for (const body of [...unsupportedModuleBodies, 'Inherits Base', 'Implements I', 'Exit Function', 'Return 1', 'Structure Nested\nEnd Structure']) {
	test(`Structure access modifiers retain whole-document fallback: ${JSON.stringify(body)}`, () => {
		for (const modifier of ['Public', 'Friend']) {
			for (const contents of [body, `Sub Main()\n' tentative edit\n${body}\nEnd Sub`]) {
				const source = `  ${modifier} Structure C\n' structure\n${contents}\n End Structure`;
				for (const options of indentationOptions) {
					assert.equal(formatDocument(source, options), source);
					assert.equal(formatDocument(formatDocument(source, options), options), source);
				}
			}
		}
	});
}

for (const modifier of ['Public', 'Friend', 'pUbLiC', 'fRiEnD']) {
	test(`Class header access modifier preserves spelling, spacing and indentation: ${modifier}`, () => {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
				for (const finalEol of ['', eol]) {
					for (const name of ['C', 'café', '\u{10400}２', '[Class]', '[日本語]']) {
						const source = ` \t${modifier}\tClAsS ${name}  REM header${eol}' class${eol}Sub Main()${eol}' body 😀${eol} End Sub${eol}' after${eol} End Class${finalEol}`;
						const expected = `${modifier}\tClAsS ${name}  REM header${eol}${indent}' class${eol}${indent}Sub Main()${eol}${indent.repeat(2)}' body 😀${eol}${indent}End Sub${eol}${indent}' after${eol}End Class${finalEol}`;
						assert.equal(formatDocument(source, options), expected);
						assert.equal(formatDocument(expected, options), expected);
					}
				}
			}
		}
	});
}

test('modified Class headers retain empty bodies, BOM, mixed EOLs and opaque contents', () => {
	for (const modifier of ['Public', 'Friend']) {
		const source = `\uFEFF  ' outside\r\n \t${modifier} Class [café]\u2019header\n \t\r' class\u2028Sub First()\n' body <a/> $"{name}"\u2029 End Sub\rSub Other ( )\nEnd Sub\n' after\n End Class\t\n  REM outside`;
		const expected = `\uFEFF  ' outside\r\n${modifier} Class [café]\u2019header\n \t\r    ' class\u2028    Sub First()\n        ' body <a/> $"{name}"\u2029    End Sub\r    Sub Other ( )\n    End Sub\n    ' after\nEnd Class\t\n  REM outside`;
		assert.equal(formatDocument(source), expected);
		assert.equal(formatDocument(expected), expected);
		const opaque = (text: string) =>
			tokenize(text)
				.filter((token) => token.kind !== 'whitespace')
				.map(({ kind, text }) => ({ kind, text }));
		assert.deepEqual(opaque(source), opaque(expected));
		assert.equal(formatDocument(`  ${modifier} Class C\n End Class`), `${modifier} Class C\nEnd Class`);
	}
});

test('Class headers reject unsupported, repeated, combined and malformed prefixes', () => {
	for (const prefix of [
		'Private',
		'Protected',
		'Protected Friend',
		'Friend Protected',
		'Private Protected',
		'Public Public',
		'Friend Friend',
		'Public Friend',
		'Friend Public',
		'Public Private',
		'Private Public',
		'Friend Private',
		'Private Friend',
		'Public Protected',
		'Protected Public',
		'Shared',
		'Public Shared',
		'Partial',
		'Public Partial',
		'Friend Partial',
		'Partial Friend',
		'MustInherit',
		'Public MustInherit',
		'NotInheritable',
		'Friend NotInheritable',
		'Shadows',
		'Public Shadows',
		'[Public]',
		'Public_',
		'Public$'
	]) {
		const source = `  ${prefix} Class C\n' body\n End Class`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
	for (const header of [
		'Public',
		'Friend Class',
		'PublicClass C',
		'Public [Class] C',
		'Public Class[C]',
		'Public Class _',
		'Public Class [unfinished',
		'Public Class C$',
		'Public Class C extra',
		'Public Class C()',
		'Friend Class C(Of T)',
		'Public\u2003Class C',
		'Friend\u00A0Class C',
		'Public\uFEFFClass C',
		'Public _\nClass C',
		"Public 'comment\nClass C",
		'Public\nClass C',
		'<Attr> Public Class C'
	]) {
		const source = `  ${header}\n' body\n End Class`;
		assert.equal(formatDocument(source), source);
	}
});

test('Class header modifiers cannot migrate into member or nested declaration contexts', () => {
	for (const source of [
		"  Public Class C\n' incomplete",
		'  Friend Class C\nSub Main()\nEnd Class',
		'  Public Class C\nPublic End Class',
		'  Friend Class C\nEnd Module',
		'  Public Class C\nEnd Class\nFriend Class D\nEnd Class',
		'  Module M\nPublic Class C\nEnd Class\nEnd Module',
		'  Class C\nFriend Class D\nEnd Class\nEnd Class',
		'  Public Class C\nSub Main()\nPublic Class D\nEnd Class\nEnd Sub\nEnd Class'
	])
		assert.equal(formatDocument(source), source);
	for (const modifier of ['Public', 'Friend']) {
		for (const header of ['Public Shared Sub Main()', 'Friend Partial Sub Main()', 'Private Async Sub Main()', 'Protected Friend Sub Main()', 'Sub New()', 'Sub [New]()']) {
			const source = `  ${modifier} Class C\nSub First()\n' tentative edit\nEnd Sub\n${header}\nEnd Sub\nEnd Class`;
			assert.equal(formatDocument(source), source);
		}
	}
});

for (const body of [...unsupportedModuleBodies, 'Inherits Base', 'Implements I', 'Exit Function', 'Return 1']) {
	test(`Class access modifiers retain whole-document fallback: ${JSON.stringify(body)}`, () => {
		for (const modifier of ['Public', 'Friend']) {
			for (const contents of [body, `Sub Main()\n' tentative edit\n${body}\nEnd Sub`]) {
				const source = `  ${modifier} Class C\n' class\n${contents}\n End Class`;
				for (const options of indentationOptions) {
					assert.equal(formatDocument(source, options), source);
					assert.equal(formatDocument(formatDocument(source, options), options), source);
				}
			}
		}
	});
}

for (const modifier of ['Public', 'Friend', 'Private', 'pUbLiC', 'fRiEnD', 'pRiVaTe']) {
	test(`Structure Sub access modifier retains exact output and is idempotent: ${modifier}`, () => {
		for (const outer of ['Structure', 'Public Structure', 'Friend Structure']) {
			for (const options of indentationOptions) {
				const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
				for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
					for (const finalEol of ['', eol]) {
						const source = `  ${outer} C${eol}' structure${eol}\t${modifier}\tSuB [café] ( \t) REM header${eol}' body 😀${eol} End Sub${eol}' after${eol} End Structure${finalEol}`;
						const expected = `${outer} C${eol}${indent}' structure${eol}${indent}${modifier}\tSuB [café] ( \t) REM header${eol}${indent.repeat(2)}' body 😀${eol}${indent}End Sub${eol}${indent}' after${eol}End Structure${finalEol}`;
						assert.equal(formatDocument(source, options), expected);
						assert.equal(formatDocument(expected, options), expected);
					}
				}
			}
		}
	});
}

test('Structure Sub modifiers coexist with unmodified siblings and preserve opaque text', () => {
	const source =
		'\uFEFF  Friend Structure [日本語]\r\nPublic Sub First()\nEnd Sub\rPrivate\tSub [Sub]() REM header\u2028\u2018 body <a/> $"{name}"\u2029 End Sub\n \t\nFriend Sub café()\nEnd Sub\nSub \u{10400}２()\nEnd Sub\nSub Last()\nEnd Sub\n\tEnd Structure\n  REM outside';
	const expected =
		'\uFEFFFriend Structure [日本語]\r\n    Public Sub First()\n    End Sub\r    Private\tSub [Sub]() REM header\u2028        \u2018 body <a/> $"{name}"\u2029    End Sub\n \t\n    Friend Sub café()\n    End Sub\n    Sub \u{10400}２()\n    End Sub\n    Sub Last()\n    End Sub\nEnd Structure\n  REM outside';
	assert.equal(formatDocument(source), expected);
	assert.equal(formatDocument(expected), expected);
	const opaque = (text: string) =>
		tokenize(text)
			.filter((token) => token.kind !== 'whitespace')
			.map(({ kind, text }) => ({ kind, text }));
	assert.deepEqual(opaque(source), opaque(expected));
});

test('Structure Subs reject combined, repeated and other procedure modifiers', () => {
	for (const first of ['Public', 'Friend', 'Private', 'Protected']) {
		for (const second of ['Public', 'Friend', 'Private', 'Protected', 'Shared', 'Async', 'Partial', 'Overloads', 'Overrides', 'Shadows']) {
			const source = `  Structure C\nSub First()\n' tentative edit\nEnd Sub\n${first} ${second} Sub Main()\nEnd Sub\nEnd Structure`;
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
		}
	}
	for (const header of ['Shared Public Sub Main()', 'Async Private Sub Main()', 'Partial Friend Sub Main()', '[Public] Sub Main()', 'PublicSub Main()', 'Public$ Sub Main()']) {
		const source = `  Structure C\n' tentative edit\n${header}\nEnd Sub\nEnd Structure`;
		assert.equal(formatDocument(source), source);
	}
});

test('Structure Sub modifiers retain malformed signature, constructor and context exclusions', () => {
	for (const modifier of ['Public', 'Friend', 'Private']) {
		for (const signature of [
			'',
			'Sub',
			'Sub Main',
			'Sub Main(',
			'Sub Main(x As Integer)',
			'Sub Main(Of T)()',
			'Sub Main() Handles x.Click',
			'Sub Main() Implements I.Main',
			'Sub Main() extra',
			'Sub Main() : End Sub',
			'Sub[Main]()',
			'[Sub] Main()',
			'Sub _()',
			'Sub [unfinished()',
			'Sub Main$()',
			'Sub Main(\u3000)',
			'Sub New()',
			'Sub nEw()',
			'Sub [New]()',
			'Sub [nEw]()',
			'_\nSub Main()',
			"'comment\nSub Main()",
			'\nSub Main()',
			'\u2003Sub Main()',
			'\uFEFFSub Main()'
		]) {
			const source = `  Structure C\nSub First()\nEnd Sub\n${modifier} ${signature}\n' body\nEnd Sub\nEnd Structure`;
			assert.equal(formatDocument(source), source);
		}
		for (const contents of [
			`${modifier} End Structure`,
			`${modifier} Sub Main()\n${modifier} End Sub`,
			`${modifier} Sub Main()\nSub Nested()\nEnd Sub\nEnd Sub`,
			`${modifier} Sub Main()\nEnd Module`,
			`${modifier} Sub Main()\nEnd Structure`,
			`Sub First()\nEnd Sub\n${modifier} Sub Incomplete()`
		]) {
			const source = `  Structure C\n' tentative edit\n${contents}\nEnd Structure`;
			assert.equal(formatDocument(source), source);
		}
		for (const source of [`  ${modifier} Sub Main()\nEnd Sub`, `  Structure C\nEnd Structure\n${modifier} Sub Main()\nEnd Sub`]) {
			assert.equal(formatDocument(source), source);
		}
	}
});

for (const body of [...unsupportedModuleBodies, 'Exit Function', 'Return 1', 'Call Main()', 'Inherits Base', 'Implements I', 'Structure Nested\nEnd Structure']) {
	test(`Structure Sub access modifiers preserve unsupported bodies entirely: ${JSON.stringify(body)}`, () => {
		for (const modifier of ['Public', 'Friend', 'Private']) {
			const source = `  Public Structure C\nSub First()\nEnd Sub\n${modifier} Sub Main()\n' tentative body edit\n${body}\nEnd Sub\nEnd Structure`;
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
		}
	});
}

for (const modifier of ['Public', 'Friend', 'Private', 'Protected', 'pUbLiC', 'fRiEnD', 'pRiVaTe', 'pRoTeCtEd']) {
	test(`Class Sub access modifier retains exact output and is idempotent: ${modifier}`, () => {
		for (const outer of ['Class', 'Public Class', 'Friend Class']) {
			for (const options of indentationOptions) {
				const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
				for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
					for (const finalEol of ['', eol]) {
						const source = `  ${outer} C${eol}' class${eol}\t${modifier}\tSuB [café] ( \t) REM header${eol}' body 😀${eol} End Sub${eol}' after${eol} End Class${finalEol}`;
						const expected = `${outer} C${eol}${indent}' class${eol}${indent}${modifier}\tSuB [café] ( \t) REM header${eol}${indent.repeat(2)}' body 😀${eol}${indent}End Sub${eol}${indent}' after${eol}End Class${finalEol}`;
						assert.equal(formatDocument(source, options), expected);
						assert.equal(formatDocument(expected, options), expected);
					}
				}
			}
		}
	});
}

test('Class Sub modifiers coexist with unmodified siblings and preserve opaque text', () => {
	const source =
		'\uFEFF  Friend Class [日本語]\r\nPublic Sub First()\nEnd Sub\rPrivate\tSub [Sub]() REM header\u2028\u2018 body <a/> $"{name}"\u2029 End Sub\n \t\nFriend Sub café()\nEnd Sub\nProtected Sub \u{10400}２()\nEnd Sub\nSub Last()\nEnd Sub\n\tEnd Class\n  REM outside';
	const expected =
		'\uFEFFFriend Class [日本語]\r\n    Public Sub First()\n    End Sub\r    Private\tSub [Sub]() REM header\u2028        \u2018 body <a/> $"{name}"\u2029    End Sub\n \t\n    Friend Sub café()\n    End Sub\n    Protected Sub \u{10400}２()\n    End Sub\n    Sub Last()\n    End Sub\nEnd Class\n  REM outside';
	assert.equal(formatDocument(source), expected);
	assert.equal(formatDocument(expected), expected);
	const opaque = (text: string) =>
		tokenize(text)
			.filter((token) => token.kind !== 'whitespace')
			.map(({ kind, text }) => ({ kind, text }));
	assert.deepEqual(opaque(source), opaque(expected));
});

test('Class Subs reject combined, repeated and other procedure modifiers', () => {
	for (const first of ['Public', 'Friend', 'Private', 'Protected']) {
		for (const second of ['Public', 'Friend', 'Private', 'Protected', 'Shared', 'Async', 'Partial', 'Overloads', 'Overrides', 'Shadows']) {
			const source = `  Class C\nSub First()\n' tentative edit\nEnd Sub\n${first} ${second} Sub Main()\nEnd Sub\nEnd Class`;
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
		}
	}
	for (const header of ['Shared Public Sub Main()', 'Async Private Sub Main()', 'Partial Friend Sub Main()', '[Public] Sub Main()', 'PublicSub Main()', 'Public$ Sub Main()']) {
		const source = `  Class C\n' tentative edit\n${header}\nEnd Sub\nEnd Class`;
		assert.equal(formatDocument(source), source);
	}
});

test('Class Sub modifiers retain malformed signature, constructor and context exclusions', () => {
	for (const modifier of ['Public', 'Friend', 'Private', 'Protected']) {
		for (const signature of [
			'',
			'Sub',
			'Sub Main',
			'Sub Main(',
			'Sub Main(x As Integer)',
			'Sub Main(Of T)()',
			'Sub Main() Handles x.Click',
			'Sub Main() Implements I.Main',
			'Sub Main() extra',
			'Sub Main() : End Sub',
			'Sub[Main]()',
			'[Sub] Main()',
			'Sub _()',
			'Sub [unfinished()',
			'Sub Main$()',
			'Sub Main(\u3000)',
			'Sub New()',
			'Sub nEw()',
			'Sub [New]()',
			'Sub [nEw]()',
			'_\nSub Main()',
			"'comment\nSub Main()",
			'\nSub Main()',
			'\u2003Sub Main()',
			'\uFEFFSub Main()'
		]) {
			const source = `  Class C\nSub First()\nEnd Sub\n${modifier} ${signature}\n' body\nEnd Sub\nEnd Class`;
			assert.equal(formatDocument(source), source);
		}
		for (const contents of [
			`${modifier} End Class`,
			`${modifier} Sub Main()\n${modifier} End Sub`,
			`${modifier} Sub Main()\nSub Nested()\nEnd Sub\nEnd Sub`,
			`${modifier} Sub Main()\nEnd Module`,
			`${modifier} Sub Main()\nEnd Class`,
			`Sub First()\nEnd Sub\n${modifier} Sub Incomplete()`
		]) {
			const source = `  Class C\n' tentative edit\n${contents}\nEnd Class`;
			assert.equal(formatDocument(source), source);
		}
		for (const source of [`  ${modifier} Sub Main()\nEnd Sub`, `  Class C\nEnd Class\n${modifier} Sub Main()\nEnd Sub`]) {
			assert.equal(formatDocument(source), source);
		}
	}
});

test('Protected remains specific to Class members', () => {
	for (const source of [
		'  Protected Structure S\nEnd Structure',
		'  Structure S\nProtected Sub Main()\nEnd Sub\nEnd Structure',
		'  Public Structure S\nSub First()\nEnd Sub\npRoTeCtEd Sub Main()\nEnd Sub\nEnd Structure',
		'  Friend Structure S\nSub First()\nEnd Sub\nProtected Friend Sub Main()\nEnd Sub\nEnd Structure',
		'  Protected Class C\nEnd Class',
		'  Protected Module M\nEnd Module',
		'  Module M\nProtected Sub Main()\nEnd Sub\nEnd Module',
		'  Public Module M\nSub First()\nEnd Sub\nProtected Sub Main()\nEnd Sub\nEnd Module',
		'  Class C\nSub Main()\nProtected Sub Nested()\nEnd Sub\nEnd Sub\nEnd Class'
	]) {
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
});

for (const body of [...unsupportedModuleBodies, 'Exit Function', 'Return 1', 'Call Main()', 'Inherits Base', 'Implements I']) {
	test(`Class Sub access modifiers preserve unsupported bodies entirely: ${JSON.stringify(body)}`, () => {
		for (const modifier of ['Public', 'Friend', 'Private', 'Protected']) {
			const source = `  Public Class C\nSub First()\nEnd Sub\n${modifier} Sub Main()\n' tentative body edit\n${body}\nEnd Sub\nEnd Class`;
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
		}
	});
}

for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
	test(`Module Function siblings preserve ${JSON.stringify(eol)} and are idempotent`, () => {
		for (const outer of ['Module', 'Public Module', 'Friend Module']) {
			for (const options of indentationOptions) {
				const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
				for (const finalEol of ['', eol]) {
					const input =
						[
							`  ${outer} M`,
							"' module",
							'Private Sub Before()',
							'End Sub',
							'Function First() As Integer',
							"' body 😀",
							' End Function',
							'REM between',
							'\tFunction Other ( ) As [Result]',
							'End Function',
							'Friend Sub After()',
							'End Sub',
							"' after",
							' End Module'
						].join(eol) + finalEol;
					const expected =
						[
							`${outer} M`,
							`${indent}' module`,
							`${indent}Private Sub Before()`,
							`${indent}End Sub`,
							`${indent}Function First() As Integer`,
							`${indent.repeat(2)}' body 😀`,
							`${indent}End Function`,
							`${indent}REM between`,
							`${indent}Function Other ( ) As [Result]`,
							`${indent}End Function`,
							`${indent}Friend Sub After()`,
							`${indent}End Sub`,
							`${indent}' after`,
							'End Module'
						].join(eol) + finalEol;
					assert.equal(formatDocument(input, options), expected);
					assert.equal(formatDocument(expected, options), expected);
				}
			}
		}
	});
}

for (const eol of ['\r\n', '\n', '\r', '\u2028', '\u2029']) {
	test(`Module, Class and Structure Function access modifiers preserve ${JSON.stringify(eol)} and mixed siblings`, () => {
		for (const outer of ['Module', 'Public Module', 'Friend Module', 'Class', 'Public Class', 'Friend Class', 'Structure', 'Public Structure', 'Friend Structure']) {
			for (const options of indentationOptions) {
				const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
				for (const finalEol of ['', eol]) {
					const source =
						[
							`  ${outer} M`,
							'Private Sub Before()',
							'End Sub',
							'pUbLiC\tFunction First() As Integer',
							"' body 😀",
							' End Function',
							'REM between',
							'\tFrIeNd  fUnCtIoN [Other] ( ) aS [Result]',
							'End Function',
							'Private Function Last() As Object',
							'End Function',
							'Function Bare() As String',
							'End Function',
							'Friend Sub After()',
							'End Sub',
							` End ${outer.split(' ').at(-1)}`
						].join(eol) + finalEol;
					const expected =
						[
							`${outer} M`,
							`${indent}Private Sub Before()`,
							`${indent}End Sub`,
							`${indent}pUbLiC\tFunction First() As Integer`,
							`${indent.repeat(2)}' body 😀`,
							`${indent}End Function`,
							`${indent}REM between`,
							`${indent}FrIeNd  fUnCtIoN [Other] ( ) aS [Result]`,
							`${indent}End Function`,
							`${indent}Private Function Last() As Object`,
							`${indent}End Function`,
							`${indent}Function Bare() As String`,
							`${indent}End Function`,
							`${indent}Friend Sub After()`,
							`${indent}End Sub`,
							`End ${outer.split(' ').at(-1)}`
						].join(eol) + finalEol;
					assert.equal(formatDocument(source, options), expected);
					assert.equal(formatDocument(expected, options), expected);
				}
			}
		}
	});
}

test('Module Function modifiers reject malformed prefixes and wrong declaration contexts', () => {
	for (const modifier of ['Public', 'Friend', 'Private']) {
		for (const header of [
			`${modifier} ${modifier} Function F() As Integer`,
			`${modifier} Protected Function F() As Integer`,
			`${modifier} Shared Function F() As Integer`,
			`${modifier} Async Function F() As Integer`,
			`${modifier} Iterator Function F() As Integer`,
			`${modifier} Partial Function F() As Integer`,
			`${modifier} Overloads Function F() As Integer`,
			`${modifier} Shadows Function F() As Integer`,
			`${modifier}[Function] F() As Integer`,
			`${modifier}Function F() As Integer`,
			`${modifier}\u2003Function F() As Integer`,
			`${modifier} _\nFunction F() As Integer`,
			`${modifier} ' comment\nFunction F() As Integer`
		]) {
			const source = `  Module M\nPublic Function Before() As Integer\nEnd Function\n${header}\nEnd Function\nEnd Module`;
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
		}
		for (const source of [
			`  ${modifier} Function F() As Integer\nEnd Function`,
			`  Class C\n' tentative edit\n${modifier} Function F() As Integer\nEnd Function\nEnd Module`,
			`  Structure S\n' tentative edit\n${modifier} Function F() As Integer\nEnd Function\nEnd Class`,
			`  Module M\nSub S()\n${modifier} Function F() As Integer\nEnd Function\nEnd Sub\nEnd Module`,
			`  Module M\nPrivate Function F() As Integer\n${modifier} Function G() As Integer\nEnd Function\nEnd Function\nEnd Module`,
			`  Module M\n${modifier} Function F() As Integer\nEnd Sub\nEnd Module`,
			`  Module M\n${modifier} Function F() As Integer\n' incomplete`,
			`  Module M\n${modifier} Function F() As Integer\nEnd Function\n${modifier} End Module`,
			`  Module M\n${modifier} Function F() As Integer\n${modifier} End Function\nEnd Module`,
			`  Module M\nEnd Module\n${modifier} Function F() As Integer\nEnd Function`
		]) {
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
		}
		for (const body of [...unsupportedModuleBodies, 'Return 1 + 2', 'Exit Sub', 'F = 1']) {
			const source = `  Module M\nPublic Sub Before()\nEnd Sub\n${modifier} Function F() As Integer\n' tentative edit\n${body}\nEnd Function\nEnd Module`;
			for (const options of indentationOptions) {
				assert.equal(formatDocument(source, options), source);
				assert.equal(formatDocument(formatDocument(source, options), options), source);
			}
		}
	}
});

test('Module Functions preserve lexical names, simple return types, BOM, mixed EOLs and opaque comments', () => {
	for (const name of ['Read', 'café', '\u{10400}２', '[Function]', '[_name]', '[日本語]']) {
		for (const type of ['Integer', 'Object', 'Result', 'café', '[Class]', '[日本語]', '\u{10400}２']) {
			for (const modifier of ['', 'pUbLiC\t', 'FrIeNd  ', 'PrIvAtE\t ']) {
				const source = `\uFEFF  ' outside\r\n  Module M\n \t\r${modifier}fUnCtIoN\t${name}\t( \t)\taS\t${type}\u2019header\u2028\u2018<a/> $"{name}" _\u2029 \t\n eNd\tFuNcTiOn REM end\r' module\n End Module\t\n  REM outside`;
				const expected = `\uFEFF  ' outside\r\nModule M\n \t\r    ${modifier}fUnCtIoN\t${name}\t( \t)\taS\t${type}\u2019header\u2028        \u2018<a/> $"{name}" _\u2029 \t\n    eNd\tFuNcTiOn REM end\r    ' module\nEnd Module\t\n  REM outside`;
				assert.equal(formatDocument(source), expected);
				assert.equal(formatDocument(expected), expected);
				const opaque = (text: string) =>
					tokenize(text)
						.filter((token) => token.kind !== 'whitespace')
						.map(({ kind, text }) => ({ kind, text }));
				assert.deepEqual(opaque(source), opaque(expected));
			}
		}
	}
});

test('Module Functions reject unsupported signatures and modifiers after a valid sibling', () => {
	for (const header of [
		'Function',
		'Function F',
		'Function F()',
		'Function F As Integer',
		'Function F() As',
		'Function F() As _',
		'Function _() As Integer',
		'Function[F]() As Integer',
		'Function [unfinished() As Integer',
		'Function [bad name]() As Integer',
		'Function F$() As Integer',
		'Function F() As Integer$',
		'Function F() As [unfinished',
		'Function F() As [bad name]',
		'Function F() As System.Int32',
		'Function F() As Integer()',
		'Function F() As List(Of Integer)',
		'Function F() As Integer?',
		'Function F() As New Result',
		'Function F() As 1',
		'Function F() As "Integer"',
		'Function F() As <a/>',
		'Function F(x As Integer) As Integer',
		'Function F(Of T)() As T',
		'Function F()As Integer',
		'Function F() As[Result]',
		'Function F() [As] Integer',
		'Function F() As Integer extra',
		'Function F() As Integer Handles x.Click',
		'Function F() As Integer Implements I.F',
		'Function F() As Integer : End Function',
		'Function F( _\n) As Integer',
		'Function F() _\nAs Integer',
		'Function F() As _\nInteger',
		'Function\u2003F() As Integer',
		'Function F(\u00A0) As Integer',
		'Function F()\u3000As Integer',
		'Function F() As\u2003Integer',
		'Public Friend Function F() As Integer',
		'Friend Private Function F() As Integer',
		'Private Public Function F() As Integer',
		'Protected Function F() As Integer',
		'Protected Friend Function F() As Integer',
		'Private Protected Function F() As Integer',
		'Shared Function F() As Integer',
		'Async Function F() As Integer',
		'Iterator Function F() As Integer',
		'<Attr> Function F() As Integer'
	]) {
		for (const prefix of ['', 'Public ', 'Friend ', 'Private ']) {
			const source = `  Module M\nSub Before()\n' tentative edit\nEnd Sub\n${prefix}${header}\n' body\nEnd Function\nEnd Module`;
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
			const structureSource = source.replace(/^  Module M/, '  Structure S').replace(/End Module$/, 'End Structure');
			assert.equal(formatDocument(structureSource), structureSource);
			if (prefix !== '' || header !== 'Protected Function F() As Integer') {
				const classSource = source.replace(/^  Module M/, '  Class C').replace(/End Module$/, 'End Class');
				assert.equal(formatDocument(classSource), classSource);
			}
		}
	}
});

test('Module Function boundaries reject incomplete, nested, mismatched and wrong-context declarations', () => {
	for (const contents of [
		"Function F() As Integer\n' incomplete",
		'Function F() As Integer\nEnd Module',
		'Function F() As Integer\nEnd Sub',
		'Function F() As Integer\nEnd Class',
		'Function F() As Integer\nEnd Structure',
		'Function F() As Integer\nEnd [Function]',
		'Function F() As Integer\nEndFunction',
		'Function F() As Integer\nEnd Function extra',
		'Function F() As Integer\nEnd Function()',
		'Function F() As Integer\nEnd Function :',
		'Function F() As Integer\nSub Nested()\nEnd Sub\nEnd Function',
		'Sub S()\nFunction F() As Integer\nEnd Function\nEnd Sub',
		'Function F() As Integer\nFunction G() As Integer\nEnd Function\nEnd Function',
		'Function F() As Integer\nEnd Function\nEnd Function',
		'End Function',
		'Function F() As Integer\nEnd Function\nFunction Incomplete() As Integer'
	]) {
		const source = `  Module M\n' tentative edit\n${contents}\nEnd Module`;
		for (const options of indentationOptions) assert.equal(formatDocument(source, options), source);
	}
	for (const source of [
		'  Function F() As Integer\nEnd Function',
		'  Module M\nEnd Module\nFunction F() As Integer\nEnd Function',
		'  Module M\nFunction F() As Integer\nEnd Function',
		'  Module M\nFunction F() As Integer\nEnd Function\nEnd Class',
		'  Class C\nFunction F() As Integer\nEnd Function\nEnd Structure',
		'  Structure S\nFunction F() As Integer\nEnd Function\nEnd Module',
		'  Module M\nFunction F() As Integer\nEnd Function\nEnd Module\nunknown'
	])
		assert.equal(formatDocument(source), source);
});

for (const body of [...unsupportedModuleBodies, 'Return 1 + 2', 'Exit Sub', 'F = 1', 'Call Main()', 'Structure S\nEnd Structure']) {
	test(`Module Functions preserve unsupported body and module-level code: ${JSON.stringify(body)}`, () => {
		for (const contents of [`Function F() As Integer\n' body\n${body}\nEnd Function`, `Function F() As Integer\nEnd Function\n${body}\nFunction G() As Result\nEnd Function`]) {
			const source = `  Module M\n' tentative edit\n${contents}\nEnd Module`;
			const classSource = source.replace(/^  Module M/, '  Class C').replace(/End Module$/, 'End Class');
			assert.equal(formatDocument(classSource), classSource);
			const structureSource = source.replace(/^  Module M/, '  Structure S').replace(/End Module$/, 'End Structure');
			assert.equal(formatDocument(structureSource), structureSource);
			for (const options of indentationOptions) {
				assert.equal(formatDocument(source, options), source);
				assert.equal(formatDocument(formatDocument(source, options), options), source);
			}
		}
	});
}

test('Class and Structure Functions retain their parent across mixed members and preserve opaque text', () => {
	const source =
		'\uFEFF  Friend Class [日本語]\r\nProtected\tfUnCtIoN [Read] ( ) aS [Result] REM header\u2028\u2018 body <a/> $"{name}"\u2029 \t\n End\tFunction\r\n\tREM class\nPrivate Sub After()\nEnd Sub\nFunction café() As Integer\nEnd Function\n End Class\n  REM outside';
	const expected =
		'\uFEFFFriend Class [日本語]\r\n    Protected\tfUnCtIoN [Read] ( ) aS [Result] REM header\u2028        \u2018 body <a/> $"{name}"\u2029 \t\n    End\tFunction\r\n    REM class\n    Private Sub After()\n    End Sub\n    Function café() As Integer\n    End Function\nEnd Class\n  REM outside';
	assert.equal(formatDocument(source), expected);
	assert.equal(formatDocument(expected), expected);
	for (const body of [
		'End Module',
		'End Structure',
		'Protected Friend Function F() As Integer\nEnd Function',
		'Private Protected Function F() As Integer\nEnd Function',
		'Protected Sub New()\nEnd Sub'
	]) {
		const input = `  Class C\nProtected Function First() As Integer\n' tentative edit\n${body}\nEnd Function\nEnd Class`;
		assert.equal(formatDocument(input), input);
	}
	const structureSource = source.replaceAll('Class', 'Structure').replace('Protected', 'Private');
	const structureExpected = expected.replaceAll('Class', 'Structure').replace('Protected', 'Private');
	assert.equal(formatDocument(structureSource), structureExpected);
	assert.equal(formatDocument(structureExpected), structureExpected);
	for (const member of ['Protected Function F() As Integer\nEnd Function', 'Protected Friend Function F() As Integer\nEnd Function', 'Private Protected Function F() As Integer\nEnd Function']) {
		const input = `  Structure S\n${member}\nEnd Structure`;
		assert.equal(formatDocument(input), input);
	}
});

test('Function literal Returns preserve literal text and trailing comments', () => {
	for (const literal of [
		'0',
		'1_024UL',
		'&H_FFUS',
		'&B10',
		'&O77',
		'.25',
		'1.25e-2F',
		'-1',
		'+1',
		'- .25',
		'+\t&H_FFUS',
		'-&B10',
		'+ &O77',
		'-1.25e-2F',
		'""',
		'"café 😀"',
		'"a""b"',
		'"x"c',
		'#1/2/2003#',
		'#1:02 PM#',
		'TrUe',
		'False',
		'Nothing'
	]) {
		const source = `  Module M\nPublic Function F() As Object\n\tReTuRn\t${literal} ' raw tail  \n End Function\n End Module`;
		const expected = `Module M\n    Public Function F() As Object\n        ReTuRn\t${literal} ' raw tail  \n    End Function\nEnd Module`;
		assert.equal(formatDocument(source), expected);
		assert.equal(formatDocument(expected), expected);
	}
});

test('Return and procedure Exit statements keep body indentation and parent transitions with mixed EOLs', () => {
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			const source = `\uFEFF  Friend ${parent} [café]\r\nPrivate Sub Before()\n eXiT\tSuB REM exit tail  \r' after exit\n Return\n\tReTuRn' café 😀  \nEnd Sub\rPublic Function F() As Object\u2028' body\nReturn "a""b" REM tail\r\n \t\n Return Nothing\u2029 eXiT\tFuNcTiOn' tail  \r' after Function exit\n\tReturn\t- \t1.25e-2F\rEnd Function\n' between\nFunction G() As Boolean\n Exit Function\nReturn True\nEnd Function\nFriend Sub After()\n Exit Sub\n Return REM exit\nEnd Sub\n End ${parent}\n  ' outside`;
			const expected = `\uFEFFFriend ${parent} [café]\r\n${indent}Private Sub Before()\n${indent.repeat(2)}eXiT\tSuB REM exit tail  \r${indent.repeat(2)}' after exit\n${indent.repeat(2)}Return\n${indent.repeat(2)}ReTuRn' café 😀  \n${indent}End Sub\r${indent}Public Function F() As Object\u2028${indent.repeat(2)}' body\n${indent.repeat(2)}Return "a""b" REM tail\r\n \t\n${indent.repeat(2)}Return Nothing\u2029${indent.repeat(2)}eXiT\tFuNcTiOn' tail  \r${indent.repeat(2)}' after Function exit\n${indent.repeat(2)}Return\t- \t1.25e-2F\r${indent}End Function\n${indent}' between\n${indent}Function G() As Boolean\n${indent.repeat(2)}Exit Function\n${indent.repeat(2)}Return True\n${indent}End Function\n${indent}Friend Sub After()\n${indent.repeat(2)}Exit Sub\n${indent.repeat(2)}Return REM exit\n${indent}End Sub\nEnd ${parent}\n  ' outside`;
			assert.equal(formatDocument(source, options), expected);
			assert.equal(formatDocument(expected, options), expected);
		}
	}
});

test('Literal-Boolean multiline If blocks preserve text and restore procedure indentation', () => {
	const omitThen = (text: string) => text.replace(/[ \t]+Then\b/gi, '');
	const negate = (text: string, operators = 1) => text.replace(/\b(If|ElseIf)([ \t]+)(?=\(|True\b|False\b)/gi, '$1$2' + 'nOt\t'.repeat(operators));
	const parenthesize = (text: string, layers = 1) => text.replace(/\b(If|ElseIf)([ \t]+)(True|False)\b/gi, '$1$2' + '(\t'.repeat(layers) + '$3' + ' )'.repeat(layers));
	const negateInside = (text: string, mixed = false) => text.replace(/\b(If|ElseIf)([ \t]+)(True|False)\b/gi, mixed ? '$1$2Not(nOt\t( Not Not($3)))' : '$1$2(nOt\t$3)');
	const conjoin = (text: string, operands = 2, operator = 'aNdAlSo') => text.replace(/\b(If|ElseIf)([ \t]+)(True|False)\b/gi, '$1$2$3' + ('\t' + operator + '\tFalse').repeat(operands - 1));
	const mix = (text: string, reverse = false) =>
		text.replace(/\b(If|ElseIf)([ \t]+)(True|False)\b/gi, reverse ? '$1$2$3\toReLsE\tFalse AndAlso True OrElse False' : '$1$2$3\taNdAlSo\tFalse OrElse True AndAlso False');
	const negateOperands = (text: string) => text.replace(/\b(If|ElseIf|AndAlso|OrElse)([ \t]+)(True|False)\b/gi, '$1$2nOt\tNot\t$3');
	const groupOperands = (text: string) => text.replace(/\b(If|ElseIf|AndAlso|OrElse|Not)([ \t]+)(True|False)\b/gi, '$1$2( nOt(($3)) )');
	const groupExpression = (text: string, conjunction = 'AndAlso') =>
		text.replace(/\b(If|ElseIf)([ \t]+)(True|False)\b/gi, '$1$2Not( ($3 OrElse False) ' + conjunction + ' Not(True AndAlso (False OrElse True)) )');
	const literalComparison = (text: string, expression: string) => text.replace(/\b(If|ElseIf)([ \t]+)(True|False)\b/gi, '$1$2' + expression);
	const eols = ['\r\n', '\n', '\r', '\u2028', '\u2029'];
	const joinLines = (lines: string[]) => lines.map((line, index) => line + (index < lines.length - 1 ? eols[index % eols.length]! : '')).join('');
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			const source = joinLines([
				`\uFEFF  Friend ${parent} [Sample]`,
				'Private Sub S()',
				"' before",
				' iF\tTrUe\tThEn REM header  ',
				"' café 😀",
				' \t',
				'If False Then',
				' If True Then',
				'Return',
				'Else',
				'Exit Sub',
				'End If',
				'ElseIf True Then',
				'Return',
				'Else',
				"' inner else",
				'End If',
				" Return ' early",
				'Exit Sub',
				' eLsEiF\tFaLsE\tThEn REM branch  ',
				"' elseif café 😀",
				' \t',
				'Return',
				'Exit Sub',
				" ElseIf True Then'next branch",
				'Return',
				'ElseIf False Then',
				' eLsE\tREM branch  ',
				"' else café 😀",
				'If False Then',
				'ElseIf True Then',
				'Else',
				'Return',
				'End If',
				' Return',
				'Exit Sub',
				" End\tIf'tail",
				"' after",
				'If False Then',
				" Else'empty branches",
				'End If',
				'If True Then',
				" ElseIf True Then'empty alternative",
				'ElseIf False Then',
				'End If',
				'If True Then',
				'End If',
				'End Sub',
				'Function F() As Object',
				'If False Then',
				'Return -1.25e-2F REM raw',
				'Exit Function',
				'ElseIf True Then',
				'Return "elseif"',
				'If True Then',
				'Return Nothing',
				'Else',
				'Exit Function',
				'End If',
				'Exit Function',
				' ElseIf False Then',
				'Return -2',
				' Else',
				'Return Nothing',
				'Exit Function',
				' End If',
				'Return "café ""😀"""',
				'End Function',
				` End ${parent}`,
				"  ' outside"
			]);
			const expected = joinLines([
				`\uFEFFFriend ${parent} [Sample]`,
				`${indent}Private Sub S()`,
				`${indent.repeat(2)}' before`,
				`${indent.repeat(2)}iF\tTrUe\tThEn REM header  `,
				`${indent.repeat(3)}' café 😀`,
				' \t',
				`${indent.repeat(3)}If False Then`,
				`${indent.repeat(4)}If True Then`,
				`${indent.repeat(5)}Return`,
				`${indent.repeat(4)}Else`,
				`${indent.repeat(5)}Exit Sub`,
				`${indent.repeat(4)}End If`,
				`${indent.repeat(3)}ElseIf True Then`,
				`${indent.repeat(4)}Return`,
				`${indent.repeat(3)}Else`,
				`${indent.repeat(4)}' inner else`,
				`${indent.repeat(3)}End If`,
				`${indent.repeat(3)}Return ' early`,
				`${indent.repeat(3)}Exit Sub`,
				`${indent.repeat(2)}eLsEiF\tFaLsE\tThEn REM branch  `,
				`${indent.repeat(3)}' elseif café 😀`,
				' \t',
				`${indent.repeat(3)}Return`,
				`${indent.repeat(3)}Exit Sub`,
				`${indent.repeat(2)}ElseIf True Then'next branch`,
				`${indent.repeat(3)}Return`,
				`${indent.repeat(2)}ElseIf False Then`,
				`${indent.repeat(2)}eLsE\tREM branch  `,
				`${indent.repeat(3)}' else café 😀`,
				`${indent.repeat(3)}If False Then`,
				`${indent.repeat(3)}ElseIf True Then`,
				`${indent.repeat(3)}Else`,
				`${indent.repeat(4)}Return`,
				`${indent.repeat(3)}End If`,
				`${indent.repeat(3)}Return`,
				`${indent.repeat(3)}Exit Sub`,
				`${indent.repeat(2)}End\tIf'tail`,
				`${indent.repeat(2)}' after`,
				`${indent.repeat(2)}If False Then`,
				`${indent.repeat(2)}Else'empty branches`,
				`${indent.repeat(2)}End If`,
				`${indent.repeat(2)}If True Then`,
				`${indent.repeat(2)}ElseIf True Then'empty alternative`,
				`${indent.repeat(2)}ElseIf False Then`,
				`${indent.repeat(2)}End If`,
				`${indent.repeat(2)}If True Then`,
				`${indent.repeat(2)}End If`,
				`${indent}End Sub`,
				`${indent}Function F() As Object`,
				`${indent.repeat(2)}If False Then`,
				`${indent.repeat(3)}Return -1.25e-2F REM raw`,
				`${indent.repeat(3)}Exit Function`,
				`${indent.repeat(2)}ElseIf True Then`,
				`${indent.repeat(3)}Return "elseif"`,
				`${indent.repeat(3)}If True Then`,
				`${indent.repeat(4)}Return Nothing`,
				`${indent.repeat(3)}Else`,
				`${indent.repeat(4)}Exit Function`,
				`${indent.repeat(3)}End If`,
				`${indent.repeat(3)}Exit Function`,
				`${indent.repeat(2)}ElseIf False Then`,
				`${indent.repeat(3)}Return -2`,
				`${indent.repeat(2)}Else`,
				`${indent.repeat(3)}Return Nothing`,
				`${indent.repeat(3)}Exit Function`,
				`${indent.repeat(2)}End If`,
				`${indent.repeat(2)}Return "café ""😀"""`,
				`${indent}End Function`,
				`End ${parent}`,
				"  ' outside"
			]);
			assert.equal(formatDocument(source, options), expected);
			assert.equal(formatDocument(expected, options), expected);
			assert.equal(formatDocument(omitThen(source), options), omitThen(expected));
			assert.equal(formatDocument(omitThen(expected), options), omitThen(expected));
			assert.equal(formatDocument(parenthesize(source), options), parenthesize(expected));
			assert.equal(formatDocument(parenthesize(expected), options), parenthesize(expected));
			assert.equal(formatDocument(omitThen(parenthesize(source)), options), omitThen(parenthesize(expected)));
			assert.equal(formatDocument(omitThen(parenthesize(expected)), options), omitThen(parenthesize(expected)));
			const groupedSource = parenthesize(source, 3);
			const groupedExpected = parenthesize(expected, 3);
			assert.equal(formatDocument(groupedSource, options), groupedExpected);
			assert.equal(formatDocument(groupedExpected, options), groupedExpected);
			assert.equal(formatDocument(omitThen(groupedSource), options), omitThen(groupedExpected));
			assert.equal(formatDocument(omitThen(groupedExpected), options), omitThen(groupedExpected));
			assert.equal(formatDocument(negate(source), options), negate(expected));
			assert.equal(formatDocument(negate(expected), options), negate(expected));
			assert.equal(formatDocument(negate(omitThen(groupedSource)), options), negate(omitThen(groupedExpected)));
			assert.equal(formatDocument(negate(omitThen(groupedExpected)), options), negate(omitThen(groupedExpected)));
			assert.equal(formatDocument(negate(source, 3), options), negate(expected, 3));
			assert.equal(formatDocument(negate(expected, 3), options), negate(expected, 3));
			assert.equal(formatDocument(negate(omitThen(groupedSource), 2), options), negate(omitThen(groupedExpected), 2));
			assert.equal(formatDocument(negate(omitThen(groupedExpected), 2), options), negate(omitThen(groupedExpected), 2));
			assert.equal(formatDocument(negateInside(source), options), negateInside(expected));
			assert.equal(formatDocument(negateInside(expected), options), negateInside(expected));
			assert.equal(formatDocument(negateInside(omitThen(source), true), options), negateInside(omitThen(expected), true));
			assert.equal(formatDocument(negateInside(omitThen(expected), true), options), negateInside(omitThen(expected), true));
			assert.equal(formatDocument(conjoin(source), options), conjoin(expected));
			assert.equal(formatDocument(conjoin(expected), options), conjoin(expected));
			assert.equal(formatDocument(omitThen(conjoin(source)), options), omitThen(conjoin(expected)));
			assert.equal(formatDocument(omitThen(conjoin(expected)), options), omitThen(conjoin(expected)));
			assert.equal(formatDocument(conjoin(source, 4), options), conjoin(expected, 4));
			assert.equal(formatDocument(conjoin(expected, 4), options), conjoin(expected, 4));
			assert.equal(formatDocument(omitThen(conjoin(source, 4)), options), omitThen(conjoin(expected, 4)));
			assert.equal(formatDocument(omitThen(conjoin(expected, 4)), options), omitThen(conjoin(expected, 4)));
			assert.equal(formatDocument(conjoin(source, 2, 'oReLsE'), options), conjoin(expected, 2, 'oReLsE'));
			assert.equal(formatDocument(conjoin(expected, 2, 'oReLsE'), options), conjoin(expected, 2, 'oReLsE'));
			assert.equal(formatDocument(omitThen(conjoin(source, 4, 'oReLsE')), options), omitThen(conjoin(expected, 4, 'oReLsE')));
			assert.equal(formatDocument(omitThen(conjoin(expected, 4, 'oReLsE')), options), omitThen(conjoin(expected, 4, 'oReLsE')));
			assert.equal(formatDocument(mix(source), options), mix(expected));
			assert.equal(formatDocument(mix(expected), options), mix(expected));
			assert.equal(formatDocument(omitThen(mix(source, true)), options), omitThen(mix(expected, true)));
			assert.equal(formatDocument(omitThen(mix(expected, true)), options), omitThen(mix(expected, true)));
			assert.equal(formatDocument(negateOperands(mix(source)), options), negateOperands(mix(expected)));
			assert.equal(formatDocument(negateOperands(mix(expected)), options), negateOperands(mix(expected)));
			assert.equal(formatDocument(omitThen(negateOperands(conjoin(source, 4, 'oReLsE'))), options), omitThen(negateOperands(conjoin(expected, 4, 'oReLsE'))));
			assert.equal(formatDocument(omitThen(negateOperands(conjoin(expected, 4, 'oReLsE'))), options), omitThen(negateOperands(conjoin(expected, 4, 'oReLsE'))));
			assert.equal(formatDocument(groupOperands(mix(source)), options), groupOperands(mix(expected)));
			assert.equal(formatDocument(groupOperands(mix(expected)), options), groupOperands(mix(expected)));
			const groupedChainSource = omitThen(groupOperands(negateOperands(conjoin(source, 4))));
			const groupedChainExpected = omitThen(groupOperands(negateOperands(conjoin(expected, 4))));
			assert.equal(formatDocument(groupedChainSource, options), groupedChainExpected);
			assert.equal(formatDocument(groupedChainExpected, options), groupedChainExpected);
			assert.equal(formatDocument(groupExpression(source), options), groupExpression(expected));
			assert.equal(formatDocument(groupExpression(expected), options), groupExpression(expected));
			assert.equal(formatDocument(omitThen(groupExpression(source)), options), omitThen(groupExpression(expected)));
			assert.equal(formatDocument(omitThen(groupExpression(expected)), options), omitThen(groupExpression(expected)));
			assert.equal(formatDocument(conjoin(source, 4, 'aNd'), options), conjoin(expected, 4, 'aNd'));
			assert.equal(formatDocument(conjoin(expected, 4, 'aNd'), options), conjoin(expected, 4, 'aNd'));
			assert.equal(formatDocument(omitThen(groupExpression(source, 'aNd')), options), omitThen(groupExpression(expected, 'aNd')));
			assert.equal(formatDocument(omitThen(groupExpression(expected, 'aNd')), options), omitThen(groupExpression(expected, 'aNd')));
			assert.equal(formatDocument(conjoin(source, 4, 'oR'), options), conjoin(expected, 4, 'oR'));
			assert.equal(formatDocument(conjoin(expected, 4, 'oR'), options), conjoin(expected, 4, 'oR'));
			assert.equal(formatDocument(omitThen(groupExpression(source, 'oR')), options), omitThen(groupExpression(expected, 'oR')));
			assert.equal(formatDocument(omitThen(groupExpression(expected, 'oR')), options), omitThen(groupExpression(expected, 'oR')));
			assert.equal(formatDocument(conjoin(source, 4, 'xOr'), options), conjoin(expected, 4, 'xOr'));
			assert.equal(formatDocument(conjoin(expected, 4, 'xOr'), options), conjoin(expected, 4, 'xOr'));
			assert.equal(formatDocument(omitThen(groupExpression(source, 'xOr')), options), omitThen(groupExpression(expected, 'xOr')));
			assert.equal(formatDocument(omitThen(groupExpression(expected, 'xOr')), options), omitThen(groupExpression(expected, 'xOr')));
			for (const expression of [
				'1 = 2',
				'-1<>+\t2',
				'.25 < 1.25e-2',
				'&H_FFus <= &B_1_0',
				'+ 2_000I > -1',
				'&O_7 >= +.5F',
				'Not(1 = -2) AndAlso True OrElse Not Not(-.5F<>+ .25)',
				'(1 < 2 And 3 <= +4) Or (False Xor Not(5 > -6))',
				'(1 < 2) = True AndAlso (False = (Not Not(7 >= +8)))',
				'(1) < (+2)',
				'Not(-(1.25e-2F) >= ((+ .5))) OrElse True',
				'((-(1))) <= -(-2) AndAlso (False Xor ((&H_FFus))<>+((&B_1_0)))',
				'("café ""😀""") = ("then")',
				'Not(("a"c) < ("b"C)) OrElse (#1/2/2026# >= #1/1/2026# And "x" <> "y")',
				'Not Not((""""c) > ("x"c)) AndAlso (#12:30 PM# <= (#1:00 PM#)) Xor (1 < 2)',
				'flag',
				'[True]',
				'Not Not(café) AndAlso [Class] OrElse (日本語 Xor [Await])',
				'NotTrue And [e\u0301] Or (_ready AndAlso ‿名)',
				'flag AndAlso (1 < 2) OrElse ("a" = "b")',
				'[Then] OrElse ((([\u{10400}２])))',
				'flag = True',
				'True = [flag]',
				'café <> [Class]',
				'((日本語)) < (-(1))',
				'(+ .5F) <= (_ready)',
				'Not([text] > ("café ""😀""")) AndAlso ("x"c >= letter)',
				'(#1/1/2026#) < [date] OrElse flag = (False)',
				'Not Not(flag = other) Xor ((1 < 2) AndAlso [True] <> True)',
				'(flag = other) = True',
				'root.child.ready',
				'Not Not(café . [Class]\t.日本語) AndAlso ([True].[Await])',
				'((root.[count])) >= (-1) OrElse (other.ready) = False',
				'root.value <> [other].value And ("café ""😀""" <= root.[text])',
				'Not(root.letter > ("x"c)) Xor (#1/1/2026# < root.stamp)',
				'([\u{10400}２] . [e\u0301]) = True AndAlso NotTrue.child',
				'(root.ready = other.ready) = True',
				'root.True AndAlso root .\tNot.Then',
				'Not(root.And) OrElse (root.Await = root.ElseIf)',
				'Global.[Namespace].Class.ready <> [Global].value',
				'root.Rem = False Xor root.Nothing',
				'root . Then AndAlso root . Rem',
				'flag Is Nothing',
				'Nothing IsNot [flag]',
				'Not Not((café) iS (other)) AndAlso (root.IsNot IsNot(Nothing))',
				'Nothing Is Nothing Or Nothing IsNot Nothing',
				'[Nothing]IsNot([IsNot])',
				'(flag Is other) = True Xor (True = (root.value IsNot Nothing))',
				'TypeOf value Is Object',
				'tYpEoF(root.value) iSnOt Global.[Namespace].Widget',
				'Not Not(TypeOf ((café)) Is [Class]) AndAlso TypeOf other IsNot String',
				'(TypeOf root.TypeOf Is library.Then) = True Xor (value Is Nothing)',
				'TypeOf [\u{10400}２] Is [e\u0301] OrElse TypeOf boxed Is Integer',
				'value Like "[!A-Z]?#*"',
				'"café ""😀""" lIkE (root.pattern) AndAlso root.Like Like [Like]',
				'Not Not(("café")Like("caf*")) OrElse (root.value) Like (other.pattern)',
				'(root.value Like "*") = True Xor (True = ("" Like "[]"))',
				'"a" Like "["',
				'Ready()',
				'Not Not([True] (\t)) AndAlso (café.child.ready())',
				'service.count() >= (-1) OrElse (+2) = other.count()',
				'((getValue())) IsNot Nothing AndAlso Nothing Is other.getValue()',
				'TypeOf Global.Factory.Create() Is [Class]',
				'getText() Like getPattern() OrElse "café*" = service.Then()',
				'(getReady() = other.ready()) = True',
				'Ready(1)',
				'Not([True] (True, False, Nothing, (-2), +.25, "café, ""😀""", "x"c, #1/1/2026#))',
				'service.count(root.value, [Class], Global.Flags.Then) >= -1',
				'getValue((child(1, other())), (Nothing)) IsNot other.getValue(2)',
				'TypeOf Global.Factory.Create([Await], nested((1))) Is [Class]',
				'getText("café", 2) Like getPattern("*") OrElse service.Then((True))',
				'(getReady(1, 2) = other.ready(3)) = True',
				'Ready(,1) AndAlso Ready(1,) OrElse Ready(1,,2)',
				'Ready(,) AndAlso Ready(,,)',
				'Ready(x:=1)',
				'Not(service.Check(1, , [Class] := nested(, 2), Then:=Nothing))',
				'getValue(value:=child(2,)) IsNot Nothing',
				'TypeOf Global.Factory.Create([Await]:=(root.value), fallback:=Nothing) Is [Class]',
				'getText(text:="café, ""😀""", count:=-2) Like getPattern(pattern:="*")',
				'(getReady(True:=False, café:=#1/1/2026#, [x]:="x"c) = other.ready()) = True',
				...(parent !== 'Module' ? ['Not(mE . [Class].Then) AndAlso Me.ready = True'] : []),
				...(parent === 'Class' ? ['MyBase.ready OrElse (MyClass.Not >= Global.Flags.True)'] : [])
			]) {
				assert.equal(formatDocument(literalComparison(source, expression), options), literalComparison(expected, expression));
				assert.equal(formatDocument(literalComparison(expected, expression), options), literalComparison(expected, expression));
				assert.equal(formatDocument(literalComparison(omitThen(source), expression), options), literalComparison(omitThen(expected), expression));
				assert.equal(formatDocument(literalComparison(omitThen(expected), expression), options), literalComparison(omitThen(expected), expression));
			}
			for (const comparison of ['=', '<>', '<', '<=', '>', '>=']) {
				assert.equal(formatDocument(conjoin(source, 2, comparison), options), conjoin(expected, 2, comparison));
				assert.equal(formatDocument(conjoin(expected, 2, comparison), options), conjoin(expected, 2, comparison));
				assert.equal(formatDocument(omitThen(groupExpression(source, comparison)), options), omitThen(groupExpression(expected, comparison)));
				assert.equal(formatDocument(omitThen(groupExpression(expected, comparison)), options), omitThen(groupExpression(expected, comparison)));
			}
		}
	}
});

test('While blocks share condition parsing and preserve mixed If/loop nesting', () => {
	const eols = ['\r\n', '\n', '\r', '\u2028', '\u2029'];
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const procedure of ['Sub S()', 'Function F() As Integer']) {
				const isSub = procedure.startsWith('Sub');
				const body: [number, string][] = [
					[0, 'Friend ' + parent + ' [Sample]'],
					[1, 'Private ' + procedure],
					[2, "' before café 😀  "],
					[2, 'wHiLe\tNot(Global.Flags.Ready(, fallback:=nested(1,))) OrElse count >= -1 REM loop  '],
					[3, 'If ready Then'],
					[4, 'While ([True])'],
					[5, 'cOnTiNuE\tWhIlE REM inner'],
					[5, 'Exit While'],
					[4, 'End\tWhile'],
					[3, 'ElseIf other Then'],
					[4, 'Exit While'],
					[3, 'Else'],
					[4, 'While False'],
					[4, 'End While'],
					[4, isSub ? 'Return' : 'Return -1'],
					[3, 'End If'],
					[3, "' outer loop café 😀"],
					[3, ' \t'],
					[3, 'Continue While'],
					[2, "eNd WhIlE\t' tail"],
					[2, 'While root.Then()'],
					[2, 'End While'],
					[2, 'If True Then'],
					[3, 'While getText(text:="café") Like "caf*"'],
					[4, isSub ? 'Exit Sub' : 'Exit Function'],
					[3, 'End While'],
					[2, 'Else'],
					[3, "' after loop"],
					[2, 'End If'],
					[2, isSub ? 'Return' : 'Return 0'],
					[1, 'End ' + (isSub ? 'Sub' : 'Function')],
					[0, 'End ' + parent]
				];
				const join = (lines: string[]) => '\uFEFF' + lines.map((line, i) => line + (i < lines.length - 1 ? eols[i % eols.length]! : '')).join('');
				const source = join(body.map(([, line]) => (line === ' \t' ? line : ' \t ' + line)));
				const expected = join(body.map(([depth, line]) => (line === ' \t' ? line : indent.repeat(depth) + line)));
				assert.equal(formatDocument(source, options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	}
});

test('malformed or unsupported While blocks roll back all tentative indentation', () => {
	const unsupported = [
		'End While',
		'While',
		'While True',
		'While True\nEnd If',
		'While True\nIf True Then\nEnd While\nEnd If',
		'If True Then\nWhile True\nEnd If\nEnd While',
		'While True\nElse\nEnd While',
		'While True\nElseIf False Then\nEnd While',
		'If True Then\nWhile True\nElse\nEnd While\nEnd If',
		'While True Then\nEnd While',
		'While True Return\nEnd While',
		'While True : Return\nEnd While',
		'While Nothing\nEnd While',
		'While flag + 1\nEnd While',
		'While ready(x:=)\nEnd While',
		'While True\nEnd While extra',
		'While True\nWend',
		'While True\nEnd Sub',
		'While True\nEnd Function',
		'While True\nEnd Module',
		'Exit While',
		'Continue While',
		'If True Then\nContinue While\nEnd If',
		'While True\nEnd While\nExit While',
		'While True\nContinue While extra\nEnd While',
		'While True\nExit For\nEnd While',
		'While True\nContinue Sub\nEnd While',
		'While True\nDim x = 1\nEnd While',
		'While True\nvalue = 1\nEnd While',
		'While True\nCall Run()\nEnd While',
		'While True\nDo\nDim x = 1\nLoop\nEnd While',
		'While True\n#If DEBUG Then\n#End If\nEnd While',
		'While True\nReturn <x/>\nEnd While',
		'While True\nReturn $"text"\nEnd While',
		'While True\nEnd\u2003While',
		'While\u2003True\nEnd While',
		'While True AndAlso\nFalse\nEnd While',
		'While True _\nAndAlso False\nEnd While'
	];
	for (const procedure of ['Sub S()', 'Function F() As Integer']) {
		const end = procedure.startsWith('Sub') ? 'Sub' : 'Function';
		for (const contents of unsupported) {
			const source = '  Module M\n' + procedure + '\nIf True Then\nEnd If\nWhile True\nEnd While\n' + contents + '\nEnd ' + end + '\nEnd Module';
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source, contents);
		}
	}
	for (const parent of ['Module', 'Class', 'Structure']) {
		const source = '  ' + parent + ' M\nWhile True\nEnd While\nEnd ' + parent;
		assert.equal(formatDocument(source), source);
	}
});

test('Do loops preserve all condition placements, nesting and surrounding indentation', () => {
	const eols = ['\r\n', '\n', '\r', '\u2028', '\u2029'];
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const procedure of ['Sub S()', 'Function F() As Integer']) {
				const isSub = procedure.startsWith('Sub');
				const body: [number, string][] = [
					[0, 'Friend ' + parent + ' [Sample]'],
					[1, 'Private ' + procedure],
					[2, 'dO\tWhIlE Not(Global.Flags.Ready(, fallback:=True)) REM café 😀  '],
					[3, 'Do Until False'],
					[4, 'If ready Then'],
					[5, 'cOnTiNuE\tDo REM inner'],
					[4, 'ElseIf other Then'],
					[5, 'Exit Do'],
					[4, 'Else'],
					[5, isSub ? 'Return' : 'Return -1'],
					[4, 'End If'],
					[3, "lOoP\t' inner tail"],
					[3, 'While True'],
					[4, 'Exit Do'],
					[4, 'Continue While'],
					[4, 'Exit While'],
					[3, 'End While'],
					[3, "' outer loop café 😀  "],
					[3, ' \t'],
					[3, 'Continue Do'],
					[2, 'Loop'],
					[2, 'Do'],
					[3, isSub ? 'Exit Sub' : 'Exit Function'],
					[2, 'Loop While root.Then()'],
					[2, 'Do REM post-test'],
					[2, 'lOoP\tUnTiL getText(text:="café") Like "caf*"'],
					[2, 'If True Then'],
					[3, 'Do'],
					[4, 'Exit Do'],
					[3, 'Loop'],
					[2, 'Else'],
					[3, "' after loop"],
					[2, 'End If'],
					[2, isSub ? 'Return' : 'Return 0'],
					[1, 'End ' + (isSub ? 'Sub' : 'Function')],
					[0, 'End ' + parent]
				];
				const join = (lines: string[]) => '\uFEFF' + lines.map((line, i) => line + (i < lines.length - 1 ? eols[i % eols.length]! : '')).join('');
				const source = join(body.map(([, line]) => (line === ' \t' ? line : ' \t ' + line)));
				const expected = join(body.map(([depth, line]) => (line === ' \t' ? line : indent.repeat(depth) + line)));
				assert.equal(formatDocument(source, options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	}
});

test('malformed or unsupported Do loops roll back all tentative formatting', () => {
	const unsupported = [
		'Do',
		'Loop',
		'Loop While True',
		'Loop Until True',
		'Do While\nLoop',
		'Do Until\nLoop',
		'Do True\nLoop',
		'Do If True\nLoop',
		'Do While True\nLoop Until False',
		'Do Until False\nLoop While True',
		'Do While True\nLoop While True',
		'Do Until False\nLoop Until False',
		'Do\nLoop While',
		'Do\nLoop Until',
		'Do\nLoop True',
		'Do\nLoop If True',
		'Do While True Then\nLoop',
		'Do\nLoop Until False Then',
		'Do While Nothing\nLoop',
		'Do\nLoop Until Nothing',
		'Do While flag + 1\nLoop',
		'Do\nLoop Until ready(x:=)',
		'Do : Return\nLoop',
		'Do\nLoop : Return',
		'Do While True Until False\nLoop',
		'Do\nLoop While True Until False',
		'Do\nIf True Then\nLoop\nEnd If',
		'If True Then\nDo\nEnd If\nLoop',
		'Do\nWhile True\nLoop\nEnd While',
		'While True\nDo\nEnd While\nLoop',
		'Do\nElse\nLoop',
		'Do\nElseIf True Then\nLoop',
		'Do\nEnd Sub',
		'Do\nEnd Function',
		'Do\nEnd Module',
		'Do\nEnd Do',
		'Exit Do',
		'Continue Do',
		'Do\nLoop\nExit Do',
		'While True\nContinue Do\nEnd While',
		'Do\nContinue While\nLoop',
		'Do\nContinue Do extra\nLoop',
		'Do\nExit Do extra\nLoop',
		'Do\nDim x = 1\nLoop',
		'Do\nvalue = 1\nLoop',
		'Do\nCall Run()\nLoop',
		'Do\nReturn <x/>\nLoop',
		'Do\nReturn $"text"\nLoop',
		'Do While True _\nAndAlso False\nLoop',
		'Do\nLoop Until True\u2003And False',
		'Do\u2003While True\nLoop',
		'Do\nLoop\u2003Until False',
		'Do\nFor Each i In items\nNext\nLoop'
	];
	for (const procedure of ['Sub S()', 'Function F() As Integer']) {
		const end = procedure.startsWith('Sub') ? 'Sub' : 'Function';
		for (const contents of unsupported) {
			const source = '  Module M\n' + procedure + '\nIf True Then\nEnd If\nDo While True\nLoop\n' + contents + '\nEnd ' + end + '\nEnd Module';
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source, contents);
		}
	}
	for (const parent of ['Module', 'Class', 'Structure']) {
		const source = '  ' + parent + ' M\nDo\nLoop\nEnd ' + parent;
		assert.equal(formatDocument(source), source);
	}
});

test('For loops preserve bounded counters, ranges, Step and mixed loop nesting', () => {
	const eols = ['\r\n', '\n', '\r', '\u2028', '\u2029'];
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const procedure of ['Sub S()', 'Function F() As Integer']) {
				const isSub = procedure.startsWith('Sub');
				const body: [number, string][] = [
					[0, 'Friend ' + parent + ' [Sample]'],
					[1, 'Private ' + procedure],
					[2, 'fOr\t[café] As Integer = -(-2) To Global.Bounds.End(, fallback:=5) sTeP (+1) REM café 😀  '],
					[3, 'While True'],
					[4, 'Do'],
					[5, 'If ready Then'],
					[6, 'eXiT\tFoR REM outer'],
					[6, 'Continue Do'],
					[5, 'ElseIf other Then'],
					[6, 'Continue For'],
					[6, 'Exit While'],
					[5, 'Else'],
					[6, isSub ? 'Return' : 'Return -1'],
					[5, 'End If'],
					[4, 'Loop Until finished'],
					[3, 'End While'],
					[3, 'For inner As Double = 2 To 0 Step -.25'],
					[4, 'Continue For'],
					[3, 'Next INNER'],
					[3, "' outer counter café 😀  "],
					[3, ' \t'],
					[3, isSub ? 'Exit Sub' : 'Exit Function'],
					[2, "nExT\tCAFÉ\t' tail"],
					[2, 'If True Then'],
					[3, 'For [True] = (start) To finish Step stride'],
					[3, 'Next [True]'],
					[2, 'Else'],
					[3, "' after loop"],
					[2, 'End If'],
					[2, 'For index = &H0 To &B10'],
					[2, 'Next'],
					[2, isSub ? 'Return' : 'Return 0'],
					[1, 'End ' + (isSub ? 'Sub' : 'Function')],
					[0, 'End ' + parent]
				];
				const join = (lines: string[]) => '\uFEFF' + lines.map((line, i) => line + (i < lines.length - 1 ? eols[i % eols.length]! : '')).join('');
				const source = join(body.map(([, line]) => (line === ' \t' ? line : ' \t ' + line)));
				const expected = join(body.map(([depth, line]) => (line === ' \t' ? line : indent.repeat(depth) + line)));
				assert.equal(formatDocument(source, options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	}
});

test('malformed or unsupported For loops roll back the complete document', () => {
	const unsupported = [
		'For',
		'Next',
		'Next i',
		'For i = 1 To 2',
		'For Each i In items\nNext',
		'For True = 1 To 2\nNext',
		'For ‿ = 1 To 2\nNext',
		'For root.i = 1 To 2\nNext',
		'For i() = 1 To 2\nNext',
		'For i% = 1 To 2\nNext',
		'For i As = 1 To 2\nNext',
		'For i As String = 1 To 2\nNext',
		'For i As Widget = 1 To 2\nNext',
		'For i As Integer() = 1 To 2\nNext',
		'For i = To 2\nNext',
		'For i = 1 To\nNext',
		'For i = 1 2\nNext',
		'For i = 1 To 2 Step\nNext',
		'For i = 1 To 2 Step 1 Step 2\nNext',
		'For i = True To 2\nNext',
		'For i = 1 To Nothing\nNext',
		'For i = "1" To 2\nNext',
		'For i = 1 To #1/1/2026#\nNext',
		'For i = 1+2 To 3\nNext',
		'For i = 1 To endValue - 1\nNext',
		'For i = 1 To 2 Step -stride\nNext',
		'For i = 1 To 2 Step ready(x:=)\nNext',
		'For i = 1 To 2 Then\nNext',
		'For i = 1 To 2 : Return\nNext',
		'For i = 1To 2\nNext',
		'For i = 1 To 2Step 1\nNext',
		'For i = 1 To 2\nNext other',
		'For i = 1 To 2\nNext i,j',
		'For [True] = 1 To 2\nNext True',
		'For i = 1 To 2\nNext (i)',
		'For i = 1 To 2\nNext i extra',
		'For i = 1 To 2\nEnd For',
		'For i = 1 To 2\nIf True Then\nNext\nEnd If',
		'If True Then\nFor i = 1 To 2\nEnd If\nNext',
		'For i = 1 To 2\nDo\nNext\nLoop',
		'While True\nFor i = 1 To 2\nEnd While\nNext',
		'For outer = 1 To 2\nFor inner = 1 To 2\nNext outer\nNext inner',
		'For i = 1 To 2\nElse\nNext',
		'For i = 1 To 2\nElseIf True Then\nNext',
		'For i = 1 To 2\nEnd Sub',
		'For i = 1 To 2\nEnd Function',
		'Exit For',
		'Continue For',
		'For i = 1 To 2\nNext\nExit For',
		'For i = 1 To 2\nContinue For extra\nNext',
		'For i = 1 To 2\nContinue While\nNext',
		'For i = 1 To 2\nContinue Do\nNext',
		'For i = 1 To 2\nDim x = 1\nNext',
		'For i = 1 To 2\ni = 1\nNext',
		'For i = 1 To 2\nCall Run()\nNext',
		'For i = 1 To 2\nReturn <x/>\nNext',
		'For i = 1 To 2 _\nStep 1\nNext',
		'For\u2003i = 1 To 2\nNext',
		'For i = 1 To 2\nNext\u2003i'
	];
	for (const procedure of ['Sub S()', 'Function F() As Integer']) {
		const end = procedure.startsWith('Sub') ? 'Sub' : 'Function';
		for (const contents of unsupported) {
			const source = '  Module M\n' + procedure + '\nFor valid = 1 To 2\nNext\n' + contents + '\nEnd ' + end + '\nEnd Module';
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source, contents);
		}
	}
	for (const parent of ['Module', 'Class', 'Structure']) {
		const source = '  ' + parent + ' M\nFor i = 1 To 2\nNext\nEnd ' + parent;
		assert.equal(formatDocument(source), source);
	}
});

test('Unsupported or incomplete If blocks roll back the entire document', () => {
	for (const contents of [
		'End If',
		'If True',
		'If flag(1 + 2) Then\nEnd If',
		'If End Then\nEnd If',
		'If NameOf Then\nEnd If',
		'If Out Then\nEnd If',
		'If Await Then\nEnd If',
		'If From Then\nEnd If',
		'If ‿ Then\nEnd If',
		'If flag$ Then\nEnd If',
		'If [ Then\nEnd If',
		'If flag.member(1 + 2) Then\nEnd If',
		'If [flag](1 + 2) Then\nEnd If',
		'If flag(1 + 2) = True Then\nEnd If',
		'If True = [flag](1 + 2) Then\nEnd If',
		'If (flag And True) = False Then\nEnd If',
		'If True = (flag OrElse False) Then\nEnd If',
		'If [flag] AndAlso Then\nEnd If',
		'If flag [other] Then\nEnd If',
		'If flag = other = True Then\nEnd If',
		'If True = flag = other Then\nEnd If',
		'If (flag = other) = third Then\nEnd If',
		'If flag = (other And True) Then\nEnd If',
		'If flag < = other Then\nEnd If',
		'If flag = Then\nEnd If',
		'If flag = Await Then\nEnd If',
		'If flag = Nothing Then\nEnd If',
		'If Nothing = Nothing Then\nEnd If',
		'If flag Is Then\nEnd If',
		'If IsNot Nothing Then\nEnd If',
		'If flag Is Not other Then\nEnd If',
		'If flag IsNot Nothing Is other Then\nEnd If',
		'If True = flag Is other Then\nEnd If',
		'If flag Is 1 Then\nEnd If',
		'If True IsNot flag Then\nEnd If',
		'If "a" Is flag Then\nEnd If',
		'If (flag And True) IsNot Nothing Then\nEnd If',
		'If flag IsNot other(1 + 2) Then\nEnd If',
		'If flag IsNot +other Then\nEnd If',
		'If flag IsNot\u2003Nothing Then\nEnd If',
		'If flag IsNot Nothing Then Return\nEnd If',
		'If TypeOf Is Object Then\nEnd If',
		'If TypeOf value Object Then\nEnd If',
		'If TypeOf value Is Then\nEnd If',
		'If TypeOf value = Object Then\nEnd If',
		'If TypeOf value Is Not Object Then\nEnd If',
		'If TypeOf Nothing Is Object Then\nEnd If',
		'If TypeOf True Is Object Then\nEnd If',
		'If TypeOf value Is Nothing Then\nEnd If',
		'If TypeOf value Is Me.ready Then\nEnd If',
		'If TypeOf value Is (Widget) Then\nEnd If',
		'If TypeOf value Is List(Of Object) Then\nEnd If',
		'If TypeOf value Is Widget() Then\nEnd If',
		'If TypeOf value Is Widget Is Object Then\nEnd If',
		'If True = TypeOf value Is Widget Then\nEnd If',
		'If TypeOf (value And True) Is Widget Then\nEnd If',
		'If TypeOf value(1 + 2) Is Widget Then\nEnd If',
		'If TypeOf value Is Global.\nEnd If',
		'If TypeOf value Is ‿ Then\nEnd If',
		'If value Like Then\nEnd If',
		'If Like "*" Then\nEnd If',
		'If value Like Nothing Then\nEnd If',
		'If 1 Like pattern Then\nEnd If',
		'If value Like True Then\nEnd If',
		'If "a"c Like "*" Then\nEnd If',
		'If value Like #1/1/2026# Then\nEnd If',
		'If value Like "unfinished Then\nEnd If',
		'If value Like “*” Then\nEnd If',
		'If value Like pattern(1 + 2) Then\nEnd If',
		'If value Like "a" & "b" Then\nEnd If',
		'If value Like "*" = True Then\nEnd If',
		'If True = value Like "*" Then\nEnd If',
		'If (value And True) Like "*" Then\nEnd If',
		'If factory().ready Then\nEnd If',
		'If ready()() Then\nEnd If',
		'If (ready)() Then\nEnd If',
		'If True() Then\nEnd If',
		'If Nothing() Then\nEnd If',
		'If ready( Then\nEnd If',
		'If ready()) Then\nEnd If',
		'If ready(\u2003) Then\nEnd If',
		'If ready()$ Then\nEnd If',
		'If ready(x:=) Then\nEnd If',
		'If ready(x: =1) Then\nEnd If',
		'If ready(:=1) Then\nEnd If',
		'If ready(root.x:=1) Then\nEnd If',
		'If ready((x):=1) Then\nEnd If',
		'If ready(x:=1,2) Then\nEnd If',
		'If ready(x:=1,) Then\nEnd If',
		'If ready(x:=1,,y:=2) Then\nEnd If',
		'If ready(x:=1, y:=) Then\nEnd If',
		'If ready(x:=1, child(2)) Then\nEnd If',
		'If ready(x:=1+2) Then\nEnd If',
		'If ready(x:=Not True) Then\nEnd If',
		'If ready(‿:=1) Then\nEnd If',
		'If ready(x:=1, y: =2) Then\nEnd If',
		'If ready(, x:=child(y:=1,), z:=2) Then\nEnd If',
		'If ready(1 2) Then\nEnd If',
		'If ready(Of Integer)(1) Then\nEnd If',
		'If ready(Not True) Then\nEnd If',
		'If ready(True And False) Then\nEnd If',
		'If ready(1 = 2) Then\nEnd If',
		'If ready("a" & "b") Then\nEnd If',
		'If ready((1,2)) Then\nEnd If',
		'If ready(1).value Then\nEnd If',
		'If ready(1)(2) Then\nEnd If',
		'If ready(Then) Then\nEnd If',
		'If ready(-flag) Then\nEnd If',
		'If ready(1Then) Then\nEnd If',
		'If ready(1 Then\nEnd If',
		'If ready(1)) Then\nEnd If',
		'If ready("unfinished) Then\nEnd If',
		'If ready(root?.value) Then\nEnd If',
		'If flag = +other Then\nEnd If',
		'If flag = 1Then\nEnd If',
		'If flag = "unfinished Then\nEnd If',
		'If flag = other.member(1 + 2) Then\nEnd If',
		'If root.\nEnd If',
		'If .ready Then\nEnd If',
		'If root..ready Then\nEnd If',
		'If root.(ready) Then\nEnd If',
		'If (root).ready Then\nEnd If',
		'If root.child.\nEnd If',
		'If root.child(0).ready Then\nEnd If',
		'If root.child(Of Integer).ready Then\nEnd If',
		'If root?.ready Then\nEnd If',
		'If root!ready Then\nEnd If',
		'If root.<ready> Then\nEnd If',
		'If root.@ready Then\nEnd If',
		'If root.True(1 + 2) Then\nEnd If',
		'If root.Await(1 + 2) Then\nEnd If',
		'If Me.ready Then\nEnd If',
		'If MyBase.ready Then\nEnd If',
		'If MyClass.ready Then\nEnd If',
		'If Global Then\nEnd If',
		'If Global.\nEnd If',
		'If root.Then Then Return\nEnd If',
		'If root.AndAlso AndAlso Then\nEnd If',
		'If True.ready Then\nEnd If',
		'If root.‿ Then\nEnd If',
		'If root.ready$ Then\nEnd If',
		'If root.\u2003ready Then\nEnd If',
		'If (root.ready And True) = False Then\nEnd If',
		'If root.ready = other.ready = True Then\nEnd If',
		'If True = root.ready = other.ready Then\nEnd If',
		'If flag = other + 1 Then\nEnd If',
		'If flag = other Then Return\nEnd If',
		'If flag =\u2003other Then\nEnd If',
		'If [True](1 + 2) Then\nEnd If',
		'If True AndAlso Then\nEnd If',
		'If AndAlso False Then\nEnd If',
		'If True AndAlso flag(1 + 2) Then\nEnd If',
		'If True AndAlsoFalse Then\nEnd If',
		'If TrueAndAlso False Then\nEnd If',
		'If True AndAlso FalseThen(1 + 2)\nEnd If',
		'If True AndAlso\u2003False Then\nEnd If',
		'If True AndAlso False Then Return\nEnd If',
		'If True AndAlso False AndAlso Then\nEnd If',
		'If True AndAlso False AndAlso flag(1 + 2) Then\nEnd If',
		'If True AndAlso False AndAlso(True Then\nEnd If',
		'If True AndAlso False AndAlso Not Then\nEnd If',
		'If True AndAlso False AndAlso\u2003True Then\nEnd If',
		'If True AndAlso False OrElse Then\nEnd If',
		'If True OrElse False AndAlso flag(1 + 2) Then\nEnd If',
		'If True AndAlso False OrElse (True)) Then\nEnd If',
		'If True OrElse False AndAlso Not flag(1 + 2) Then\nEnd If',
		'If True AndAlso False OrElseTrue Then\nEnd If',
		'If True OrElse Then\nEnd If',
		'If True OrElse False OrElse flag(1 + 2) Then\nEnd If',
		'If True OrElseFalse Then\nEnd If',
		'If True OrElse\u2003False Then\nEnd If',
		'If Not True OrElse Nothing Then\nEnd If',
		'If True OrElse (Nothing) Then\nEnd If',
		'If True\nElse\nElseIf False OrElse True Then\nEnd If',
		'If Not True AndAlso +False Then\nEnd If',
		'If (True) AndAlso () Then\nEnd If',
		'If True AndAlso Not FalseThen(1 + 2)\nEnd If',
		'If True AndAlso Not\u2003False Then\nEnd If',
		'If True OrElse Not Not(False OrElse True Then\nEnd If',
		'If True AndAlso (False\n) Then\nEnd If',
		'If (True AndAlso) Then\nEnd If',
		'If (True OrElse False)(True) Then\nEnd If',
		'If (True AndAlso (False OrElse)) Then\nEnd If',
		'If Not (True OrElse flag(1 + 2)) Then\nEnd If',
		'If (True Is False) Then\nEnd If',
		'If True < Then\nEnd If',
		'If True >= Then\nEnd If',
		'If True > = False Then\nEnd If',
		'If True >\t= False Then\nEnd If',
		'If True << False Then\nEnd If',
		'If 1 + 2 < 3 Then\nEnd If',
		'If -1 Then\nEnd If',
		'If 1 < Then\nEnd If',
		'If -1 >= + Then\nEnd If',
		'If --1 = 2 Then\nEnd If',
		'If 1 = -+2 Then\nEnd If',
		'If 1 < = 2 Then\nEnd If',
		'If 1 = 2Then\nEnd If',
		'If 1 = 2.3.4 Then\nEnd If',
		'If 1 = 2e Then\nEnd If',
		'If 1 = 2__0 Then\nEnd If',
		'If 1 = 2 AndAlso Then\nEnd If',
		'If 1 < 2 < 3 Then\nEnd If',
		'If 1 < 2 = True Then\nEnd If',
		'If True = 1 < 2 Then\nEnd If',
		'If (True = 1 < 2) Then\nEnd If',
		'If 1 < 2 AndAlso (False = 3 < 4) Then\nEnd If',
		'If (1 + 2) < 3 Then\nEnd If',
		'If Not (1) Then\nEnd If',
		'If -(1 < 2) = 3 Then\nEnd If',
		'If (1) = (True) Then\nEnd If',
		'If True = ((1)) Then\nEnd If',
		'If ((1)) AndAlso True Then\nEnd If',
		'If (-+1) < 2 Then\nEnd If',
		'If -(-(1)) Then\nEnd If',
		'If (1 < 2) < ((3)) Then\nEnd If',
		'If (1)<(2)<(3) Then\nEnd If',
		'If ((1) < (2) Then\nEnd If',
		'If (1) < () Then\nEnd If',
		'If -(1) >= (flag(1 + 2)) Then\nEnd If',
		'If -(1) < (\u20032) Then\nEnd If',
		'If Not ((1) < (2))Return Then\nEnd If',
		'If 1 < 2AndAlso True Then\nEnd If',
		'If (1 < 2)(3 < 4) Then\nEnd If',
		'If Not(1 < 2 OrElse (3 >=)) Then\nEnd If',
		'If True AndAlso -1 Then\nEnd If',
		'If True OrElse Not(3 < flag(1 + 2)) Then\nEnd If',
		'If (1 < 2 Then\nEnd If',
		'If Not 1 = Then\nEnd If',
		'If 1 = True Then\nEnd If',
		'If 1 = "2" Then\nEnd If',
		'If "a" = "a"c Then\nEnd If',
		'If #1/1/2026# = "a"c Then\nEnd If',
		'If "a" = 1 Then\nEnd If',
		'If "a" Then\nEnd If',
		'If "a" = Then\nEnd If',
		'If "a" = "unfinished Then\nEnd If',
		'If “a” = “b” Then\nEnd If',
		'If +("a") = "b" Then\nEnd If',
		'If -(#1/1/2026#) = #1/2/2026# Then\nEnd If',
		'If "a" & "b" = "ab" Then\nEnd If',
		'If "a" = Nothing Then\nEnd If',
		'If "a" = "b" = True Then\nEnd If',
		'If True = "a" = "b" Then\nEnd If',
		'If Not("a" = "b" OrElse (#1/1/2026# >)) Then\nEnd If',
		'If ("a") = ("b") Then Return\nEnd If',
		'If "a" =\u2003"b" Then\nEnd If',
		'If 1 =\u20032 Then\nEnd If',
		'If True > flag(1 + 2) Then\nEnd If',
		'If True >=\u2003False Then\nEnd If',
		'If True <> Then\nEnd If',
		'If True < > False Then\nEnd If',
		'If True <\t> False Then\nEnd If',
		'If True <=> False Then\nEnd If',
		'If True >< False Then\nEnd If',
		'If True <>> False Then\nEnd If',
		'If True <> 1 Then\nEnd If',
		'If True <> flag(1 + 2) Then\nEnd If',
		'If True <>\u2003False Then\nEnd If',
		'If True = Then\nEnd If',
		'If True == False Then\nEnd If',
		'If True = = False Then\nEnd If',
		'If True => False Then\nEnd If',
		'If True < = False Then\nEnd If',
		'If True = 1 Then\nEnd If',
		'If 1 = flag(1 + 2) Then\nEnd If',
		'If True = flag(1 + 2) Then\nEnd If',
		'If True =\u2003False Then\nEnd If',
		'If True = False Then Return\nEnd If',
		'True = False',
		'If True Xor Then\nEnd If',
		'If True Xor 1 Then\nEnd If',
		'If 1 Xor 2 Then\nEnd If',
		'If True XorFalse Then\nEnd If',
		'If True Xor\u2003False Then\nEnd If',
		'If True Or Then\nEnd If',
		'If True Or 1 Then\nEnd If',
		'If 1 Or 2 Then\nEnd If',
		'If True OrFalse Then\nEnd If',
		'If True Or\u2003False Then\nEnd If',
		'If True And Then\nEnd If',
		'If True And 1 Then\nEnd If',
		'If 1 And 2 Then\nEnd If',
		'If True AndFalse Then\nEnd If',
		'If True And\u2003False Then\nEnd If',
		'If True OrElse (False) AndAlso Not(\u2003True) Then\nEnd If',
		'If True\nElse\nElseIf True AndAlso False Then\nEnd If',
		'If Not Not Then\nEnd If',
		'If Not NotTrue(1 + 2) Then\nEnd If',
		'If Not Not (Not True Then\nEnd If',
		'If Not Not\u2003True Then\nEnd If',
		'If (Not True)) Then\nEnd If',
		'If (Not) True Then\nEnd If',
		'If (NotTrue(1 + 2)) Then\nEnd If',
		'If (Not\u2003True) Then\nEnd If',
		'If Not(Not(flag(1 + 2))) Then\nEnd If',
		'If (Not True AndAlso False Then)\nEnd If',
		'If (True) Not Then\nEnd If',
		'If Not Then\nEnd If',
		'If Not flag(1 + 2) Then\nEnd If',
		'If NotTrue(1 + 2) Then\nEnd If',
		'If Not\u2003True Then\nEnd If',
		'If Not (True Then\nEnd If',
		'If Not True Then Return\nEnd If',
		'If True\nElse\nElseIf Not(False)\nEnd If',
		'If ((True) Then\nEnd If',
		'If ((True))) Then\nEnd If',
		'If (()True) Then\nEnd If',
		'If ((Nothing)) Then\nEnd If',
		'If ((True)) Then Return\nEnd If',
		'If ((True))\nElse\nElseIf((False))Then\nEnd If',
		'If (True Then\nEnd If',
		'If () Then\nEnd If',
		'If (True)) Then\nEnd If',
		'If (True) Then Return\nEnd If',
		'If (True) Return\nEnd If',
		'If (\u2003True) Then\nEnd If',
		'If (True\n) Then\nEnd If',
		'If (True) Then\nElse\nElseIf(False)\nEnd If',
		'If True Then Return',
		'If True Then : Return',
		'If True Return\nEnd If',
		'If True :\nEnd If',
		'If True _\nEnd If',
		'If True Then Then\nEnd If',
		'If True\u2003\nEnd If',
		'If\u2003True Then\nEnd If',
		'If True\u2003Then\nEnd If',
		'If True Then',
		'Else',
		'If True Then\nElse\nElse\nEnd If',
		'If True Then\nElse\nEnd If\nElse',
		'If True Then\nElse',
		'If True Then\nElse Return\nEnd If',
		'If True Then\nElse :\nEnd If',
		'If True Then\nElse _\nEnd If',
		'If True Then\n[Else]\nEnd If',
		'If True Then\nElse\u2003REM tail\nEnd If',
		'If True Then\nElse\nElseIf False Then\nEnd If',
		'If True Then\nElse\nIf False Then\nEnd If\nElseIf True Then\nEnd If',
		'If True Then\nElse\nIf False Then\nEnd If\nElse\nEnd If',
		'If True Then\nElse\nDim x = 1\nEnd If',
		'If True Then\nElse\n<a/>\nEnd If',
		'If True Then\nElse\nEnd Sub',
		'If True Then\nElse\nEnd Function',
		'ElseIf True Then',
		'If True Then\nElseIf False Then\nElseIf flag(1 + 2) Then\nEnd If',
		'If True Then\nElseIf False Then\nElse\nElseIf True Then\nEnd If',
		'If True Then\nElseIf False Then\nElseIf True Then\nElse\nElse\nEnd If',
		'If True Then\nElseIf flag(1 + 2) Then\nEnd If',
		'If True Then\nElseIf [True](1 + 2) Then\nEnd If',
		'If True Then\nElseIf (flag(1 + 2)) Then\nEnd If',
		'If True\nElseIf\nEnd If',
		'If True\nElseIf True Return\nEnd If',
		'If True\nElse\nElseIf False\nEnd If',
		'If True Then\nElseIf\u2003True Then\nEnd If',
		'If True Then\nElseIf True\u2003Then\nEnd If',
		'If True Then\nElseIf True Then Return\nEnd If',
		'If True Then\nElseIf True Then\nDim x = 1\nEnd If',
		'If True Then\nElseIf True Then\nIf flag(1 + 2) Then\nEnd If\nEnd If',
		'If True Then\nElseIf True Then',
		'If True Then\nElseIf True Then\nEnd Sub',
		'If True Then\nElseIf True Then\nEnd Function',
		'If True Then\nIf False Then\nEnd If',
		'If True Then\nIf False Then\nElse\nElse\nEnd If\nEnd If',
		'If True Then\nIf False Then\nElse\nElseIf True Then\nEnd If\nEnd If',
		'If True Then\nIf False Then\nEnd If\nEnd If\nEnd If',
		'If True Then\nIf False Then\nDim x = 1\nEnd If\nEnd If',
		'If True Then\nEnd If extra',
		'If True Then\nEnd [If]',
		'If True Then\nEnd If\nEnd If',
		'If True Then\nEnd Sub',
		'If True Then\nEnd Function',
		'If True Then\nDim x = 1\nEnd If',
		'If True Then\n<a/>\nEnd If',
		'If True Then\n"End If"\nEnd If',
		'If True Then\nExit Property\nEnd If'
	]) {
		for (const procedure of ['Sub S()', 'Function F() As Object']) {
			const end = procedure.startsWith('Sub') ? 'Sub' : 'Function';
			const source = `  Module M\n${procedure}\nIf True Then\n' accepted block\nElseIf False Then\n' accepted conditional alternative\nElseIf True Then\n' another alternative\nElse\n' accepted alternative\nEnd If\n${contents}\nEnd ${end}\nEnd Module`;
			assert.equal(formatDocument(source), source, `${procedure}: ${contents}`);
		}
	}
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const receiver of ['Me', 'MyBase', 'MyClass', 'Global']) {
			for (const procedure of ['Sub S()', 'Function F() As Object']) {
				const end = procedure.startsWith('Sub') ? 'Sub' : 'Function';
				const contents = [receiver, `${receiver}.ready(1 + 2)`, `${receiver}?.ready`];
				if (parent === 'Structure' && receiver !== 'Me' && receiver !== 'Global') contents.push(`${receiver}.ready`);
				for (const condition of contents) {
					const source = `  ${parent} M\n${procedure}\nIf True Then\nEnd If\nIf ${condition} Then\nEnd If\nEnd ${end}\nEnd ${parent}`;
					assert.equal(formatDocument(source), source);
				}
			}
		}
		for (const contents of ['If True Then\nEnd If\nSub S()\nEnd Sub', 'Sub S()\nEnd Sub\nIf False Then\nEnd If', 'Else\nSub S()\nEnd Sub', 'Sub S()\nEnd Sub\nElse']) {
			const source = `  ${parent} M\n${contents}\nEnd ${parent}`;
			assert.equal(formatDocument(source), source);
		}
	}
});

test('Unsupported Sub statements roll back earlier Return and Exit Sub indentation', () => {
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const statement of [
			'Return 1',
			'Return -1',
			'Return Nothing',
			'Return value',
			'Return : Return',
			'Return()',
			'Return _',
			'Return\u2003',
			'ReturnREM',
			'[Return]',
			'Exit',
			'Exit Function',
			'Exit [Sub]',
			'ExitSub',
			'Exit Sub extra',
			'Exit Sub()',
			'Exit Sub : Return',
			'Exit\u2003Sub',
			'Exit _\nSub'
		]) {
			const source = `  ${parent} M\nPrivate Sub S()\n Return ' accepted first\n Exit Sub\n${statement}\nEnd Sub\nEnd ${parent}`;
			assert.equal(formatDocument(source), source, `${parent}: ${statement}`);
			assert.equal(formatDocument(formatDocument(source)), source);
		}
		for (const contents of ['Return\nSub S()\nEnd Sub', 'Sub S()\nReturn\nEnd Sub\nReturn', 'Exit Sub\nSub S()\nEnd Sub', 'Sub S()\nExit Sub\nEnd Sub\nExit Sub', 'Sub S()\nExit Sub']) {
			const source = `  ${parent} M\n${contents}\nEnd ${parent}`;
			assert.equal(formatDocument(source), source, `${parent}: ${contents}`);
		}
	}
});

test('Unsupported Returns and contexts roll back earlier Function indentation', () => {
	for (const statement of [
		'Return',
		'Exit Sub',
		'Exit',
		'Exit Property',
		'Exit [Function]',
		'ExitFunction',
		'Exit Function extra',
		'Exit Function()',
		'Exit Function : Return 1',
		'Exit\u2003Function',
		'Exit _\nFunction',
		'Return --1',
		'Return + -1',
		'Return +',
		'Return -True',
		'Return +Nothing',
		'Return -"x"',
		'Return +"x"c',
		'Return -#1/2/2003#',
		'Return -value',
		'Return +[value]',
		'Return -F()',
		'Return -(1)',
		'Return -1 + 2',
		'Return +1_',
		'Return -1e',
		'Return -\u20031',
		'Return-1',
		'Return -_\n1',
		'Return 1 + 2',
		'Return (1)',
		'Return value',
		'Return F()',
		'Return [True]',
		'Return TrueValue',
		'Return 1 : Return 2',
		'Return 1, 2',
		'Return 1_',
		'Return 1e',
		'Return 1.2.3',
		'Return "unfinished',
		'Return "ends""',
		'Return "x" & "y"',
		'Return $"{name}"',
		'Return <a/>',
		'Return <!--text-->',
		'Return <![CDATA[text]]>',
		'Return #unfinished',
		'Return _\n1',
		'Return 1 _\n+ 2',
		'Return\u20031',
		'Return"x"',
		'Return#1/2/2003#',
		'Return “x”'
	]) {
		const source = `  Module M\nFunction F() As Object\nReturn -1\n Exit Function\n${statement}\nEnd Function\nEnd Module`;
		assert.equal(formatDocument(source), source, statement);
	}
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const contents of [
			'Return',
			'Exit Function',
			'Return 1',
			'Sub S()\nReturn -1\nEnd Sub',
			'Return +1\nFunction F() As Integer\nEnd Function',
			'Function F() As Integer\nReturn -1\nEnd Function\nReturn +2',
			'Function F() As Integer\nExit Function\nEnd Function\nExit Function',
			'Function F() As Integer\nExit Function'
		]) {
			const source = `  ${parent} M\n${contents}\nEnd ${parent}`;
			assert.equal(formatDocument(source), source);
		}
	}
});

test('Module Functions retain indentation option and control-character safety guards', () => {
	const source = "  Module M\nFunction F() As Integer\n' body\nEnd Function\n End Module";
	for (const tabSize of [0, -1, 1.5, NaN, Infinity, 33]) {
		for (const insertSpaces of [true, false]) assert.equal(formatDocument(source, { tabSize, insertSpaces }), source);
	}
	for (const tabSize of [1, 32]) {
		assert.equal(
			formatDocument(source, { tabSize, insertSpaces: true }),
			`Module M\n${' '.repeat(tabSize)}Function F() As Integer\n${' '.repeat(tabSize * 2)}' body\n${' '.repeat(tabSize)}End Function\nEnd Module`
		);
	}
	for (const separator of ['\u0000', '\v', '\f', '\u0085', '\uFEFF', '\u2003']) {
		for (const input of [source.replace('Function F', `${separator}Function F`), source.replace("' body", `${separator}' body`), source.replace('End Function', `End${separator}Function`)]) {
			assert.equal(formatDocument(input), input);
		}
	}
});

// These fixtures assert preservation, not recognition of unsupported syntax.
const preservationCases = [
	{
		name: 'mixed foundation syntax and unsupported nested XML',
		source: '\uFEFFDim café$ = $"<a/> {row![名],-10:0.00 \'kg\\%\'}"\r\n#Const value = &H_FFUS\u2028<!-- "REM" <%= x %> --> <![CDATA[<!--text-->]]> <Node.a-b \t/>\n#1/2/2003# "é"c _ \'tail\r<outer><child/></outer>\n<![CDATA[é <Next/>'
	},
	{ name: 'bounded empty XML elements and unsupported attributes', source: '\uFEFFDim café = <Node_1.a-b \t/>\r\n<a/><!--text--><![CDATA[text]]>\u2028<名/>\n<a attr="text"/>\r<a\n/>' },
	{
		name: 'bounded CDATA and incomplete XML sections',
		source: '\uFEFFDim x = <![CDATA[ "REM" <%= value %> \u2003]]>\r\n<![CDATA[]]> + <!--text-->\u2028<![CDATA[café]]>\n<![CDATA[open\rDim y = 42UL'
	},
	{
		name: 'bounded XML comments and malformed or incomplete XML',
		source: '\uFEFFDim x = <!-- "REM" <%= value %> \u2003-->\r\n<!-- --> + <!--a-b-->\u2028<!--bad--body-->\n<!--café-->\r<!--open\nDim y = 42UL'
	},
	{
		name: 'backslash pairs inside double-quoted interpolation formats',
		source: '\uFEFFDim s = $"😀 {café:0.00 ""kg\\%""} {row![\u{10400}２],-20:""HH\\:mm""}"\r\nDim x = $"{name:""\\é""}"\u2028Dim y = $"{name:""open\\\n'
	},
	{
		name: 'backslash pairs inside single-quoted interpolation formats',
		source: "\uFEFFDim s = $\"😀 {café:0.00 'kg\\%'} {row![\u{10400}２],-20:'HH\\:mm'}\"\r\nDim x = $\"{name:'\\é'}\"\u2028Dim y = $\"{name:'open\\\n"
	},
	{
		name: 'double-quoted interpolation formats and incomplete delimiters',
		source: '\uFEFFDim s = $"😀 {café:0.00 ""kg""} {row![\u{10400}２],-20:""at"" HH:mm}"\r\nDim x = $"{name:""é""}"\u2028Dim y = $"{name:""open\n'
	},
	{
		name: 'single-quoted interpolation format segments and incomplete literals',
		source: "\uFEFFDim s = $\"😀 {café:0.00 'kg'} {row![\u{10400}２],\u2003-20:'at' HH:mm} {name:''}\"\r\nDim x = $\"{name:'é'}\"\u2028Dim y = $\"{name:'open\n"
	},
	{
		name: 'interpolation format escapes and incomplete escape pairs',
		source: '\uFEFFDim s = $"😀 {café:0.00\\%} {row![\u{10400}２],\u2003-20:HH\\:mm} {name:0\\\\}"\r\nDim x = $"{name:0\\é}"\u2028Dim y = $"{name:0.00\\\n'
	},
	{
		name: 'interpolation format whitespace and incomplete formats',
		source: '\uFEFFDim s = $"😀 {café: 0.00 % } {row![\u{10400}２],\u2003-20:yyyy\u00A0MM\tdd} {hours:HH:mm ss}"\r\nDim x = $"{name: \u2003}"\u2028Dim y = $"{name:0.00\t\n'
	},
	{
		name: 'interpolation format punctuation and incomplete custom formats',
		source: '\uFEFFDim s = $"😀 {café:#,##0.00} {row![\u{10400}２],\u2003-20:yyyy-MM-dd} {hours:HH:mm:ss}"\r\nDim x = $"{name:0.00\\x}"\u2028Dim y = $"{name:0.00\n'
	},
	{
		name: 'interpolation format clauses and incomplete formats',
		source: '\uFEFFDim s = $"😀 {café:N2} {row![\u{10400}２],\u2003-20:C} {hours:hh}"\r\nDim x = $"{name:0.00}"\u2028Dim y = $"{name:N2\n'
	},
	{ name: 'interpolation alignment widths and incomplete clauses', source: '\uFEFFDim s = $"😀 {café,0010} {row![\u{10400}２],\u2003-20 }"\r\nDim x = $"{name,1_0}"\u2028Dim y = $"{name,+\n' },
	{ name: 'dictionary interpolation holes and incomplete access', source: '\uFEFFDim s = $"😀 {row![\u{10400}２].City} { café\u2003!名 }"\r\nDim x = $"{row! Name}"\u2028Dim y = $"{row!\n' },
	{
		name: 'dotted interpolation holes and incomplete chains',
		source: '\uFEFFDim s = $"😀 {customer.[Address].City} { [\u{10400}２]\u2003.\tcafé }"\r\nDim x = $"{obj..Name}"\u2028Dim y = $"{obj.\n'
	},
	{ name: 'bracketed interpolation holes and incomplete names', source: '\uFEFFDim s = $"😀 {[Class]} { [\u{10400}２] } {{{[e\u0301]}}}"\r\nDim x = $"{[bad name]}"\u2028Dim y = $"{[open\n' },
	{ name: 'simple identifier interpolation holes and incomplete expressions', source: '\uFEFFDim s = $"😀 { café } {{{\u{10400}２}}} {e\u0301}"\r\nDim x = $"{name + 1}"\u2028Dim y = $"{open\n' },
	{ name: 'interpolation subsets and incomplete strings', source: '\uFEFFDim s = $"😀 {{name}} ""text"""\r\nDim t = $""\u2028Dim x = $"{name}"\nDim y = $"open\r' },
	{ name: 'exclamation type characters before decimal digits', source: '\uFEFFcafé!001_000UL\r\n\u{10400}!\u{1D7CE}\u2028obj!名\nREM!12.5F\u2019😀 _\rname!1e+\n' },
	{ name: 'bounded identifier type characters', source: '\uFEFFDim café$ = "😀"\r\nFunction F%(x&, y@, z!, d#)\u2028REM$ = 42%\nobj!名 = [x]$\r _%\n' },
	{ name: 'initial BOM before REM with mixed line endings', source: '\uFEFFReM\u2003😀 "text" [名] : _\r\nREM\u2028Dim x = 42UL\n\uFEFFREM fallback\r' },
	{ name: 'initial BOM before directive headers', source: '\uFEFF\t\u2003#Region "😀"\r\n#Const café = 42UL\u2028#End Region\n\uFEFF#If x Then\r' },
	{
		name: 'warning directive headers and incomplete code lists',
		source: "\t#\u00A0dIsAbLe\u2003WaRnInG BC42024, BC42356\u2019😀\r\nDim x = 1\u2028#Enable Warning\n#Disable Warning BC42024, _ 'more\rBC42356\n#Enable Warn"
	},
	{
		name: 'external checksum headers and incomplete arguments',
		source: '\t#\u00A0eXtErNaLcHeCkSuM("😀.vb", "{id}", "00aF")\r\n#ExternalChecksum("x", _ \'later\u2028"id", "sum")\n#ExternalChecksum("open\r'
	},
	{
		name: 'external source headers and incomplete mappings',
		source: '\t#\u00A0eXtErNaLsOuRcE(\u201C😀.vb\u201D, 001_000)\r\nDim x = 42#\u2028#End\u2003ExternalSource\u2019text\n#ExternalSource("open\r'
	},
	{
		name: 'conditional branch headers and incomplete conditions',
		source: '#If café = "😀" Then\r\nDim x = 1\n#ElseIf _ \'later\rTrue Then\u2028#Else\u2019text\nDim y = "open\r\n#End\u2003If\r#If unfinished ='
	},
	{ name: 'empty input', source: '' },
	{ name: 'mixed line endings', source: 'Module M\r\n\tDim x = 1\rEnd Module\n' },
	{ name: 'whitespace and blank lines', source: ' \t\r\n\n\t ' },
	{ name: 'explicit continuations and unsupported tails', source: "Dim x = 1 + _\r\n\t2 +\u00A0_\u2003\u2028 3\nDim y = _\rDim z = _ ' later\n" },
	{ name: 'apostrophe comments after explicit continuations', source: "Dim x = 1 + _ '😀 _\r\n2 +\u00A0_\u2003\u2018text\u20283 + _\u2019\nDim y = _ 'incomplete" },
	{ name: 'Unicode line terminators and recovery', source: 'Dim x = 1F\u2028REM text _\u2029"open\u2028Dim [名] = "a"c\r\n' },
	{ name: 'Unicode spaces and mixed whitespace runs', source: '\u00A0\tDim\u2003x = 42\r\n \u202F\u3000\n"\u00A0"\rREM \u2003text' },
	{ name: 'escaped quotes and comments', source: 'Dim s = "it\'s ""VB""" \' café' },
	{ name: 'Unicode apostrophe comments and recovery', source: 'Dim x = 42UL\u2018"😀" _\r\n"a"c\u2019[名] REM\u2028\u2018\u2019\nDim s = "\u2018text\u2019"\r' },
	{ name: 'Unicode double quotes and mixed escapes', source: 'Dim s = \u201C😀\u201D"text\u201D\r\nDim c = \u201Dé"c\u2018comment\u2028Dim x = \u201Copen\n' },
	{ name: 'unterminated string', source: 'Dim s = "unfinished\r\nDim x = 1' },
	{ name: 'character literals and unsupported contents', source: 'Dim a = "é"c\r\nDim q = """"C\nDim x = "😀"c\rDim y = ""c' },
	{ name: 'bracketed identifiers and REM', source: '[Class] = 1 : REM "comment"' },
	{ name: 'REM comments and newline recovery', source: '\tReM 😀 "text" [Class] : _\r\nDim x = 1 REM trailing\rREM\n' },
	{ name: 'Unicode-separated REM comments', source: '\u00A0ReM\u2003"😀" _\u2028Dim x = 1\u3000REM\u202Ftext\r\n' },
	{ name: 'numeric and date literals', source: 'Dim n = &HFFUL : Dim d = #12/19/2026#' },
	{ name: 'date-only literals and incomplete dates', source: 'Dim d = # 012-020-2026 #\r\nDim e = #1/2/0001#\nDim x = #1/2/\r' },
	{ name: 'time-only literals and incomplete times', source: 'Dim t = # 01:02:03 pM #\r\nDim u = #1AM#\nDim x = #12:\r' },
	{ name: 'combined date and time literals', source: 'Dim d = # 01-02-2026\t03:04:05 pM #\r\nDim e = #1/2/2026 1AM#\nDim x = #1/2/2026 12:\r' },
	{ name: 'Unicode spaces inside date and time literals', source: 'Dim d = #\u00A001/02/2026\u200312:30\u202FpM\u3000#\r\nDim t = #1\u1680AM#\u2028Dim x = #12:\u200330#\r' },
	{ name: 'decimal integers with signs and leading zeros', source: 'Dim n = -00042\r\nDim m = +123456789012345678901234567890\n' },
	{ name: 'decimal integral suffixes', source: 'Dim n = -00042uL\r\nDim m = 12% : Dim k = 34&\nREM 99US\r' },
	{ name: 'decimal digit separators and incomplete groups', source: 'Dim n = -001_000_000uL\r\nDim m = 12_\nREM 9_000\r' },
	{ name: 'hexadecimal integers and incomplete prefixes', source: 'Dim n = -&h_00ff_FFuL\r\nDim m = &H\nREM &HFFFF\r' },
	{ name: 'binary integers and incomplete prefixes', source: 'Dim n = -&b_0010_1100uL\r\nDim m = &B_\nREM &B1010\r' },
	{ name: 'octal integers and incomplete prefixes', source: 'Dim n = -&o_007_654uL\r\nDim m = &O_\nREM &O777\r' },
	{ name: 'decimal fractions and incomplete decimal points', source: 'Dim x = -001_234.50_00\r\nDim y = +.25\nDim z = 12.\r' },
	{ name: 'decimal exponents and incomplete exponent signs', source: 'Dim x = -001_234.50e-0_2\r\nDim y = .5E+1\nDim z = 1e+\r' },
	{ name: 'floating-point suffixes', source: 'Dim x = -001_234.50e-0_2f\r\nDim y = .5@\nDim z = 42#\r' },
	{ name: 'literal suffixes before Unicode spaces', source: 'Dim x = 42UL\u00A0+ &HFFS\u2003\r\nDim y = .5F\u3000\nDim c = "é"c\u202F\r' },
	{ name: 'directives', source: '#If DEBUG Then\n#Region "Name"\n#End Region\n#End If' },
	{ name: 'region headers and unsupported directive forms', source: '\t#\u00A0rEgIoN \u201C😀 "\u201Dtitle\u201D\r\n#eNd\u2003ReGiOn\u2019comment\u2028#RegionName\n#Region "unfinished\r' },
	{ name: 'conditional constant headers and incomplete assignments', source: '\t#\u00A0cOnSt café = "😀"\r\n#Const [名] = &HFFUL\u2019text\u2028#Const x = _ \'more\n1\r#Const unfinished =' },
	{ name: 'interpolation', source: 'Dim s = $"value: {If(ok, "yes", "no")}"' },
	{ name: 'XML contents', source: 'Dim x = <a attr=" x ">\r\n  café <%= value %>\r\n</a>' },
	{ name: 'Unicode and BOM', source: '\uFEFFDim café = "😀 e\u0301 日本語"\u00A0\n' },
	{ name: 'Unicode identifier categories and supplementary letters', source: 'Dim café = 日本語\r\nDim e\u0301 = \u{10400}２\nDim a\u200Cb = ‿name\r' },
	{ name: 'Unicode bracketed identifiers and incomplete names', source: 'Dim [café] = [\u{10400}２]\r\nDim [e\u0301] = [‿名]\nDim x = [日本語\r' },
	{ name: 'incomplete block and continuation', source: 'Module M\nDim x = 1 + _\n' }
];

for (const { name, source } of preservationCases) {
	test(`lossless tokenization: ${name}`, () => {
		const tokens = tokenize(source);
		assert.equal(tokens.map((token) => token.text).join(''), source);
		let offset = 0;
		for (const token of tokens) {
			assert.ok(token.text.length > 0, 'tokens must make progress');
			assert.equal(token.offset, offset);
			assert.equal(token.text, source.slice(offset, offset + token.text.length));
			offset += token.text.length;
		}
		assert.equal(offset, source.length);
	});

	test(`baseline formatting preserves source and is idempotent: ${name}`, () => {
		for (const options of [
			{ tabSize: 4, insertSpaces: true },
			{ tabSize: 2, insertSpaces: true },
			{ tabSize: 4, insertSpaces: false }
		]) {
			const formatted = formatDocument(source, options);
			assert.equal(formatted, source);
			assert.equal(formatDocument(formatted, options), formatted);
		}
	});
}

test('XML comments retain complete delimiters and bounded opaque contents', () => {
	for (const contents of [
		'',
		' ',
		'text',
		'a-b',
		'-leading',
		'trailing- ',
		'a- -b',
		'<tag attr="value">&amp;</tag>',
		"REM 'text' _ #If X Then",
		'$"{If(x, ""a"", ""b"")}"',
		'<%= value %>',
		'<![CDATA[text]]>',
		'x'.repeat(10000)
	]) {
		const source = '<!--' + contents + '-->';
		assert.deepEqual(tokenize(source), [{ kind: 'xmlComment', text: source, offset: 0 }]);
	}
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		for (const contents of [space, space + 'text', 'text' + space, 'a' + space + 'b']) {
			const source = '<!--' + contents + '-->';
			assert.deepEqual(tokenize(source), [{ kind: 'xmlComment', text: source, offset: 0 }]);
		}
	}
	const printable = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join('');
	const source = '<!--' + printable + '-->';
	assert.deepEqual(tokenize(source), [{ kind: 'xmlComment', text: source, offset: 0 }]);
});

test('XML comment recognition stops at the first close and retains adjacent token offsets', () => {
	const literal = '<!--a-b-->';
	assert.deepEqual(tokenize('😀' + literal + '<!---->'), [
		{ kind: 'other', text: '\uD83D', offset: 0 },
		{ kind: 'other', text: '\uDE00', offset: 1 },
		{ kind: 'xmlComment', text: literal, offset: 2 },
		{ kind: 'xmlComment', text: '<!---->', offset: 2 + literal.length }
	]);
	for (const prefix of ['', '\uFEFF', 'Dim café = ', '\u{10400}２ = ', '42UL+', '[名] & ']) {
		for (const tail of ['-->', 'extra', '<!--next-->', ' + 42UL', 'c', "'comment", ' _\r\n']) {
			assert.deepEqual(tokenize(prefix + literal + tail), [
				...tokenize(prefix),
				{ kind: 'xmlComment', text: literal, offset: prefix.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length + literal.length }))
			]);
		}
	}
});

test('malformed and unsupported XML comments retain opening-angle fallback', () => {
	for (const source of ['<!--a--b-->', '<!--a--->', '<!---x--->', '<!--a---->', '<!--a<!--nested-->end-->', '<!--a--!>', '<!--a-- >', '<!--a- ->', '<!-- -- -->']) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
	for (const part of ['é', '名', '😀', '\uD800', '\uDC00', '\u0301', '\u2018', '\u2019', '\u201C', '\u201D', '\uFEFF', '\u200B', '\u0085', '\v', '\f', '\0', '\x1F', '\x7F']) {
		for (const contents of [part, 'text' + part, part + 'text']) {
			const source = '<!--' + contents + '-->';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('XML comments recover at EOF and every physical newline without scanning across lines', () => {
	for (const source of ['<', '<!', '<!-', '<!--', '<!--open', '<!--open-', '<!--open--', '<!--open"', "<!--open'", '<!--a--bad']) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const prefix = source + newline;
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(prefix + tail), [...tokenize(prefix), ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length }))]);
			const interrupted = prefix + '-->';
			assert.deepEqual(tokenize(interrupted), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(interrupted.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		assert.deepEqual(tokenize('<!---->' + newline + '<!--next-->'), [
			{ kind: 'xmlComment', text: '<!---->', offset: 0 },
			{ kind: 'newline', text: newline, offset: 7 },
			{ kind: 'xmlComment', text: '<!--next-->', offset: 7 + newline.length }
		]);
	}
});

test('XML-looking text remains opaque in existing strings, comments and interpolation', () => {
	for (const [source, kind] of [
		['"<!--text-->"', 'string'],
		['\u201C<!--text-->\u201D', 'string'],
		["'<!--text-->", 'comment'],
		['\u2018<!--text-->', 'comment'],
		['\u2019<!--text-->', 'comment'],
		['REM <!--text-->', 'comment'],
		['$"<!--text--> {name}"', 'interpolatedString'],
		['$"{name:\'<!--text-->\'}"', 'interpolatedString']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	for (const source of ['<a/>', '<![CDATA[text]]>', '<?xml version="1.0"?>', 'a <= b', '< !--text-->', '<! --text-->', '<!--text\n-->']) {
		assert.equal(
			tokenize(source).some((token) => token.kind === 'xmlComment'),
			false
		);
	}
});

test('CDATA retains bounded opaque contents and exact case-sensitive delimiters', () => {
	for (const contents of [
		'',
		' ',
		'text',
		']',
		']]',
		']] ]',
		'] >',
		']] >',
		'-- <!--text--> --',
		'<tag attr="value">&amp;</tag>',
		"REM 'text' _ #If X Then",
		'$"{If(x, ""a"", ""b"")}"',
		'<%= value %>',
		'<![CDATA[not nested',
		'x'.repeat(10000)
	]) {
		const source = '<![CDATA[' + contents + ']]>';
		assert.deepEqual(tokenize(source), [{ kind: 'xmlCdata', text: source, offset: 0 }]);
	}
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		for (const contents of [space, space + 'text', 'text' + space, 'a' + space + 'b']) {
			const source = '<![CDATA[' + contents + ']]>';
			assert.deepEqual(tokenize(source), [{ kind: 'xmlCdata', text: source, offset: 0 }]);
		}
	}
	const printable = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join('');
	const source = '<![CDATA[' + printable + ']]>';
	assert.deepEqual(tokenize(source), [{ kind: 'xmlCdata', text: source, offset: 0 }]);
});

test('CDATA stops at the first closing delimiter and preserves adjacent UTF-16 offsets', () => {
	const literal = '<![CDATA[a]]>';
	for (const prefix of ['', '\uFEFF', '😀', 'Dim café = ', '\u{10400}２ = ', '42UL+', '[名] & ']) {
		for (const tail of [']]>', 'extra', '<![CDATA[next]]>', '<!--comment-->', ' + 42UL', 'c', "'comment", ' _\r\n']) {
			assert.deepEqual(tokenize(prefix + literal + tail), [
				...tokenize(prefix),
				{ kind: 'xmlCdata', text: literal, offset: prefix.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length + literal.length }))
			]);
		}
	}
	assert.deepEqual(tokenize('<![CDATA[a]]]]>'), [{ kind: 'xmlCdata', text: '<![CDATA[a]]]]>', offset: 0 }]);
	const first = '<![CDATA[<![CDATA[a]]>';
	assert.deepEqual(tokenize(first + ']]>'), [{ kind: 'xmlCdata', text: first, offset: 0 }, ...tokenize(']]>').map((token) => ({ ...token, offset: token.offset + first.length }))]);
});

test('unsupported CDATA contents and malformed prefixes retain opening-angle fallback', () => {
	for (const source of ['<![cdata[text]]>', '<![CData[text]]>', '<![ CDATA[text]]>', '<![CDATA [text]]>', '<! [CDATA[text]]>', '< ![CDATA[text]]>', '<![CDATA[text] >', '<![CDATA[text]] >']) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
	for (const part of ['é', '名', '😀', '\uD800', '\uDC00', '\u0301', '\u2018', '\u2019', '\u201C', '\u201D', '\uFEFF', '\u200B', '\u0085', '\v', '\f', '\0', '\x1F', '\x7F']) {
		for (const contents of [part, 'text' + part, part + 'text']) {
			const source = '<![CDATA[' + contents + ']]>';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	const failed = '<![CDATA[é ';
	const valid = '<![CDATA[text]]>';
	assert.deepEqual(tokenize(failed + valid), [...tokenize(failed), { kind: 'xmlCdata', text: valid, offset: failed.length }]);
});

test('CDATA recovers at EOF and every physical newline without scanning across lines', () => {
	for (const source of ['<![', '<![C', '<![CDATA', '<![CDATA[', '<![CDATA[open', '<![CDATA[open]', '<![CDATA[open]]', '<![CDATA[open"', "<![CDATA[open'"]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const prefix = source + newline;
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(prefix + tail), [...tokenize(prefix), ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length }))]);
			const interrupted = prefix + ']]>';
			assert.deepEqual(tokenize(interrupted), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(interrupted.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		assert.deepEqual(tokenize('<![CDATA[]]>' + newline + '<![CDATA[next]]>'), [
			{ kind: 'xmlCdata', text: '<![CDATA[]]>', offset: 0 },
			{ kind: 'newline', text: newline, offset: 12 },
			{ kind: 'xmlCdata', text: '<![CDATA[next]]>', offset: 12 + newline.length }
		]);
	}
});

test('CDATA-looking text remains opaque in strings, VB/XML comments and interpolation', () => {
	for (const [source, kind] of [
		['"<![CDATA[text]]>"', 'string'],
		['\u201C<![CDATA[text]]>\u201D', 'string'],
		["'<![CDATA[text]]>", 'comment'],
		['\u2018<![CDATA[text]]>', 'comment'],
		['\u2019<![CDATA[text]]>', 'comment'],
		['REM <![CDATA[text]]>', 'comment'],
		['<!-- <![CDATA[text]]> -->', 'xmlComment'],
		['$"<![CDATA[text]]> {name}"', 'interpolatedString'],
		['$"{name:\'<![CDATA[text]]>\'}"', 'interpolatedString']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	for (const source of ['<a/>', '<?xml version="1.0"?>', 'a <= b', '<![CDATA[text\n]]>']) {
		assert.equal(
			tokenize(source).some((token) => token.kind === 'xmlCdata'),
			false
		);
	}
});

test('empty XML elements retain bounded ASCII names and XML space/tab padding', () => {
	for (const name of ['a', 'A', '_', '_0', 'Class', 'xml', 'Name_123', 'a.b-c', 'a..--__', 'a'.repeat(10000)]) {
		for (const space of ['', ' ', '\t', ' \t  \t', ' '.repeat(1000)]) {
			const source = '<' + name + space + '/>';
			assert.deepEqual(tokenize(source), [{ kind: 'xmlEmptyElement', text: source, offset: 0 }]);
		}
	}
	for (const character of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_') {
		const source = '<' + character + '/>';
		assert.deepEqual(tokenize(source), [{ kind: 'xmlEmptyElement', text: source, offset: 0 }]);
	}
	for (const character of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_.-') {
		const source = '<a' + character + '/>';
		assert.deepEqual(tokenize(source), [{ kind: 'xmlEmptyElement', text: source, offset: 0 }]);
	}
});

test('empty XML elements preserve adjacent tokens and exact UTF-16 offsets', () => {
	const literal = '<Node.a-b_1 \t/>';
	for (const prefix of ['', '\uFEFF', '😀', 'Dim café = ', '\u{10400}２ = ', '42UL+', '[名] & ']) {
		for (const tail of ['/>', 'extra', '<Next/>', '<!--text-->', '<![CDATA[text]]>', ' + 42UL', 'c', "'comment", ' _\r\n']) {
			assert.deepEqual(tokenize(prefix + literal + tail), [
				...tokenize(prefix),
				{ kind: 'xmlEmptyElement', text: literal, offset: prefix.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length + literal.length }))
			]);
		}
	}
	assert.deepEqual(tokenize('a<b/>'), [
		{ kind: 'word', text: 'a', offset: 0 },
		{ kind: 'xmlEmptyElement', text: '<b/>', offset: 1 }
	]);
});

test('unsupported empty XML elements retain opening-angle fallback', () => {
	for (const source of [
		'</>',
		'<1a/>',
		'<.a/>',
		'<-a/>',
		'< a/>',
		'<a / >',
		'<a//>',
		'<a>',
		'<a></a>',
		'</a>',
		'<ns:a/>',
		'<a:b:c/>',
		'<a attr="text"/>',
		'<a attr=1/>',
		'<a <%= x %>/>',
		'<<%= x %>/>',
		'<a$/>',
		'<a!/>',
		'<[a]/>',
		'<a?/>'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
	for (const part of ['é', '名', '😀', '\uD800', '\uDC00', '\u0301', '\u2018', '\u2019', '\u201C', '\u201D', '\uFEFF', '\u200B', '\u0085', '\v', '\f', '\0', '\x1F', '\x7F']) {
		for (const source of ['<' + part + '/>', '<a' + part + '/>', '<a ' + part + '/>']) {
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const space of ['\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		const source = '<a' + space + '/>';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('empty XML elements recover at EOF and every physical newline', () => {
	for (const source of ['<', '<a', '<Name_1.a-b', '<a ', '<a\t', '<a/', '<a /', '<a / ', '<a attr="', '<ns:']) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const prefix = source + newline;
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(prefix + tail), [...tokenize(prefix), ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length }))]);
			const interrupted = prefix + '/>';
			assert.deepEqual(tokenize(interrupted), [{ kind: 'other', text: '<', offset: 0 }, ...tokenize(interrupted.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		assert.deepEqual(tokenize('<a/>' + newline + '<Next/>'), [
			{ kind: 'xmlEmptyElement', text: '<a/>', offset: 0 },
			{ kind: 'newline', text: newline, offset: 4 },
			{ kind: 'xmlEmptyElement', text: '<Next/>', offset: 4 + newline.length }
		]);
	}
});

test('empty-element-looking text remains opaque in existing literal and comment tokens', () => {
	for (const [source, kind] of [
		['"<a/>"', 'string'],
		['\u201C<a/>\u201D', 'string'],
		["'<a/>", 'comment'],
		['\u2018<a/>', 'comment'],
		['\u2019<a/>', 'comment'],
		['REM <a/>', 'comment'],
		['<!-- <a/> -->', 'xmlComment'],
		['<![CDATA[<a/>]]>', 'xmlCdata'],
		['$"<a/> {name}"', 'interpolatedString'],
		['$"{name:\'<a/>\'}"', 'interpolatedString']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	for (const source of ['<?xml version="1.0"?>', 'a <= b', '<a\n/>', '<a attr="<b/>"/>']) {
		assert.equal(
			tokenize(source).some((token) => token.kind === 'xmlEmptyElement'),
			false
		);
	}
});

test('foundation syntax composes with exact opaque boundaries and UTF-16 offsets', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		const parts = [
			['other', '\uFEFF'],
			['word', 'café'],
			['typeCharacter', '$'],
			['whitespace', ' '],
			['other', '='],
			['whitespace', ' '],
			['interpolatedString', '$"😀 <a/> {row![名],-10:0.00 \'kg\\%\'}"'],
			['newline', newline],
			['directive', '#Const'],
			['whitespace', ' '],
			['word', '\u{10400}２'],
			['whitespace', ' '],
			['other', '='],
			['whitespace', ' '],
			['number', '&H_FFUS'],
			['newline', newline],
			['xmlComment', '<!-- "REM" <%= x %> -->'],
			['whitespace', '\u2003'],
			['xmlCdata', '<![CDATA[<!--text--> <a/> $"{x}" _]]>'],
			['whitespace', '\t'],
			['xmlEmptyElement', '<Node.a-b \t/>'],
			['newline', newline],
			['date', '#1/2/2003#'],
			['whitespace', ' '],
			['character', '"é"c'],
			['whitespace', ' '],
			['lineContinuation', '_ '],
			['comment', "'tail <a/>"],
			['newline', newline],
			['bracketedIdentifier', '[名]']
		] as const;
		let offset = 0;
		const expected = parts.map(([kind, text]) => {
			const token = { kind, text, offset };
			offset += text.length;
			return token;
		});
		const source = parts.map(([, text]) => text).join('');
		assert.deepEqual(tokenize(source), expected);
		assert.equal(offset, source.length);
	}
});

test('XML tokens do not create directive starts or REM separators on the same line', () => {
	for (const [kind, literal] of [
		['xmlComment', '<!--text-->'],
		['xmlCdata', '<![CDATA[text]]>'],
		['xmlEmptyElement', '<Node/>']
	] as const) {
		assert.deepEqual(tokenize(literal + '#Const'), [
			{ kind, text: literal, offset: 0 },
			{ kind: 'other', text: '#', offset: literal.length },
			{ kind: 'word', text: 'Const', offset: literal.length + 1 }
		]);
		assert.deepEqual(tokenize(literal + 'REM tail'), [
			{ kind, text: literal, offset: 0 },
			{ kind: 'word', text: 'REM', offset: literal.length },
			{ kind: 'whitespace', text: ' ', offset: literal.length + 3 },
			{ kind: 'word', text: 'tail', offset: literal.length + 4 }
		]);
		assert.deepEqual(tokenize(literal + ' REM <a/>'), [
			{ kind, text: literal, offset: 0 },
			{ kind: 'whitespace', text: ' ', offset: literal.length },
			{ kind: 'comment', text: 'REM <a/>', offset: literal.length + 1 }
		]);
	}
});

test('malformed XML fallback recovers into other supported lexical forms', () => {
	for (const prefix of ['<!--bad--body--> ', '<![CDATA[é ', '<ns:bad/> ', '<a attr=1/> ']) {
		for (const [kind, literal] of [
			['xmlComment', '<!--next-->'],
			['xmlCdata', '<![CDATA[next]]>'],
			['xmlEmptyElement', '<Next/>'],
			['interpolatedString', '$"{row!Name,-10:N2}"'],
			['number', '42UL'],
			['date', '#1/2/2003#']
		] as const) {
			assert.deepEqual(tokenize(prefix + literal), [...tokenize(prefix), { kind, text: literal, offset: prefix.length }]);
		}
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const source = prefix + newline + '#Const';
			assert.deepEqual(tokenize(source), [
				...tokenize(prefix),
				{ kind: 'newline', text: newline, offset: prefix.length },
				{ kind: 'directive', text: '#Const', offset: prefix.length + newline.length }
			]);
		}
	}
});

test('local XML recognition does not imply protection of unsupported parent XML', () => {
	assert.deepEqual(tokenize('<outer><child/></outer>'), [
		{ kind: 'other', text: '<', offset: 0 },
		{ kind: 'word', text: 'outer', offset: 1 },
		{ kind: 'other', text: '>', offset: 6 },
		{ kind: 'xmlEmptyElement', text: '<child/>', offset: 7 },
		{ kind: 'other', text: '<', offset: 15 },
		{ kind: 'other', text: '/', offset: 16 },
		{ kind: 'word', text: 'outer', offset: 17 },
		{ kind: 'other', text: '>', offset: 22 }
	]);
});

test('CRLF is one newline token; standalone CR and LF remain distinct', () => {
	assert.deepEqual(tokenize('\r\n\r\n\n\r'), [
		{ kind: 'newline', text: '\r\n', offset: 0 },
		{ kind: 'newline', text: '\r\n', offset: 2 },
		{ kind: 'newline', text: '\n', offset: 4 },
		{ kind: 'newline', text: '\r', offset: 5 }
	]);
});

test('an unterminated string stops before a newline', () => {
	assert.deepEqual(tokenize('"open\r\nNext'), [
		{ kind: 'string', text: '"open', offset: 0 },
		{ kind: 'newline', text: '\r\n', offset: 5 },
		{ kind: 'word', text: 'Next', offset: 7 }
	]);
});

test('character literals preserve casing, BMP contents and escaped quotes', () => {
	for (const content of ['A', 'é', '日', ' ', '\t', "'", '[', '1', '\u0301', '\u0000', '""']) {
		for (const suffix of ['C', 'c']) {
			const source = `"${content}"${suffix}`;
			assert.deepEqual(tokenize(source), [{ kind: 'character', text: source, offset: 0 }]);
		}
	}
});

test('character suffixes stop before supported separators and punctuation', () => {
	for (const suffix of ['C', 'c']) {
		for (const boundary of [' ', '\t', '\r', '\n', '\r\n', '(', ')', ',', '.', ':', '+', '-', '*', '/', '\\', '^', '=', '<', '>', "'comment", '"text"']) {
			const literal = `"a"${suffix}`;
			assert.deepEqual(tokenize(literal + boundary), [
				{ kind: 'character', text: literal, offset: 0 },
				...tokenize(boundary).map((token) => ({ ...token, offset: literal.length + token.offset }))
			]);
		}
	}
});

test('unsupported character suffix boundaries retain separate tokens', () => {
	for (const tail of ['Class', 'c2', 'C_name', 'Cc', 'Cé', 'C\u0301', 'C１', 'C?', 'C!', 'C#', 'C$', 'C&', 'C[']) {
		assert.deepEqual(tokenize(`"a"${tail}`), [{ kind: 'string', text: '"a"', offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: 3 + token.offset }))]);
	}
});

test('empty, multi-character and unsupported Unicode contents remain strings', () => {
	for (const literal of ['""', '"ab"', '"e\u0301"', '"😀"', '"\uD800"', '"\uDC00"', '"a"""', '""""""']) {
		assert.deepEqual(tokenize(literal + 'c'), [
			{ kind: 'string', text: literal, offset: 0 },
			{ kind: 'word', text: 'c', offset: literal.length }
		]);
	}
});

test('incomplete character candidates recover at each physical newline', () => {
	for (const newline of ['\r\n', '\r', '\n']) {
		assert.deepEqual(tokenize('"a' + newline + '"b"c'), [
			{ kind: 'string', text: '"a', offset: 0 },
			{ kind: 'newline', text: newline, offset: 2 },
			{ kind: 'character', text: '"b"c', offset: 2 + newline.length }
		]);
	}
	for (const source of ['"', '"a', '"ac', '"""c']) {
		assert.deepEqual(tokenize(source), [{ kind: 'string', text: source, offset: 0 }]);
	}
});

test('character tokens preserve UTF-16 offsets, member access and comments', () => {
	assert.deepEqual(tokenize('"😀" "é"c.ToString()\'"a"c'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'character', text: '"é"c', offset: 5 },
		{ kind: 'other', text: '.', offset: 9 },
		{ kind: 'word', text: 'ToString', offset: 10 },
		{ kind: 'other', text: '(', offset: 18 },
		{ kind: 'other', text: ')', offset: 19 },
		{ kind: 'comment', text: '\'"a"c', offset: 20 }
	]);
	assert.deepEqual(tokenize('REM "a"c'), [{ kind: 'comment', text: 'REM "a"c', offset: 0 }]);
});

test('ordinary strings and whitespace-separated character suffixes stay separate', () => {
	assert.deepEqual(tokenize('"a" c """a""c"'), [
		{ kind: 'string', text: '"a"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 3 },
		{ kind: 'word', text: 'c', offset: 4 },
		{ kind: 'whitespace', text: ' ', offset: 5 },
		{ kind: 'string', text: '"""a""c"', offset: 6 }
	]);
});

test('date-only literals preserve delimiters, separators, zeros and padding', () => {
	for (const source of ['#12/20/2026#', '#1-2-0001#', '# 012/020/2026 #', '#\t1-2-2026\t #', '#0/99/00#', '#12345678901234567890/00000000000000001/99999999999999999999#']) {
		assert.deepEqual(tokenize(source), [{ kind: 'date', text: source, offset: 0 }]);
	}
});

test('date-only delimiters preserve adjacent punctuation and identifiers', () => {
	for (const tail of [' ', '\t', '\r\n', '(', ')', ',', '.', ':', '+', '-', '*', '/', '\\', '^', '=', '<', '>', '&', '?', 'value', 'é', "'comment", '"text"']) {
		const literal = '#1/2/2026#';
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'date', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: literal.length + token.offset }))]);
	}
});

test('unsupported date shapes keep the opening hash and fallback components', () => {
	for (const source of [
		'#',
		'##',
		'# #',
		'#1#',
		'#1/2#',
		'#/2/2026#',
		'#1//2026#',
		'#1/2/#',
		'#1/2/2026',
		'#1/2-2026#',
		'#1-2/2026#',
		'#1 /2/2026#',
		'#1/ 2/2026#',
		'#1/2/ 2026#',
		'#1_0/2/2026#',
		'#+1/2/2026#',
		'#１/2/2026#',
		'#1.2.2026#',
		'#January 2, 2026#',
		'#1/2/2026text#'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: 1 + token.offset }))]);
		assert.ok(tokenize(source).every((token) => token.kind !== 'date'));
	}
});

test('date candidates never cross physical or Unicode line breaks', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		const source = '#1/2/' + newline + '2026#';
		assert.ok(tokenize(source).every((token) => token.kind !== 'date'));
		assert.equal(
			tokenize(source)
				.map((token) => token.text)
				.join(''),
			source
		);
	}
	assert.deepEqual(tokenize('#\r\n#1/2/2026#'), [
		{ kind: 'other', text: '#', offset: 0 },
		{ kind: 'newline', text: '\r\n', offset: 1 },
		{ kind: 'date', text: '#1/2/2026#', offset: 3 }
	]);
});

test('date tokens retain UTF-16 offsets and consecutive literal boundaries', () => {
	assert.deepEqual(tokenize('"😀" #1/2/2026##3-4-2027#'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'date', text: '#1/2/2026#', offset: 5 },
		{ kind: 'date', text: '#3-4-2027#', offset: 15 }
	]);
});

test('date-like contents in strings and comments stay opaque', () => {
	for (const [source, kind] of [
		['"#1/2/2026#"', 'string'],
		["'#1/2/2026#", 'comment'],
		['REM #1/2/2026#', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('date recognition preserves directive markers and numeric hash suffixes', () => {
	assert.deepEqual(tokenize('#If DEBUG Then'), [
		{ kind: 'directive', text: '#If', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 3 },
		{ kind: 'word', text: 'DEBUG', offset: 4 },
		{ kind: 'whitespace', text: ' ', offset: 9 },
		{ kind: 'word', text: 'Then', offset: 10 }
	]);
	assert.deepEqual(tokenize('42# + #1/2/2026#'), [
		{ kind: 'number', text: '42#', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 3 },
		{ kind: 'other', text: '+', offset: 4 },
		{ kind: 'whitespace', text: ' ', offset: 5 },
		{ kind: 'date', text: '#1/2/2026#', offset: 6 }
	]);
});

test('time-only literals retain digits, padding, seconds and AM/PM casing', () => {
	for (const source of [
		'#0:0#',
		'#23:59:59#',
		'# 01:02:03 #',
		'#\t001:002\t #',
		'#12:30AM#',
		'#12:30 pm#',
		'#12:30:45 aM#',
		'#1AM#',
		'# 01\tpM #',
		'#99:99:99PM#',
		'#12345678901234567890:00000000000000000001#'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'date', text: source, offset: 0 }]);
	}
});

test('incomplete and unsupported time shapes retain fallback components', () => {
	for (const source of [
		'#12#',
		'#12:#',
		'#:30#',
		'#12::30#',
		'#12:30:#',
		'#12:30:45:01#',
		'#12:30',
		'#12:30AM',
		'#1A#',
		'#1A M#',
		'#1PMtext#',
		'#12:30 AMPM#',
		'#12 :30#',
		'#12: 30#',
		'#12:30: 45#',
		'#1_2:30#',
		'#１２:30#',
		'#12:30.5#',
		'#12:30Z#',
		'#+12:30#'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: 1 + token.offset }))]);
		assert.ok(tokenize(source).every((token) => token.kind !== 'date'));
	}
});

test('time-only hashes delimit adjacent punctuation and words', () => {
	for (const tail of [' ', '\t', '(', ')', ',', '.', '+', '&', 'name', 'é', "'x", '"x"']) {
		const literal = '#1:02PM#';
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'date', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: literal.length + token.offset }))]);
	}
});

test('time candidates recover at newlines and never absorb line breaks', () => {
	for (const newline of ['\r\n', '\r', '\n']) {
		assert.deepEqual(tokenize('#12:' + newline + '#1AM#'), [
			{ kind: 'other', text: '#', offset: 0 },
			{ kind: 'number', text: '12', offset: 1 },
			{ kind: 'other', text: ':', offset: 3 },
			{ kind: 'newline', text: newline, offset: 4 },
			{ kind: 'date', text: '#1AM#', offset: 4 + newline.length }
		]);
	}
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const source of ['#12:' + newline + '30#', '#12:30' + newline + 'PM#', '#1PM' + newline + '#']) {
			assert.ok(tokenize(source).every((token) => token.kind !== 'date'));
			assert.equal(
				tokenize(source)
					.map((token) => token.text)
					.join(''),
				source
			);
		}
	}
});

test('time-only tokens preserve UTF-16 offsets and neighboring date literals', () => {
	assert.deepEqual(tokenize('"😀" #1AM##1/2/2026# 42#'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'date', text: '#1AM#', offset: 5 },
		{ kind: 'date', text: '#1/2/2026#', offset: 10 },
		{ kind: 'whitespace', text: ' ', offset: 20 },
		{ kind: 'number', text: '42#', offset: 21 }
	]);
});

test('time-like contents in strings, comments and directives stay separate', () => {
	for (const [source, kind] of [
		['"#12:30#"', 'string'],
		["'#1PM#", 'comment'],
		['REM #12:30AM#', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('#Region "12:30"'), [
		{ kind: 'directive', text: '#Region', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 7 },
		{ kind: 'string', text: '"12:30"', offset: 8 }
	]);
});

test('region directive headers retain casing and internal whitespace', () => {
	for (const afterHash of ['', ' ', '\t', '\u00A0\u2003']) {
		for (const keyword of ['Region', 'region', 'ReGiOn']) {
			for (const header of ['#' + afterHash + keyword, '#' + afterHash + 'eNd\t\u3000' + keyword]) {
				for (const tail of ['', ' ', '\n', '\u2028', '"title"', '\u2019comment']) {
					assert.deepEqual(tokenize(header + tail), [{ kind: 'directive', text: header, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: header.length + token.offset }))]);
				}
			}
		}
	}
});

test('region header indentation and separators accept every Zs space and tab', () => {
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		const header = '#' + space + 'End' + space + 'Region';
		assert.deepEqual(tokenize(space + header), [
			{ kind: 'whitespace', text: space, offset: 0 },
			{ kind: 'directive', text: header, offset: space.length }
		]);
	}
});

test('region directives preserve UTF-16 offsets, titles, comments and physical newlines', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		assert.deepEqual(tokenize('#Region "😀"' + newline + '\t#End Region\u2019x'), [
			{ kind: 'directive', text: '#Region', offset: 0 },
			{ kind: 'whitespace', text: ' ', offset: 7 },
			{ kind: 'string', text: '"😀"', offset: 8 },
			{ kind: 'newline', text: newline, offset: 12 },
			{ kind: 'whitespace', text: '\t', offset: 12 + newline.length },
			{ kind: 'directive', text: '#End Region', offset: 13 + newline.length },
			{ kind: 'comment', text: '\u2019x', offset: 24 + newline.length }
		]);
	}
});

test('unsupported region header shapes retain hash and component tokens', () => {
	for (const source of [
		'#Reg',
		'#Regions',
		'#Regioné',
		'#Region\u0301',
		'#Region\u200C',
		'#Region１',
		'#Region_',
		'#Region?',
		'#Region:',
		'#Region#',
		'#EndRegion',
		'#End Reg',
		'#End Regions',
		'#End\uFEFFRegion',
		'#\u200BRegion',
		'#\u0085Region',
		'#End\vRegion',
		'#End\fRegion',
		'#UnknownDirective'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('region headers require physical line starts and remain opaque in strings and comments', () => {
	for (const prefix of ['x ', ': ', '. ', '!\t', '[名] ', ' \uFEFF', '\u200B', '\v']) {
		for (const header of ['#Region', '#End Region']) {
			const source = prefix + header + ' "title"';
			assert.ok(
				tokenize(source).every((token) => token.kind !== 'directive'),
				source
			);
		}
	}
	for (const [source, kind] of [
		['"#Region"', 'string'],
		['\u201C#End Region\u201D', 'string'],
		['\'#Region "title"', 'comment'],
		['\u2018#End Region', 'comment'],
		['REM #Region "title"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('region header recognition leaves incomplete titles and date and hash suffix rules intact', () => {
	assert.deepEqual(tokenize('#Region "open\n#End\nRegion'), [
		{ kind: 'directive', text: '#Region', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 7 },
		{ kind: 'string', text: '"open', offset: 8 },
		{ kind: 'newline', text: '\n', offset: 13 },
		{ kind: 'other', text: '#', offset: 14 },
		{ kind: 'word', text: 'End', offset: 15 },
		{ kind: 'newline', text: '\n', offset: 18 },
		{ kind: 'word', text: 'Region', offset: 19 }
	]);
	assert.deepEqual(tokenize('#1/2/2026#\n42#\n#12:30#'), [
		{ kind: 'date', text: '#1/2/2026#', offset: 0 },
		{ kind: 'newline', text: '\n', offset: 10 },
		{ kind: 'number', text: '42#', offset: 11 },
		{ kind: 'newline', text: '\n', offset: 14 },
		{ kind: 'date', text: '#12:30#', offset: 15 }
	]);
});

test('conditional constant headers retain casing and supported boundaries', () => {
	for (const keyword of ['Const', 'const', 'CoNsT']) {
		for (const afterHash of ['', ' ', '\t', '\u00A0\u2003']) {
			const header = '#' + afterHash + keyword;
			for (const tail of ['', ' ', '\t', '\r\n', '\r', '\n', '\u2028', '\u2029', "'comment", '\u2018comment', '\u2019comment', '"text"', '\u201Ctext\u201D', ' café = 1']) {
				assert.deepEqual(tokenize(header + tail), [{ kind: 'directive', text: header, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + header.length }))]);
			}
		}
	}
});

test('conditional constant headers accept Zs and tabs before and after the hash', () => {
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		assert.deepEqual(tokenize(space + '#' + space + 'Const'), [
			{ kind: 'whitespace', text: space, offset: 0 },
			{ kind: 'directive', text: '#' + space + 'Const', offset: 1 }
		]);
	}
});

test('conditional constant headers preserve assignment components and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('#Const café = "😀"\r\n\t#Const [名] = &HFFUL\u2019x'), [
		{ kind: 'directive', text: '#Const', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 6 },
		{ kind: 'word', text: 'café', offset: 7 },
		{ kind: 'whitespace', text: ' ', offset: 11 },
		{ kind: 'other', text: '=', offset: 12 },
		{ kind: 'whitespace', text: ' ', offset: 13 },
		{ kind: 'string', text: '"😀"', offset: 14 },
		{ kind: 'newline', text: '\r\n', offset: 18 },
		{ kind: 'whitespace', text: '\t', offset: 20 },
		{ kind: 'directive', text: '#Const', offset: 21 },
		{ kind: 'whitespace', text: ' ', offset: 27 },
		{ kind: 'bracketedIdentifier', text: '[名]', offset: 28 },
		{ kind: 'whitespace', text: ' ', offset: 31 },
		{ kind: 'other', text: '=', offset: 32 },
		{ kind: 'whitespace', text: ' ', offset: 33 },
		{ kind: 'number', text: '&HFFUL', offset: 34 },
		{ kind: 'comment', text: '\u2019x', offset: 40 }
	]);
});

test('conditional constant header prefixes and unsupported directives retain fallback', () => {
	for (const source of [
		'#Con',
		'#Constant',
		'#Consté',
		'#Const\u0301',
		'#Const\u200C',
		'#Const１',
		'#Const_',
		'#Const=',
		'#Const[名]',
		'#Const?',
		'#Const#',
		'#\uFEFFConst',
		'#\u200BConst',
		'#\u0085Const',
		'#\vConst',
		'#\fConst',
		'#End Const x = 1',
		'#UnknownDirective'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('conditional constant headers require physical line starts and stay opaque in comments', () => {
	for (const prefix of ['x ', ': ', '. ', '!\t', '[名] ', ' \uFEFF', '\u200B', '\v']) {
		const source = prefix + '#Const x = 1';
		assert.ok(
			tokenize(source).every((token) => token.kind !== 'directive'),
			source
		);
	}
	for (const [source, kind] of [
		['"#Const x = 1"', 'string'],
		['\u201C#Const\u201D', 'string'],
		["'#Const x = 1", 'comment'],
		['\u2018#Const x = 1', 'comment'],
		['REM #Const x = 1', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('conditional constant recognition preserves incomplete tails and newline recovery', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const tail of [' x =', ' x = "open', " x = _ 'comment"]) {
			const firstLine = '#Const' + tail;
			assert.deepEqual(tokenize(firstLine + newline + '#Const'), [
				{ kind: 'directive', text: '#Const', offset: 0 },
				...tokenize(tail + newline).map((token) => ({ ...token, offset: token.offset + 6 })),
				{ kind: 'directive', text: '#Const', offset: firstLine.length + newline.length }
			]);
		}
	}
});

test('conditional branch headers retain casing, longest keywords and boundaries', () => {
	for (const keyword of ['If', 'iF', 'ElseIf', 'eLsEiF', 'Else', 'ELSE', 'End If', 'eNd\u2003iF']) {
		for (const afterHash of ['', ' ', '\t', '\u00A0\u2003']) {
			const header = '#' + afterHash + keyword;
			for (const tail of ['', ' ', '\t', '\r\n', '\r', '\n', '\u2028', '\u2029', "'text", '\u2018text', '\u2019text', '"text"', '\u201Ctext\u201D', ' x = 1 Then']) {
				assert.deepEqual(tokenize(header + tail), [{ kind: 'directive', text: header, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + header.length }))]);
			}
		}
	}
});

test('conditional branch headers accept every Zs separator and tabs', () => {
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		for (const keyword of ['If', 'ElseIf', 'Else', 'End' + space + 'If']) {
			const header = '#' + space + keyword;
			assert.deepEqual(tokenize(space + header), [
				{ kind: 'whitespace', text: space, offset: 0 },
				{ kind: 'directive', text: header, offset: 1 }
			]);
		}
	}
});

test('conditional branch tokens preserve expressions, Then, branch contents and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('#If "😀" Then\nA\n#Else\r\nB\n#End If'), [
		{ kind: 'directive', text: '#If', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 3 },
		{ kind: 'string', text: '"😀"', offset: 4 },
		{ kind: 'whitespace', text: ' ', offset: 8 },
		{ kind: 'word', text: 'Then', offset: 9 },
		{ kind: 'newline', text: '\n', offset: 13 },
		{ kind: 'word', text: 'A', offset: 14 },
		{ kind: 'newline', text: '\n', offset: 15 },
		{ kind: 'directive', text: '#Else', offset: 16 },
		{ kind: 'newline', text: '\r\n', offset: 21 },
		{ kind: 'word', text: 'B', offset: 23 },
		{ kind: 'newline', text: '\n', offset: 24 },
		{ kind: 'directive', text: '#End If', offset: 25 }
	]);
});

test('unsupported branch header shapes retain hash and component fallback', () => {
	for (const source of [
		'#Ifx',
		'#Ifé',
		'#If\u0301',
		'#If\u200C',
		'#If１',
		'#If_',
		'#If(True)',
		'#If?',
		'#If#',
		'#ElseIfx',
		'#ElseIfé',
		'#ElseIf(True)',
		'#Elsewhere',
		'#Else_',
		'#Else:',
		'#EndIf',
		'#End Else',
		'#End ElseIf',
		'#End\uFEFFIf',
		'#End\vIf',
		'#End\fIf',
		'#\u200BIf',
		'#\u0085Else',
		'#UnknownDirective'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('branch headers require physical line starts and remain opaque in literals and comments', () => {
	for (const header of ['#If', '#ElseIf', '#Else', '#End If']) {
		for (const prefix of ['x ', ': ', '. ', '!\t', '[名] ', ' \uFEFF', '\u200B', '\v']) {
			assert.ok(tokenize(prefix + header).every((token) => token.kind !== 'directive'));
		}
		for (const [source, kind] of [
			['"' + header + '"', 'string'],
			['\u201C' + header + '\u201D', 'string'],
			["'" + header, 'comment'],
			['\u2018' + header, 'comment'],
			['REM ' + header, 'comment']
		] as const) {
			assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
		}
	}
});

test('conditional branch headers preserve incomplete condition and continuation recovery', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const header of ['#If', '#ElseIf', '#Else', '#End If']) {
			for (const tail of [' x =', ' "open', " _ 'text"]) {
				assert.deepEqual(tokenize(header + tail + newline + '#End If'), [
					{ kind: 'directive', text: header, offset: 0 },
					...tokenize(tail + newline).map((token) => ({ ...token, offset: token.offset + header.length })),
					{ kind: 'directive', text: '#End If', offset: header.length + tail.length + newline.length }
				]);
			}
		}
	}
});

test('external source headers retain casing and supported keyword boundaries', () => {
	for (const keyword of ['ExternalSource', 'externalsource', 'eXtErNaLsOuRcE', 'End ExternalSource', 'eNd\u2003EXTERNALSOURCE']) {
		for (const afterHash of ['', ' ', '\t', '\u00A0\u2003']) {
			const header = '#' + afterHash + keyword;
			for (const tail of ['', ' ', '\t', '\r\n', '\r', '\n', '\u2028', '\u2029', "'text", '\u2018text', '\u2019text', '"text"', '\u201Ctext\u201D']) {
				assert.deepEqual(tokenize(header + tail), [{ kind: 'directive', text: header, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + header.length }))]);
			}
		}
	}
});

test('external source headers preserve parentheses, mapping arguments and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('#ExternalSource("😀", 30)\r\n#End ExternalSource'), [
		{ kind: 'directive', text: '#ExternalSource', offset: 0 },
		{ kind: 'other', text: '(', offset: 15 },
		{ kind: 'string', text: '"😀"', offset: 16 },
		{ kind: 'other', text: ',', offset: 20 },
		{ kind: 'whitespace', text: ' ', offset: 21 },
		{ kind: 'number', text: '30', offset: 22 },
		{ kind: 'other', text: ')', offset: 24 },
		{ kind: 'newline', text: '\r\n', offset: 25 },
		{ kind: 'directive', text: '#End ExternalSource', offset: 27 }
	]);
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		const header = '#' + space + 'End' + space + 'ExternalSource';
		assert.deepEqual(tokenize(space + header), [
			{ kind: 'whitespace', text: space, offset: 0 },
			{ kind: 'directive', text: header, offset: 1 }
		]);
	}
});

test('unsupported external source header forms retain hash and component tokens', () => {
	for (const source of [
		'#External',
		'#ExternalSources',
		'#ExternalSourceé',
		'#ExternalSource\u0301',
		'#ExternalSource\u200C',
		'#ExternalSource１',
		'#ExternalSource_',
		'#ExternalSource?',
		'#ExternalSource:',
		'#ExternalSource#',
		'#ExternalSource)',
		'#ExternalSource,',
		'#EndExternalSource',
		'#End ExternalSource(',
		'#End\uFEFFExternalSource',
		'#End\vExternalSource',
		'#End\fExternalSource',
		'#\u200BExternalSource',
		'#\u0085ExternalSource',
		'#UnknownDirective',
		'#End ExternalChecksum'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('external source headers require physical line starts and stay opaque in literals and comments', () => {
	for (const header of ['#ExternalSource', '#End ExternalSource']) {
		for (const prefix of ['x ', ': ', '. ', '!\t', '[名] ', ' \uFEFF', '\u200B', '\v']) {
			assert.ok(tokenize(prefix + header).every((token) => token.kind !== 'directive'));
		}
		for (const [source, kind] of [
			['"' + header + '"', 'string'],
			['\u201C' + header + '\u201D', 'string'],
			["'" + header, 'comment'],
			['\u2018' + header, 'comment'],
			['REM ' + header, 'comment']
		] as const) {
			assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
		}
	}
});

test('external source headers preserve incomplete arguments and physical newline recovery', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const tail of ['(', '("open', '("x",', '("x", 001_000)', '("x", _ \'later']) {
			const header = '#ExternalSource';
			assert.deepEqual(tokenize(header + tail + newline + '#End ExternalSource'), [
				{ kind: 'directive', text: header, offset: 0 },
				...tokenize(tail + newline).map((token) => ({ ...token, offset: token.offset + header.length })),
				{ kind: 'directive', text: '#End ExternalSource', offset: header.length + tail.length + newline.length }
			]);
		}
	}
});

test('external source parenthesis boundaries do not extend other directive headers', () => {
	for (const header of ['#Region', '#End Region', '#Const', '#If', '#ElseIf', '#Else', '#End If']) {
		assert.ok(tokenize(header + '(').every((token) => token.kind !== 'directive'));
	}
});

test('external checksum headers retain casing and supported boundaries', () => {
	for (const keyword of ['ExternalChecksum', 'externalchecksum', 'eXtErNaLcHeCkSuM']) {
		for (const afterHash of ['', ' ', '\t', '\u00A0\u2003']) {
			const header = '#' + afterHash + keyword;
			for (const tail of ['', ' ', '\t', '\r\n', '\r', '\n', '\u2028', '\u2029', "'text", '\u2018text', '\u2019text', '"text"', '\u201Ctext\u201D', '("x", "id", "00")']) {
				assert.deepEqual(tokenize(header + tail), [{ kind: 'directive', text: header, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + header.length }))]);
			}
		}
	}
});

test('external checksum headers accept every Zs separator and tabs', () => {
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		const header = '#' + space + 'ExternalChecksum';
		assert.deepEqual(tokenize(space + header), [
			{ kind: 'whitespace', text: space, offset: 0 },
			{ kind: 'directive', text: header, offset: 1 }
		]);
	}
});

test('external checksum argument tokens preserve raw strings and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('#ExternalChecksum("😀", "id", "00aF")\u2019x\r\n'), [
		{ kind: 'directive', text: '#ExternalChecksum', offset: 0 },
		{ kind: 'other', text: '(', offset: 17 },
		{ kind: 'string', text: '"😀"', offset: 18 },
		{ kind: 'other', text: ',', offset: 22 },
		{ kind: 'whitespace', text: ' ', offset: 23 },
		{ kind: 'string', text: '"id"', offset: 24 },
		{ kind: 'other', text: ',', offset: 28 },
		{ kind: 'whitespace', text: ' ', offset: 29 },
		{ kind: 'string', text: '"00aF"', offset: 30 },
		{ kind: 'other', text: ')', offset: 36 },
		{ kind: 'comment', text: '\u2019x', offset: 37 },
		{ kind: 'newline', text: '\r\n', offset: 39 }
	]);
});

test('unsupported external checksum prefixes and closing forms retain fallback', () => {
	for (const source of [
		'#ExternalCheck',
		'#ExternalChecksums',
		'#ExternalChecksumé',
		'#ExternalChecksum\u0301',
		'#ExternalChecksum\u200C',
		'#ExternalChecksum１',
		'#ExternalChecksum_',
		'#ExternalChecksum?',
		'#ExternalChecksum:',
		'#ExternalChecksum#',
		'#ExternalChecksum)',
		'#ExternalChecksum,',
		'#End ExternalChecksum',
		'#EndExternalChecksum',
		'#\uFEFFExternalChecksum',
		'#\u200BExternalChecksum',
		'#\u0085ExternalChecksum',
		'#\vExternalChecksum',
		'#\fExternalChecksum',
		'#UnknownDirective'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('external checksum headers require physical line starts and stay opaque in literals and comments', () => {
	for (const prefix of ['x ', ': ', '. ', '!\t', '[名] ', ' \uFEFF', '\u200B', '\v']) {
		assert.ok(tokenize(prefix + '#ExternalChecksum').every((token) => token.kind !== 'directive'));
	}
	for (const [source, kind] of [
		['"#ExternalChecksum"', 'string'],
		['\u201C#ExternalChecksum\u201D', 'string'],
		["'#ExternalChecksum", 'comment'],
		['\u2018#ExternalChecksum', 'comment'],
		['REM #ExternalChecksum', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('external checksum headers preserve incomplete and continued argument recovery', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const tail of ['(', '("open', '("x",', '("x", "id", "odd")', '("x", _ \'later']) {
			const header = '#ExternalChecksum';
			assert.deepEqual(tokenize(header + tail + newline + '#ExternalChecksum'), [
				{ kind: 'directive', text: header, offset: 0 },
				...tokenize(tail + newline).map((token) => ({ ...token, offset: token.offset + header.length })),
				{ kind: 'directive', text: header, offset: header.length + tail.length + newline.length }
			]);
		}
	}
});

test('warning directive headers preserve casing and supported boundaries', () => {
	for (const keyword of ['Enable Warning', 'enable warning', 'eNaBlE\u2003WaRnInG', 'Disable Warning', 'DISABLE\tWARNING']) {
		for (const afterHash of ['', ' ', '\t', '\u00A0\u2003']) {
			const header = '#' + afterHash + keyword;
			for (const tail of ['', ' ', '\t', '\r\n', '\r', '\n', '\u2028', '\u2029', "'text", '\u2018text', '\u2019text', '"text"', '\u201Ctext\u201D', ' BC42024, BC42356']) {
				assert.deepEqual(tokenize(header + tail), [{ kind: 'directive', text: header, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + header.length }))]);
			}
		}
	}
});

test('warning directive headers accept every Zs separator and tab', () => {
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		for (const action of ['Enable', 'Disable']) {
			const header = '#' + space + action + space + 'Warning';
			assert.deepEqual(tokenize(space + header), [
				{ kind: 'whitespace', text: space, offset: 0 },
				{ kind: 'directive', text: header, offset: 1 }
			]);
		}
	}
});

test('warning directive code lists and comments preserve exact UTF-16 offsets', () => {
	assert.deepEqual(tokenize('#Disable Warning BC42024, BC42356\u2019😀\r\n#Enable Warning'), [
		{ kind: 'directive', text: '#Disable Warning', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 16 },
		{ kind: 'word', text: 'BC42024', offset: 17 },
		{ kind: 'other', text: ',', offset: 24 },
		{ kind: 'whitespace', text: ' ', offset: 25 },
		{ kind: 'word', text: 'BC42356', offset: 26 },
		{ kind: 'comment', text: '\u2019😀', offset: 33 },
		{ kind: 'newline', text: '\r\n', offset: 36 },
		{ kind: 'directive', text: '#Enable Warning', offset: 38 }
	]);
});

test('unsupported warning directive shapes retain hash and component fallback', () => {
	for (const source of [
		'#Enable',
		'#Disable',
		'#Enable Warn',
		'#EnableWarning',
		'#DisableWarnings',
		'#Enable Region',
		'#End Enable Warning',
		'#End Disable Warning',
		'#Enable Warningé',
		'#Enable Warning\u0301',
		'#Enable Warning\u200C',
		'#Enable Warning１',
		'#Enable Warning_',
		'#Enable Warning(',
		'#Disable Warning,',
		'#Disable Warning:',
		'#Enable\uFEFFWarning',
		'#Disable\u200BWarning',
		'#Enable\u0085Warning',
		'#Enable\vWarning',
		'#Disable\fWarning',
		'#\uFEFFEnable Warning',
		'#UnknownDirective'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('warning headers require physical line starts and remain opaque in literals and comments', () => {
	for (const header of ['#Enable Warning', '#Disable Warning']) {
		for (const prefix of ['x ', ': ', '. ', '!\t', '[名] ', ' \uFEFF', '\u200B', '\v']) {
			assert.ok(tokenize(prefix + header).every((token) => token.kind !== 'directive'));
		}
		for (const [source, kind] of [
			['"' + header + '"', 'string'],
			['\u201C' + header + '\u201D', 'string'],
			["'" + header, 'comment'],
			['\u2018' + header, 'comment'],
			['REM ' + header, 'comment']
		] as const) {
			assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
		}
	}
});

test('warning directives preserve incomplete lists and continuation recovery', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const header of ['#Enable Warning', '#Disable Warning']) {
			for (const tail of [' BC42024,', ' "open', " BC42024, _ 'later"]) {
				assert.deepEqual(tokenize(header + tail + newline + '#Enable Warning'), [
					{ kind: 'directive', text: header, offset: 0 },
					...tokenize(tail + newline).map((token) => ({ ...token, offset: token.offset + header.length })),
					{ kind: 'directive', text: '#Enable Warning', offset: header.length + tail.length + newline.length }
				]);
			}
		}
	}
});

test('initial BOM permits every supported directive header with exact offsets', () => {
	for (const header of [
		'#Region',
		'#End Region',
		'#Const',
		'#If',
		'#ElseIf',
		'#Else',
		'#End If',
		'#ExternalSource',
		'#End ExternalSource',
		'#ExternalChecksum',
		'#Enable Warning',
		'#Disable Warning'
	]) {
		for (const indent of ['', ' ', '\t', '\u00A0\u2003\t']) {
			assert.deepEqual(tokenize('\uFEFF' + indent + header), [
				{ kind: 'other', text: '\uFEFF', offset: 0 },
				...(indent === '' ? [] : [{ kind: 'whitespace', text: indent, offset: 1 }]),
				{ kind: 'directive', text: header, offset: 1 + indent.length }
			]);
		}
	}
});

test('initial BOM before Unicode indentation preserves titles, comments and newline offsets', () => {
	assert.deepEqual(tokenize('\uFEFF\u2003#Region "😀"\u2019x\r\n#End Region'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'whitespace', text: '\u2003', offset: 1 },
		{ kind: 'directive', text: '#Region', offset: 2 },
		{ kind: 'whitespace', text: ' ', offset: 9 },
		{ kind: 'string', text: '"😀"', offset: 10 },
		{ kind: 'comment', text: '\u2019x', offset: 14 },
		{ kind: 'newline', text: '\r\n', offset: 16 },
		{ kind: 'directive', text: '#End Region', offset: 18 }
	]);
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		assert.deepEqual(tokenize('\uFEFF' + space + '#If'), [
			{ kind: 'other', text: '\uFEFF', offset: 0 },
			{ kind: 'whitespace', text: space, offset: 1 },
			{ kind: 'directive', text: '#If', offset: 2 }
		]);
	}
});

test('misplaced or repeated BOMs do not establish a directive line start', () => {
	for (const prefix of [' \uFEFF', '\t\uFEFF ', '\uFEFF\uFEFF', '\uFEFF \uFEFF ', '\n\uFEFF', '\r\n \uFEFF', '\u2028\uFEFF', 'x\uFEFF', '\uFEFFx ', '\uFEFF\u200B', '\uFEFF\v']) {
		const source = prefix + '#Region "title"';
		assert.ok(
			tokenize(source).every((token) => token.kind !== 'directive'),
			source
		);
	}
});

test('initial BOM does not widen directive keyword or punctuation boundaries', () => {
	for (const source of ['#UnknownDirective', '#Ifx', '#If(True)', '#EndIf', '#End Const', '#EnableWarning', '#Enable Warning(', '#Regioné', '#\uFEFFConst', '#End ExternalChecksum']) {
		assert.deepEqual(tokenize('\uFEFF' + source), [{ kind: 'other', text: '\uFEFF', offset: 0 }, ...tokenize(source).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
	for (const source of ['#ExternalSource("x", 1)', '#ExternalChecksum("x", "id", "00")']) {
		assert.deepEqual(tokenize('\uFEFF' + source), [{ kind: 'other', text: '\uFEFF', offset: 0 }, ...tokenize(source).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('BOM contents in words, strings and comments retain existing tokens', () => {
	for (const [source, kind] of [
		['a\uFEFFb', 'word'],
		['"\uFEFF#Region"', 'string'],
		['\u201C\uFEFF#If\u201D', 'string'],
		["'\uFEFF#Const", 'comment'],
		['REM \uFEFF#Enable Warning', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('\uFEFFREM x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'comment', text: 'REM x', offset: 1 }
	]);
});

test('initial BOM preserves directive recovery across every physical line terminator', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const source of ['#Region "open', '#Const x =', "#If _ 'later"]) {
			assert.deepEqual(tokenize('\uFEFF' + source + newline + '#End If'), [
				{ kind: 'other', text: '\uFEFF', offset: 0 },
				...tokenize(source + newline + '#End If').map((token) => ({ ...token, offset: token.offset + 1 }))
			]);
		}
	}
});

test('combined literals retain date/time spelling and separator whitespace', () => {
	for (const date of ['1/2/2026', '001-002-0001', '99/00/00']) {
		for (const time of ['0:0', '23:59:59', '01:02:03 pM', '1AM', '01\tam']) {
			for (const separator of [' ', '\t', ' \t  ']) {
				const source = `# ${date}${separator}${time}\t#`;
				assert.deepEqual(tokenize(source), [{ kind: 'date', text: source, offset: 0 }]);
			}
		}
	}
});

test('combined literals require complete supported date and time components', () => {
	for (const source of [
		'#1/2/2026T12:30#',
		'#1/2/2026 12#',
		'#1/2/2026 12:#',
		'#1/2/2026 12:30:#',
		'#1/2/2026 12:30:45:01#',
		'#1/2/2026 12:30',
		'#1/2/2026 1AM',
		'#1/2/2026 1AMtext#',
		'#1/2/2026 1A M#',
		'#1/2/2026 12:30.5#',
		'#1/2/2026 12:30Z#',
		'#1/2-2026 12:30#',
		'#1/2/ 2026 12:30#',
		'#1_0/2/2026 12:30#',
		'#1/2/2026 １２:30#',
		'#1/2/2026 12 :30#',
		'#1/2/2026 12: 30#',
		'#1/2/2026 12:30 1/2/2026#',
		'#12:30 1/2/2026#'
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: 1 + token.offset }))]);
		assert.ok(tokenize(source).every((token) => token.kind !== 'date'));
	}
});

test('combined candidates never absorb physical or Unicode line breaks', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const source of ['#1/2/2026' + newline + '12:30#', '#1/2/2026 12:' + newline + '30#', '#1/2/2026 12:30' + newline + 'PM#', '#1/2/2026 1PM' + newline + '#']) {
			assert.ok(tokenize(source).every((token) => token.kind !== 'date'));
			assert.equal(
				tokenize(source)
					.map((token) => token.text)
					.join(''),
				source
			);
		}
	}
	assert.deepEqual(tokenize('#\r\n#1/2/2026 1AM#'), [
		{ kind: 'other', text: '#', offset: 0 },
		{ kind: 'newline', text: '\r\n', offset: 1 },
		{ kind: 'date', text: '#1/2/2026 1AM#', offset: 3 }
	]);
});

test('combined literals preserve UTF-16 offsets and neighboring token boundaries', () => {
	assert.deepEqual(tokenize('"😀" #1/2/2026 1AM##2PM# 42#'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'date', text: '#1/2/2026 1AM#', offset: 5 },
		{ kind: 'date', text: '#2PM#', offset: 19 },
		{ kind: 'whitespace', text: ' ', offset: 24 },
		{ kind: 'number', text: '42#', offset: 25 }
	]);
});

test('combined closing hashes delimit punctuation and identifiers', () => {
	for (const tail of [' ', '\t', '.', '(', ')', ',', ':', '+', '&', 'name', 'é', "'x"]) {
		const literal = '#1/2/2026 12:30#';
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'date', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: literal.length + token.offset }))]);
	}
});

test('combined date/time contents remain opaque in strings and comments', () => {
	for (const [source, kind] of [
		['"#1/2/2026 12:30#"', 'string'],
		["'#1/2/2026 12:30#", 'comment'],
		['REM #1/2/2026 1AM#', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('Unicode letter and letter-number starts form word tokens', () => {
	for (const source of ['café', '日本語', 'Δείγμα', 'имя', 'ǅname', 'ʰname', 'Ⅻname', '\u{10400}name', '\u{20000}名']) {
		assert.deepEqual(tokenize(source), [{ kind: 'word', text: source, offset: 0 }]);
	}
});

test('Unicode word continuations preserve digits, marks, connectors and formatting', () => {
	for (const source of ['a２٣', 'a\u{1D7CE}', 'e\u0301', 'क\u093E', 'a\u200Cb', 'a\uFEFFb', 'a\u{E0001}b', 'a‿b', '‿name', '_日本語', '_\u0301', '_', '‿']) {
		assert.deepEqual(tokenize(source), [{ kind: 'word', text: source, offset: 0 }]);
	}
});

test('Unicode word grouping retains normalization and casing exactly', () => {
	assert.deepEqual(tokenize('é e\u0301 É'), [
		{ kind: 'word', text: 'é', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 1 },
		{ kind: 'word', text: 'e\u0301', offset: 2 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'word', text: 'É', offset: 5 }
	]);
});

test('Unicode word scanning preserves UTF-16 offsets and punctuation', () => {
	assert.deepEqual(tokenize('"😀" \u{10400}２.名\r\n_café'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'word', text: '\u{10400}２', offset: 5 },
		{ kind: 'other', text: '.', offset: 8 },
		{ kind: 'word', text: '名', offset: 9 },
		{ kind: 'newline', text: '\r\n', offset: 10 },
		{ kind: 'word', text: '_café', offset: 12 }
	]);
});

test('non-start Unicode categories and unsupported symbols retain fallback', () => {
	for (const prefix of ['\u0301', '\u093E', '\u200C', '\uFEFF', '２', '٣', '²', '\u20DD', '😀', '\uD800', '\uDC00']) {
		assert.deepEqual(tokenize(prefix + 'name'), [...prefix.split('').map((text, offset) => ({ kind: 'other', text, offset })), { kind: 'word', text: 'name', offset: prefix.length }]);
	}
	assert.deepEqual(tokenize('a😀b'), [
		{ kind: 'word', text: 'a', offset: 0 },
		{ kind: 'other', text: '\uD83D', offset: 1 },
		{ kind: 'other', text: '\uDE00', offset: 2 },
		{ kind: 'word', text: 'b', offset: 3 }
	]);
});

test('Unicode continuation text prevents REM identifiers becoming comments', () => {
	for (const source of ['REMé', 'REM\u0301', 'REM２', 'REM\u200C', 'REM\u{10400}']) {
		assert.deepEqual(tokenize(source), [{ kind: 'word', text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('名 REM café'), [
		{ kind: 'word', text: '名', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 1 },
		{ kind: 'comment', text: 'REM café', offset: 2 }
	]);
});

test('Unicode bracketed names include brackets with exact UTF-16 offsets', () => {
	assert.deepEqual(tokenize('[café] [\u{10400}名]'), [
		{ kind: 'bracketedIdentifier', text: '[café]', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 6 },
		{ kind: 'bracketedIdentifier', text: '[\u{10400}名]', offset: 7 }
	]);
});

test('Unicode bracketed names accept identifier character categories without normalization', () => {
	for (const name of ['日本語', 'Δείγμα', 'ǅname', 'ʰname', 'Ⅻname', 'É', 'e\u0301', 'क\u093E', 'a２٣', 'a\u{1D7CE}', 'a\u200Cb', 'a\u{E0001}b', '\u{20000}', 'a‿b']) {
		const source = `[${name}]`;
		assert.deepEqual(tokenize(source), [{ kind: 'bracketedIdentifier', text: source, offset: 0 }]);
	}
});

test('bracketed Unicode connectors require another identifier character', () => {
	for (const name of ['_名', '‿名', '‿_', '‿\u0301', '_\u{10400}', '‿\u{1D7CE}']) {
		const source = `[${name}]`;
		assert.deepEqual(tokenize(source), [{ kind: 'bracketedIdentifier', text: source, offset: 0 }]);
	}
	for (const name of ['_', '‿']) {
		assert.deepEqual(tokenize(`[${name}]`), [
			{ kind: 'other', text: '[', offset: 0 },
			{ kind: 'word', text: name, offset: 1 },
			{ kind: 'other', text: ']', offset: 2 }
		]);
	}
});

test('unsupported Unicode bracketed candidates retain fallback components', () => {
	for (const source of ['[２name]', '[\u0301name]', '[\u200Cname]', '[\uFEFFname]', '[😀]', '[\uD800]', '[\uDC00]', '[a😀b]', '[a\u20DD]', '[日本 語]', '[名\u00A0]', '[名$]', '[名']) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '[', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: 1 + token.offset }))]);
	}
});

test('incomplete Unicode bracketed names recover before the next line', () => {
	for (const newline of ['\r\n', '\r', '\n']) {
		assert.deepEqual(tokenize('[名' + newline + '[\u{10400}]'), [
			{ kind: 'other', text: '[', offset: 0 },
			{ kind: 'word', text: '名', offset: 1 },
			{ kind: 'newline', text: newline, offset: 2 },
			{ kind: 'bracketedIdentifier', text: '[\u{10400}]', offset: 2 + newline.length }
		]);
	}
	for (const newline of ['\u2028', '\u2029']) {
		assert.ok(tokenize('[名' + newline + ']').every((token) => token.kind !== 'bracketedIdentifier'));
	}
});

test('Unicode bracketed tokens retain member, suffix and extra-bracket boundaries', () => {
	assert.deepEqual(tokenize('"😀" [名].[é]]$'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'bracketedIdentifier', text: '[名]', offset: 5 },
		{ kind: 'other', text: '.', offset: 8 },
		{ kind: 'bracketedIdentifier', text: '[é]', offset: 9 },
		{ kind: 'other', text: ']', offset: 12 },
		{ kind: 'other', text: '$', offset: 13 }
	]);
	assert.deepEqual(tokenize('[名][é]'), [
		{ kind: 'bracketedIdentifier', text: '[名]', offset: 0 },
		{ kind: 'bracketedIdentifier', text: '[é]', offset: 3 }
	]);
});

test('Unicode brackets stay opaque inside strings and comments', () => {
	for (const [source, kind] of [
		['"[名] [é]"', 'string'],
		["'[名] [é]", 'comment'],
		['REM [名] [é]', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('Unicode contents stay opaque in recognized literals and comments', () => {
	for (const [source, kind] of [
		['"café e\u0301 \u{10400}"', 'string'],
		['"é"c', 'character'],
		["'café e\u0301 \u{10400}", 'comment'],
		['REM café e\u0301 \u{10400}', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('Unicode words leave numeric suffix boundaries conservative', () => {
	assert.deepEqual(tokenize('42Fé 1.25D名'), [
		{ kind: 'number', text: '42', offset: 0 },
		{ kind: 'word', text: 'Fé', offset: 2 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'number', text: '1.25', offset: 5 },
		{ kind: 'word', text: 'D名', offset: 9 }
	]);
});

test('Unicode space separators and tabs form whitespace tokens', () => {
	for (const source of [
		' ',
		'\t',
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \t\u00A0\u2003\u3000\t '
	]) {
		assert.deepEqual(tokenize(source), [{ kind: 'whitespace', text: source, offset: 0 }]);
	}
});

test('Unicode whitespace preserves UTF-16 offsets and CRLF/CR/LF boundaries', () => {
	assert.deepEqual(tokenize('"😀"\u00A0 \t名\u2003\r\n\u3000\r\u202F\n'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: '\u00A0 \t', offset: 4 },
		{ kind: 'word', text: '名', offset: 7 },
		{ kind: 'whitespace', text: '\u2003', offset: 8 },
		{ kind: 'newline', text: '\r\n', offset: 9 },
		{ kind: 'whitespace', text: '\u3000', offset: 11 },
		{ kind: 'newline', text: '\r', offset: 12 },
		{ kind: 'whitespace', text: '\u202F', offset: 13 },
		{ kind: 'newline', text: '\n', offset: 14 }
	]);
});

test('non-space Unicode characters and controls keep fallback tokens', () => {
	for (const source of ['\uFEFF', '\u200B', '\u180E', '\u0085', '\v', '\f', '\u0000']) {
		assert.deepEqual(tokenize('\u00A0' + source + '\u2003'), [
			{ kind: 'whitespace', text: '\u00A0', offset: 0 },
			{ kind: 'other', text: source, offset: 1 },
			{ kind: 'whitespace', text: '\u2003', offset: 2 }
		]);
	}
});

test('Unicode spaces remain opaque in literals and comments', () => {
	for (const [source, kind] of [
		['"\u00A0\u2003"', 'string'],
		['"\u00A0"c', 'character'],
		["'\u00A0\u2003", 'comment'],
		['REM \u00A0\u2003', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('Unicode whitespace separates REM from code and comment contents', () => {
	for (const space of ['\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000', ' \u2003\t']) {
		for (const prefix of ['', space, 'x' + space, ':' + space]) {
			const comment = 'ReM' + space + '"😀" [名] : _';
			assert.deepEqual(tokenize(prefix + comment), [...tokenize(prefix), { kind: 'comment', text: comment, offset: prefix.length }]);
		}
	}
});

test('Unicode REM spacing preserves UTF-16 offsets and line recovery', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		assert.deepEqual(tokenize('"😀"\u00A0REM\u2003x _' + newline + 'Next'), [
			{ kind: 'string', text: '"😀"', offset: 0 },
			{ kind: 'whitespace', text: '\u00A0', offset: 4 },
			{ kind: 'comment', text: 'REM\u2003x _', offset: 5 },
			{ kind: 'newline', text: newline, offset: 12 },
			{ kind: 'word', text: 'Next', offset: 12 + newline.length }
		]);
	}
});

test('Unicode REM spacing retains member-access and identifier exclusions', () => {
	for (const source of [
		'obj.\u00A0 REM text',
		'obj!\u2003REM text',
		'obj\u00A0.\u3000REM\u2003text',
		'REMé\u00A0text',
		'REM\u0301\u00A0text',
		'REM\u200C\u00A0text',
		'[REM]\u00A0text',
		'REM:\u00A0text',
		' \uFEFFREM\u00A0text',
		'\u200BREM\u00A0text',
		'REM\u0085text',
		'REM\vtext',
		'REM\ftext'
	]) {
		assert.ok(tokenize(source).every((token) => token.kind !== 'comment'));
	}
});

test('Unicode-separated REM text stays opaque inside strings and comments', () => {
	for (const [source, kind] of [
		['"REM\u00A0text"', 'string'],
		["'REM\u2003text", 'comment'],
		['REM\u3000REM\u00A0text', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('literal suffixes attach before Unicode spaces with exact offsets', () => {
	assert.deepEqual(tokenize('42F\u00A0"a"C\u2003'), [
		{ kind: 'number', text: '42F', offset: 0 },
		{ kind: 'whitespace', text: '\u00A0', offset: 3 },
		{ kind: 'character', text: '"a"C', offset: 4 },
		{ kind: 'whitespace', text: '\u2003', offset: 8 }
	]);
});

test('Unicode suffix boundaries cover supported numeric and character spellings', () => {
	for (const space of ['\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000', ' \u2003\t']) {
		for (const suffix of ['S', 'i', 'L', 'uS', 'Ui', 'ul', '%', '&']) {
			for (const digits of ['001_234', '&H_FF', '&B_10', '&O_07']) {
				const literal = digits + suffix;
				assert.deepEqual(tokenize(literal + space), [
					{ kind: 'number', text: literal, offset: 0 },
					{ kind: 'whitespace', text: space, offset: literal.length }
				]);
			}
		}
		for (const suffix of ['D', 'd', 'F', 'f', 'R', 'r', '@', '!', '#']) {
			for (const digits of ['42', '1.25', '.5', '1_0.25e-0_2']) {
				const literal = digits + suffix;
				assert.deepEqual(tokenize(literal + space), [
					{ kind: 'number', text: literal, offset: 0 },
					{ kind: 'whitespace', text: space, offset: literal.length }
				]);
			}
		}
		for (const literal of ['"a"c', '"é"C', '""""c']) {
			assert.deepEqual(tokenize(literal + space), [
				{ kind: 'character', text: literal, offset: 0 },
				{ kind: 'whitespace', text: space, offset: literal.length }
			]);
		}
	}
});

test('Unicode suffix whitespace preserves signs, UTF-16 offsets and newline boundaries', () => {
	assert.deepEqual(tokenize('"😀" -42UL\u00A0\r\n"é"c\u3000REM x'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '42UL', offset: 6 },
		{ kind: 'whitespace', text: '\u00A0', offset: 10 },
		{ kind: 'newline', text: '\r\n', offset: 11 },
		{ kind: 'character', text: '"é"c', offset: 13 },
		{ kind: 'whitespace', text: '\u3000', offset: 17 },
		{ kind: 'comment', text: 'REM x', offset: 18 }
	]);
});

test('excluded controls and Unicode identifier continuations do not become suffix boundaries', () => {
	for (const boundary of ['\uFEFF', '\u200B', '\u0085', '\v', '\f', 'é', '\u0301', '２']) {
		for (const [prefix, tail] of [
			['42', 'F'],
			['1.25', 'D'],
			['"a"', 'c']
		] as const) {
			const source = prefix + tail + boundary;
			assert.deepEqual(tokenize(source), [
				{ kind: prefix.startsWith('"') ? 'string' : 'number', text: prefix, offset: 0 },
				...tokenize(tail + boundary).map((token) => ({ ...token, offset: prefix.length + token.offset }))
			]);
		}
	}
});

test('date and time literals accept Zs spaces at every whitespace position', () => {
	for (const space of [
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \u2003\t\u00A0 '
	]) {
		for (const content of [
			'01/02/2026',
			'01-02-2026',
			'12:30',
			`01:02:03${space}pM`,
			`1${space}AM`,
			`01/02/2026${space}12:30`,
			`01-02-2026${space}01:02:03${space}aM`,
			`1/2/2026${space}1${space}PM`
		]) {
			const source = `#${space}${content}${space}#`;
			assert.deepEqual(tokenize(source), [{ kind: 'date', text: source, offset: 0 }]);
		}
	}
});

test('Unicode date padding preserves UTF-16 offsets and adjacent tokens', () => {
	assert.deepEqual(tokenize('"😀"#\u00A01\u2003PM\u3000#名\r\n#12:30\u202F#'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'date', text: '#\u00A01\u2003PM\u3000#', offset: 4 },
		{ kind: 'word', text: '名', offset: 12 },
		{ kind: 'newline', text: '\r\n', offset: 13 },
		{ kind: 'date', text: '#12:30\u202F#', offset: 15 }
	]);
});

test('date whitespace excludes controls, formatting characters and line terminators', () => {
	for (const separator of ['\uFEFF', '\u200B', '\u0085', '\v', '\f', '\r', '\n', '\r\n', '\u2028', '\u2029']) {
		for (const content of [`${separator}1/2/2026`, `1/2/2026${separator}`, `1/2/2026${separator}12:30`, `12:30${separator}PM`, `1${separator}AM`, `12:30${separator}`]) {
			const source = `#\u00A0${content}\u2003#`;
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '#', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
			assert.ok(tokenize(source).every((token) => token.kind !== 'date'));
		}
	}
});

test('Unicode date whitespace does not permit spacing around component punctuation', () => {
	for (const content of [
		'1\u00A0/2/2026',
		'1/\u20032/2026',
		'1/2\u3000/2026',
		'1-2-\u202F2026',
		'12\u00A0:30',
		'12:\u200330',
		'12:30\u3000:45',
		'12:30:\u202F45',
		'1\u00A0A\u2003M',
		'1/2/2026\u00A012:\u200330'
	]) {
		assert.ok(tokenize(`#${content}#`).every((token) => token.kind !== 'date'));
	}
});

test('Unicode date contents stay opaque in strings and comments', () => {
	for (const [source, kind] of [
		['"#\u00A01/2/2026\u200312:30\u3000#"', 'string'],
		["'#1\u00A0PM#", 'comment'],
		['REM\u2003#\u300012:30\u202F#', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('Unicode spaces inside literals do not extend bracketed names', () => {
	assert.deepEqual(tokenize('[名\u00A0]'), [
		{ kind: 'other', text: '[', offset: 0 },
		{ kind: 'word', text: '名', offset: 1 },
		{ kind: 'whitespace', text: '\u00A0', offset: 2 },
		{ kind: 'other', text: ']', offset: 3 }
	]);
});

test('Unicode line terminators remain individual tokens alongside CRLF', () => {
	assert.deepEqual(tokenize('\r\n\u2028\u2029\r\u2028\n'), [
		{ kind: 'newline', text: '\r\n', offset: 0 },
		{ kind: 'newline', text: '\u2028', offset: 2 },
		{ kind: 'newline', text: '\u2029', offset: 3 },
		{ kind: 'newline', text: '\r', offset: 4 },
		{ kind: 'newline', text: '\u2028', offset: 5 },
		{ kind: 'newline', text: '\n', offset: 6 }
	]);
});

test('strings stop before Unicode line terminators and resume on the next line', () => {
	for (const newline of ['\u2028', '\u2029']) {
		assert.deepEqual(tokenize('"a""b' + newline + '"c"C'), [
			{ kind: 'string', text: '"a""b', offset: 0 },
			{ kind: 'newline', text: newline, offset: 5 },
			{ kind: 'character', text: '"c"C', offset: 6 }
		]);
		assert.deepEqual(tokenize('"' + newline + '"c'), [
			{ kind: 'string', text: '"', offset: 0 },
			{ kind: 'newline', text: newline, offset: 1 },
			{ kind: 'string', text: '"c', offset: 2 }
		]);
	}
});

test('apostrophe and REM comments end at Unicode line terminators', () => {
	for (const newline of ['\u2028', '\u2029']) {
		for (const comment of ["'text _", 'REM text _', 'REM']) {
			assert.deepEqual(tokenize(comment + newline + 'Next'), [
				{ kind: 'comment', text: comment, offset: 0 },
				{ kind: 'newline', text: newline, offset: comment.length },
				{ kind: 'word', text: 'Next', offset: comment.length + 1 }
			]);
		}
		assert.deepEqual(tokenize('obj.' + newline + 'REM text'), [
			{ kind: 'word', text: 'obj', offset: 0 },
			{ kind: 'other', text: '.', offset: 3 },
			{ kind: 'newline', text: newline, offset: 4 },
			{ kind: 'comment', text: 'REM text', offset: 5 }
		]);
	}
});

test('literal suffixes accept Unicode line terminators as boundaries', () => {
	for (const newline of ['\u2028', '\u2029']) {
		for (const literal of ['42UL', '&HFFS', '&B10I', '&O7&', '1.25e-2F', '.5@', '42#', '"a"c']) {
			assert.deepEqual(tokenize(literal + newline + 'x'), [
				{ kind: literal.startsWith('"') ? 'character' : 'number', text: literal, offset: 0 },
				{ kind: 'newline', text: newline, offset: literal.length },
				{ kind: 'word', text: 'x', offset: literal.length + 1 }
			]);
		}
	}
});

test('Unicode newlines preserve UTF-16 offsets and separate whitespace and words', () => {
	assert.deepEqual(tokenize('"😀"\u00A0\u2028\u2003\u{10400}\u2029名'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: '\u00A0', offset: 4 },
		{ kind: 'newline', text: '\u2028', offset: 5 },
		{ kind: 'whitespace', text: '\u2003', offset: 6 },
		{ kind: 'word', text: '\u{10400}', offset: 7 },
		{ kind: 'newline', text: '\u2029', offset: 9 },
		{ kind: 'word', text: '名', offset: 10 }
	]);
});

test('unsupported newline-like controls do not end strings or comments', () => {
	for (const control of ['\u0085', '\v', '\f']) {
		for (const [source, kind] of [
			[`"a${control}b"`, 'string'],
			[`'a${control}b`, 'comment'],
			[`REM a${control}b`, 'comment']
		] as const) {
			assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
		}
	}
});

test('explicit continuation tokens preserve trailing whitespace and every newline', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const padding of ['', ' ', '\t', ' \u2003\t\u3000']) {
			assert.deepEqual(tokenize('x _' + padding + newline + 'Next'), [
				{ kind: 'word', text: 'x', offset: 0 },
				{ kind: 'whitespace', text: ' ', offset: 1 },
				{ kind: 'lineContinuation', text: '_' + padding, offset: 2 },
				{ kind: 'newline', text: newline, offset: 3 + padding.length },
				{ kind: 'word', text: 'Next', offset: 3 + padding.length + newline.length }
			]);
		}
	}
});

test('explicit continuation separation accepts all Zs spaces and tabs', () => {
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		assert.deepEqual(tokenize(space + '_' + space + '\n'), [
			{ kind: 'whitespace', text: space, offset: 0 },
			{ kind: 'lineContinuation', text: '_' + space, offset: space.length },
			{ kind: 'newline', text: '\n', offset: 2 * space.length + 1 }
		]);
	}
});

test('explicit continuation offsets retain supplementary text and repeated physical lines', () => {
	assert.deepEqual(tokenize('"😀" _\t\r\n _\u2003\u2028名'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'lineContinuation', text: '_\t', offset: 5 },
		{ kind: 'newline', text: '\r\n', offset: 7 },
		{ kind: 'whitespace', text: ' ', offset: 9 },
		{ kind: 'lineContinuation', text: '_\u2003', offset: 10 },
		{ kind: 'newline', text: '\u2028', offset: 12 },
		{ kind: 'word', text: '名', offset: 13 }
	]);
});

test('incomplete or unsupported continuations retain ordinary word tokens', () => {
	for (const source of [
		'_\n',
		'x_\n',
		'x._\n',
		' _',
		' _ \t',
		' __\n',
		' _name\n',
		' _２\n',
		' _\u0301\n',
		' _\u200C\n',
		' _ +\n',
		' _ :\n',
		' _ REM comment\n',
		'\uFEFF_\n',
		'\u200B_\n',
		'\v_\n',
		'\f_\n',
		'\u0085_\n',
		' _\uFEFF\n',
		' _\u0085\n',
		' _\v\n',
		' _\f\n',
		' ‿\n'
	]) {
		const tokens = tokenize(source);
		assert.ok(
			tokens.every((token) => token.kind !== 'lineContinuation'),
			source
		);
		assert.equal(tokens.map((token) => token.text).join(''), source);
	}
	assert.deepEqual(tokenize(' _ \t'), [
		{ kind: 'whitespace', text: ' ', offset: 0 },
		{ kind: 'word', text: '_', offset: 1 },
		{ kind: 'whitespace', text: ' \t', offset: 2 }
	]);
});

test('apostrophe comments after continuations remain separate through every newline', () => {
	for (const marker of ["'", '\u2018', '\u2019']) {
		for (const padding of ['', ' ', '\t', '\u00A0\u2003\t']) {
			for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
				for (const contents of ['', '😀 "quotes" [名] REM : _']) {
					const comment = marker + contents;
					const commentOffset = 3 + padding.length;
					const newlineOffset = commentOffset + comment.length;
					assert.deepEqual(tokenize('x _' + padding + comment + newline + 'Next'), [
						{ kind: 'word', text: 'x', offset: 0 },
						{ kind: 'whitespace', text: ' ', offset: 1 },
						{ kind: 'lineContinuation', text: '_' + padding, offset: 2 },
						{ kind: 'comment', text: comment, offset: commentOffset },
						{ kind: 'newline', text: newline, offset: newlineOffset },
						{ kind: 'word', text: 'Next', offset: newlineOffset + newline.length }
					]);
				}
			}
		}
	}
});

test('commented continuations accept all Zs whitespace and preserve UTF-16 offsets', () => {
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		assert.deepEqual(tokenize('"😀"' + space + '_' + space + "'é\r\n名"), [
			{ kind: 'string', text: '"😀"', offset: 0 },
			{ kind: 'whitespace', text: space, offset: 4 },
			{ kind: 'lineContinuation', text: '_' + space, offset: 5 },
			{ kind: 'comment', text: "'é", offset: 7 },
			{ kind: 'newline', text: '\r\n', offset: 9 },
			{ kind: 'word', text: '名', offset: 11 }
		]);
	}
});

test('comments after continuation candidates require a physical terminator', () => {
	for (const marker of ["'", '\u2018', '\u2019']) {
		for (const contents of ['', '😀 _', '\u0085\v\f']) {
			const comment = marker + contents;
			assert.deepEqual(tokenize(' _\t' + comment), [
				{ kind: 'whitespace', text: ' ', offset: 0 },
				{ kind: 'word', text: '_', offset: 1 },
				{ kind: 'whitespace', text: '\t', offset: 2 },
				{ kind: 'comment', text: comment, offset: 3 }
			]);
			assert.deepEqual(tokenize(' _' + comment + '\n'), [
				{ kind: 'whitespace', text: ' ', offset: 0 },
				{ kind: 'lineContinuation', text: '_', offset: 1 },
				{ kind: 'comment', text: comment, offset: 2 },
				{ kind: 'newline', text: '\n', offset: 2 + comment.length }
			]);
		}
	}
});

test('unsupported separators and tails do not turn commented underscores into continuations', () => {
	for (const source of [
		"_'text\n",
		"x_'text\n",
		" __'text\n",
		" _name'text\n",
		" _\u0301'text\n",
		" _\u200C'text\n",
		" _\u0085'text\n",
		" _\uFEFF'text\n",
		" _\v'text\n",
		" _\f'text\n",
		" _ + 'text\n",
		" _ : 'text\n",
		' _ REM text\n',
		' _\u201Atext\n',
		' _\u201Btext\n',
		' _\uFF07text\n'
	]) {
		const tokens = tokenize(source);
		assert.ok(
			tokens.every((token) => token.kind !== 'lineContinuation'),
			source
		);
		assert.equal(tokens.map((token) => token.text).join(''), source);
	}
});

test('comment lookahead preserves later continuations and opaque comment contents', () => {
	assert.deepEqual(tokenize(" _' _ \"\n _\u2019 _\r\nREM _ 'text\n"), [
		{ kind: 'whitespace', text: ' ', offset: 0 },
		{ kind: 'lineContinuation', text: '_', offset: 1 },
		{ kind: 'comment', text: '\' _ "', offset: 2 },
		{ kind: 'newline', text: '\n', offset: 7 },
		{ kind: 'whitespace', text: ' ', offset: 8 },
		{ kind: 'lineContinuation', text: '_', offset: 9 },
		{ kind: 'comment', text: '\u2019 _', offset: 10 },
		{ kind: 'newline', text: '\r\n', offset: 13 },
		{ kind: 'comment', text: "REM _ 'text", offset: 15 },
		{ kind: 'newline', text: '\n', offset: 26 }
	]);
});

test('continuation-like text remains opaque inside literals and comments', () => {
	for (const [source, kind] of [
		['" _ "', 'string'],
		['\u201C _ \u201D', 'string'],
		['"_"c', 'character'],
		['[_name]', 'bracketedIdentifier'],
		["' _ \t", 'comment'],
		['\u2018 _', 'comment'],
		['\u2019 _', 'comment'],
		['REM _', 'comment'],
		['"open _', 'string']
	] as const) {
		assert.deepEqual(tokenize(source + '\nNext'), [
			{ kind, text: source, offset: 0 },
			{ kind: 'newline', text: '\n', offset: source.length },
			{ kind: 'word', text: 'Next', offset: source.length + 1 }
		]);
	}
});

test('continuations preserve literal suffixes and next-line REM recognition', () => {
	for (const literal of ['42UL', '&HFFS', '.5F', '"a"c', '#1/2/2026#']) {
		const source = literal + ' _\nREM text';
		assert.deepEqual(tokenize(source), [
			...tokenize(literal),
			{ kind: 'whitespace', text: ' ', offset: literal.length },
			{ kind: 'lineContinuation', text: '_', offset: literal.length + 1 },
			{ kind: 'newline', text: '\n', offset: literal.length + 2 },
			{ kind: 'comment', text: 'REM text', offset: literal.length + 3 }
		]);
	}
	assert.ok(tokenize('x +\ny').every((token) => token.kind !== 'lineContinuation'));
});

test('tokenization preserves every source code unit and offset', () => {
	const source = 'Dim [Class] = "a""b"\r\n\t\' comment\nDim café = 42';
	const tokens = tokenize(source);
	assert.equal(tokens.map((token) => token.text).join(''), source);
	let offset = 0;
	for (const token of tokens) {
		assert.equal(token.offset, offset);
		offset += token.text.length;
	}
	assert.equal(offset, source.length);
});

test('all supported apostrophe markers start opaque comments anywhere on a line', () => {
	for (const marker of ["'", '\u2018', '\u2019']) {
		for (const contents of ['', 'text', ' "😀" [Class] : REM _', '\u2018\u2019']) {
			const comment = marker + contents;
			for (const prefix of ['', '\t\u00A0', 'name', '[名]', '42', ':', '.']) {
				assert.deepEqual(tokenize(prefix + comment), [...tokenize(prefix), { kind: 'comment', text: comment, offset: prefix.length }]);
			}
		}
	}
});

test('Unicode apostrophe comments preserve exact UTF-16 offsets and newline recovery', () => {
	for (const marker of ['\u2018', '\u2019']) {
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			assert.deepEqual(tokenize('"😀"' + marker + 'x _' + newline + 'Next'), [
				{ kind: 'string', text: '"😀"', offset: 0 },
				{ kind: 'comment', text: marker + 'x _', offset: 4 },
				{ kind: 'newline', text: newline, offset: 8 },
				{ kind: 'word', text: 'Next', offset: 8 + newline.length }
			]);
		}
		for (const control of ['\u0085', '\v', '\f']) {
			const source = marker + 'a' + control + 'b';
			assert.deepEqual(tokenize(source), [{ kind: 'comment', text: source, offset: 0 }]);
		}
	}
});

test('numeric and character suffixes attach before Unicode apostrophe comments', () => {
	for (const marker of ['\u2018', '\u2019']) {
		const comment = marker + 'text';
		for (const digits of ['001_234', '&H_FF', '&B_10', '&O_07']) {
			for (const suffix of ['S', 'i', 'L', 'uS', 'Ui', 'ul', '%', '&']) {
				const literal = digits + suffix;
				assert.deepEqual(tokenize(literal + comment), [
					{ kind: 'number', text: literal, offset: 0 },
					{ kind: 'comment', text: comment, offset: literal.length }
				]);
			}
		}
		for (const digits of ['42', '1.25', '.5', '1_0.25e-0_2']) {
			for (const suffix of ['D', 'd', 'F', 'f', 'R', 'r', '@', '!', '#']) {
				const literal = digits + suffix;
				assert.deepEqual(tokenize(literal + comment), [
					{ kind: 'number', text: literal, offset: 0 },
					{ kind: 'comment', text: comment, offset: literal.length }
				]);
			}
		}
		for (const literal of ['"a"c', '"é"C', '""""c']) {
			assert.deepEqual(tokenize(literal + comment), [
				{ kind: 'character', text: literal, offset: 0 },
				{ kind: 'comment', text: comment, offset: literal.length }
			]);
		}
	}
});

test('Unicode apostrophes inside strings, characters and existing comments stay opaque', () => {
	for (const marker of ['\u2018', '\u2019']) {
		for (const [source, kind] of [
			[`"a${marker}""b"`, 'string'],
			[`"${marker}"c`, 'character'],
			[`"open${marker}text`, 'string'],
			[`'text${marker}text`, 'comment'],
			[`REM text${marker}text`, 'comment']
		] as const) {
			assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
		}
	}
});

test('unsupported quote lookalikes do not start apostrophe comments', () => {
	for (const marker of ['`', '\u201A', '\u201B', '\u2032', '\uFF07']) {
		assert.deepEqual(tokenize(marker + 'text'), [
			{ kind: 'other', text: marker, offset: 0 },
			{ kind: 'word', text: 'text', offset: 1 }
		]);
	}
	// Modifier-letter apostrophe remains an identifier character (Unicode Lm).
	assert.deepEqual(tokenize('a\u02BCb'), [{ kind: 'word', text: 'a\u02BCb', offset: 0 }]);
});

test('string delimiters accept every ASCII and Unicode double-quote combination', () => {
	for (const open of ['"', '\u201C', '\u201D']) {
		for (const close of ['"', '\u201C', '\u201D']) {
			for (const content of ['', 'café 😀', "'\u2018\u2019 REM #1/2/2026# [名]"]) {
				const source = open + content + close;
				assert.deepEqual(tokenize(source), [{ kind: 'string', text: source, offset: 0 }]);
			}
			for (const content of ['a', 'é', '\u2018']) {
				for (const suffix of ['C', 'c']) {
					const source = open + content + close + suffix;
					assert.deepEqual(tokenize(source), [{ kind: 'character', text: source, offset: 0 }]);
				}
			}
		}
	}
});

test('mixed double-quote escape pairs retain raw spelling in strings and characters', () => {
	for (const open of ['"', '\u201C', '\u201D']) {
		for (const close of ['"', '\u201C', '\u201D']) {
			for (const first of ['"', '\u201C', '\u201D']) {
				for (const second of ['"', '\u201C', '\u201D']) {
					const pair = first + second;
					const string = open + 'a' + pair + 'b' + close;
					const character = open + pair + close + 'c';
					assert.deepEqual(tokenize(string), [{ kind: 'string', text: string, offset: 0 }]);
					assert.deepEqual(tokenize(character), [{ kind: 'character', text: character, offset: 0 }]);
				}
			}
		}
	}
});

test('Unicode double-quoted strings recover at EOF and every line terminator', () => {
	for (const quote of ['\u201C', '\u201D']) {
		for (const source of [quote, quote + 'open', quote + 'a"\u201D']) {
			assert.deepEqual(tokenize(source), [{ kind: 'string', text: source, offset: 0 }]);
		}
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			assert.deepEqual(tokenize(quote + '😀' + newline + '"a"c'), [
				{ kind: 'string', text: quote + '😀', offset: 0 },
				{ kind: 'newline', text: newline, offset: 3 },
				{ kind: 'character', text: '"a"c', offset: 3 + newline.length }
			]);
		}
		for (const control of ['\u0085', '\v', '\f']) {
			const source = quote + 'a' + control + 'b' + quote;
			assert.deepEqual(tokenize(source), [{ kind: 'string', text: source, offset: 0 }]);
		}
	}
});

test('Unicode quote boundaries preserve suffixes and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('"😀" 42UL\u201Ca\u201Dc\u2019text'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'number', text: '42UL', offset: 5 },
		{ kind: 'character', text: '\u201Ca\u201Dc', offset: 9 },
		{ kind: 'comment', text: '\u2019text', offset: 13 }
	]);
	for (const quote of ['\u201C', '\u201D']) {
		for (const literal of ['42S', '42i', '42L', '42US', '42UI', '42UL', '42%', '42&', '&HFFS', '&B10UL', '&O07UI', '1.25D', '.5f', '1e2R', '42@', '42!', '42#', '"a"c']) {
			const kind = literal.startsWith('"') ? 'character' : 'number';
			const string = quote + 'text' + quote;
			assert.deepEqual(tokenize(literal + string), [
				{ kind, text: literal, offset: 0 },
				{ kind: 'string', text: string, offset: literal.length }
			]);
		}
	}
});

test('Unicode character delimiters retain unsupported contents and suffix fallback', () => {
	for (const content of ['', 'ab', 'e\u0301', '😀', '\uD800', '\uDC00']) {
		const literal = '\u201C' + content + '\u201D';
		assert.deepEqual(tokenize(literal + 'c'), [
			{ kind: 'string', text: literal, offset: 0 },
			{ kind: 'word', text: 'c', offset: literal.length }
		]);
	}
	for (const tail of ['Class', 'Cé', 'C\u0301', 'C?', 'C[']) {
		assert.deepEqual(tokenize('\u201Ca\u201D' + tail), [{ kind: 'string', text: '\u201Ca\u201D', offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + 3 }))]);
	}
});

test('Unicode double quotes stay opaque in comments and exclude other lookalikes', () => {
	for (const prefix of ["'", '\u2018', '\u2019', 'REM ']) {
		const source = prefix + '\u201Ctext\u201D "a"c';
		assert.deepEqual(tokenize(source), [{ kind: 'comment', text: source, offset: 0 }]);
	}
	for (const quote of ['\u201E', '\u201F', '\u2033', '\uFF02']) {
		assert.deepEqual(tokenize(quote + 'text' + quote), [
			{ kind: 'other', text: quote, offset: 0 },
			{ kind: 'word', text: 'text', offset: 1 },
			{ kind: 'other', text: quote, offset: 5 }
		]);
	}
});

test('apostrophes and escaped quotes inside strings do not start comments', () => {
	const tokens = tokenize('Dim s = "it\'s ""VB""" \' comment');
	assert.equal(tokens.find((token) => token.kind === 'string')?.text, '"it\'s ""VB"""');
	assert.equal(tokens.find((token) => token.kind === 'comment')?.text, "' comment");
});

test('empty, incomplete and mixed-EOL input remain unchanged', () => {
	for (const source of ['', 'Dim x = "', '\tDim x = 3\r\n\n', 'Dim xml = <a> x </a>']) {
		assert.equal(formatDocument(source), source);
	}
});

test('formatting is idempotent', () => {
	const source = 'Module M\n    Sub Main()\n    End Sub\nEnd Module\n';
	assert.equal(formatDocument(formatDocument(source)), formatDocument(source));
});

test('complete ASCII bracketed identifiers are distinct from words', () => {
	assert.deepEqual(tokenize('[Class].[_value2]([x])'), [
		{ kind: 'bracketedIdentifier', text: '[Class]', offset: 0 },
		{ kind: 'other', text: '.', offset: 7 },
		{ kind: 'bracketedIdentifier', text: '[_value2]', offset: 8 },
		{ kind: 'other', text: '(', offset: 17 },
		{ kind: 'bracketedIdentifier', text: '[x]', offset: 18 },
		{ kind: 'other', text: ')', offset: 21 }
	]);
	for (const source of ['[class]', '[A1_]', '[_1]', '[__]']) {
		assert.deepEqual(tokenize(source), [{ kind: 'bracketedIdentifier', text: source, offset: 0 }]);
	}
});

test('brackets in strings and apostrophe comments remain opaque', () => {
	assert.deepEqual(tokenize('"[Class]" \' [Sub]'), [
		{ kind: 'string', text: '"[Class]"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 9 },
		{ kind: 'comment', text: "' [Sub]", offset: 10 }
	]);
});

test('malformed and unsupported bracketed names retain fallback tokens', () => {
	for (const source of ['[', '[]', '[_]', '[1name]', '[two words]', '[name$]', '[unfinished', '[name\r\n]']) {
		// Compare with the preexisting word/punctuation rules: replacing the
		// opening bracket cannot affect how the rest of the input is scanned.
		const fallback = tokenize(`?${source.slice(1)}`);
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '[', offset: 0 }, ...fallback.slice(1)]);
	}
});

test('an incomplete bracketed name does not consume the next line', () => {
	assert.deepEqual(tokenize('[Open\r\n[Next]'), [
		{ kind: 'other', text: '[', offset: 0 },
		{ kind: 'word', text: 'Open', offset: 1 },
		{ kind: 'newline', text: '\r\n', offset: 5 },
		{ kind: 'bracketedIdentifier', text: '[Next]', offset: 7 }
	]);
});

test('adjacent brackets and following comments keep their boundaries', () => {
	assert.deepEqual(tokenize("[[Class]]'[Sub]"), [
		{ kind: 'other', text: '[', offset: 0 },
		{ kind: 'bracketedIdentifier', text: '[Class]', offset: 1 },
		{ kind: 'other', text: ']', offset: 8 },
		{ kind: 'comment', text: "'[Sub]", offset: 9 }
	]);
});

test('identifier type characters retain separate tokens for names and keywords', () => {
	for (const name of ['value', 'VaLuE', 'Class', 'REM', 'café', 'e\u0301', '\u{10400}２', '_name', '‿名', 'a\u200Cb']) {
		for (const suffix of ['%', '&', '@', '!', '#', '$']) {
			assert.deepEqual(tokenize(name + suffix), [
				{ kind: 'word', text: name, offset: 0 },
				{ kind: 'typeCharacter', text: suffix, offset: name.length }
			]);
		}
	}
});

test('identifier type characters accept bounded punctuation and quote boundaries', () => {
	for (const suffix of ['%', '&', '@', '!', '#', '$']) {
		for (const boundary of ['(', ')', ',', '.', ':', '+', '-', '*', '/', '\\', '^', '=', '<', '>', "'text", '\u2018text', '\u2019text', '"text"', '\u201Ctext\u201D']) {
			assert.deepEqual(tokenize('name' + suffix + boundary), [
				{ kind: 'word', text: 'name', offset: 0 },
				{ kind: 'typeCharacter', text: suffix, offset: 4 },
				...tokenize(boundary).map((token) => ({ ...token, offset: token.offset + 5 }))
			]);
		}
	}
});

test('identifier type characters preserve Zs and tab separators and UTF-16 offsets', () => {
	for (const space of [
		' ',
		'\t',
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \u2003\t'
	]) {
		for (const suffix of ['%', '&', '@', '!', '#', '$']) {
			assert.deepEqual(tokenize('"😀" ' + '\u{10400}' + suffix + space), [
				{ kind: 'string', text: '"😀"', offset: 0 },
				{ kind: 'whitespace', text: ' ', offset: 4 },
				{ kind: 'word', text: '\u{10400}', offset: 5 },
				{ kind: 'typeCharacter', text: suffix, offset: 7 },
				{ kind: 'whitespace', text: space, offset: 8 }
			]);
		}
	}
});

test('identifier type characters stop before every supported physical newline', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const suffix of ['%', '&', '@', '!', '#', '$']) {
			assert.deepEqual(tokenize('name' + suffix + newline + '#Const x = 1'), [
				{ kind: 'word', text: 'name', offset: 0 },
				{ kind: 'typeCharacter', text: suffix, offset: 4 },
				{ kind: 'newline', text: newline, offset: 5 },
				...tokenize('#Const x = 1').map((token) => ({ ...token, offset: token.offset + 5 + newline.length }))
			]);
		}
	}
});

test('identifier type characters exclude detached suffixes and lone connectors', () => {
	for (const suffix of ['%', '&', '@', '!', '#', '$']) {
		for (const prefix of ['', '_', '‿', ' ', 'name ', 'name\t', 'name\u2003', '[name]', '[Class]']) {
			assert.ok(
				tokenize(prefix + suffix).every((token) => token.kind !== 'typeCharacter'),
				prefix + suffix
			);
		}
	}
	assert.ok(tokenize(' _\n').some((token) => token.kind === 'lineContinuation'));
});

test('identifier type characters conservatively exclude joined and unsupported boundaries', () => {
	for (const suffix of ['%', '&', '@', '!', '#', '$']) {
		for (const tail of ['name', 'é', '\u{10400}', '_name', '\u0301', '\uFEFF', '\u200B', '\u0085', '\v', '\f', '[name]', ']', '{', '}', '%', '&', '@', '!', '#', '$']) {
			assert.ok(
				tokenize('name' + suffix + tail).every((token) => token.kind !== 'typeCharacter'),
				suffix + tail
			);
		}
	}
});

test('text-only interpolated strings preserve empty and Unicode text', () => {
	for (const text of ['', 'hello', 'café 😀 e\u0301 日本語', "REM ' #Region [名] _ : , $", '\uFEFF\u200B\t\u00A0', '\v\f\u0085', '\uD800\uDC00\uD800']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('text-only interpolated strings retain doubled braces and quotes without decoding', () => {
	for (const text of ['{{', '}}', '{{}}', '{{name}}', '{{{{}}}}', 'a{{b}}c', '""', 'say ""hello""', '{{""}}', '}} : , {{']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('unsupported interpolation expressions and unmatched braces retain dollar plus ordinary fallback', () => {
	for (const source of ['$"{x,10:}"', '$"{}"', '$"{"', '$"}"', '$"{{{"', '$"}}}"', '$"text {If(ok, "yes", "no")}"', '$"{{text} end"']) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('incomplete text-only interpolated strings recover at EOF and every physical newline', () => {
	for (const source of ['$"', '$"text', '$"{{', '$"""', '$"text""']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			assert.deepEqual(tokenize(source + newline + '#Const x = 1'), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize('#Const x = 1').map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
		}
	}
});

test('text-only interpolation preserves exact UTF-16 offsets and adjacent tokens', () => {
	assert.deepEqual(tokenize('\uFEFF"😀" + $"é{{}}"c\u2019x\r\n$""'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'string', text: '"😀"', offset: 1 },
		{ kind: 'whitespace', text: ' ', offset: 5 },
		{ kind: 'other', text: '+', offset: 6 },
		{ kind: 'whitespace', text: ' ', offset: 7 },
		{ kind: 'interpolatedString', text: '$"é{{}}"', offset: 8 },
		{ kind: 'word', text: 'c', offset: 16 },
		{ kind: 'comment', text: '\u2019x', offset: 17 },
		{ kind: 'newline', text: '\r\n', offset: 19 },
		{ kind: 'interpolatedString', text: '$""', offset: 21 }
	]);
});

test('text-only interpolation excludes separated prefixes and Unicode quote delimiters', () => {
	for (const source of ['$ "text"', '$\t"text"', '$\u00A0"text"', '$\u201Ctext\u201D', '$\u201Dtext"', '$"text\u201D', '$"a\u201Cb"', '$"a"\u201Db"']) {
		assert.ok(
			tokenize(source).every((token) => token.kind !== 'interpolatedString'),
			source
		);
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('text-only interpolation leaves opaque contents and attached type characters intact', () => {
	for (const [source, kind] of [
		['"$""text"""', 'string'],
		['\'$"text"', 'comment'],
		['REM $"{{}}"', 'comment'],
		['\u2019$"text"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"text"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"text"', offset: 5 }
	]);
});

test('complete text-only interpolation leaves physical newline and continuation tokens separate', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		assert.deepEqual(tokenize('$"_" _' + newline + 'REM x'), [
			{ kind: 'interpolatedString', text: '$"_"', offset: 0 },
			{ kind: 'whitespace', text: ' ', offset: 4 },
			{ kind: 'lineContinuation', text: '_', offset: 5 },
			{ kind: 'newline', text: newline, offset: 6 },
			{ kind: 'comment', text: 'REM x', offset: 6 + newline.length }
		]);
	}
});

test('simple interpolation holes retain Unicode identifier categories and spelling', () => {
	for (const name of ['name', 'Name1', 'café', '日本語', 'e\u0301', '\u{10400}２', '\u2160', '_1', '‿名', 'a\u200Cb', 'a\uFEFFb', 'Class', 'REM']) {
		const source = '$"hello {' + name + '}!"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('simple interpolation holes preserve Zs and tab padding', () => {
	for (const space of [
		' ',
		'\t',
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \u2003\t'
	]) {
		for (const [before, after] of [
			[space, ''],
			['', space],
			[space, space]
		]) {
			const source = '$"{' + before + 'café' + after + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
		}
	}
});

test('simple interpolation holes combine with escaped braces, quotes and multiple holes', () => {
	for (const text of ['{a}{b}', '{{{name}}}', '{{{{{name}}}}}', '""{name}""', '{{name}} {name} {{}}', '{a} text { b }', '{a}}}', '{{{a}', '{_1}{‿名}']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('simple interpolation holes preserve exact offsets and adjacent suffix-like text', () => {
	const literal = '$"😀 {\u{10400}２} { e\u0301 }"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019text'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019text', offset: 2 + literal.length }
	]);
});

test('simple interpolation holes reject invalid names and unsupported expressions', () => {
	for (const hole of [
		'',
		' ',
		'_',
		'‿',
		'1name',
		'２',
		'\u0301name',
		'\uFEFFname',
		'😀',
		'\uD800',
		'[bad name]',
		'name$',
		'name!',
		'obj..Name',
		'obj!!Name',
		'F()',
		'(name)',
		'a+b',
		'a b',
		'name,',
		'name:',
		'If(a,b,c)',
		"name 'comment",
		'name _',
		'name\u0085',
		'\vname',
		'\fname'
	]) {
		const source = '$"{' + hole + '}"';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('unsupported later interpolation holes prevent committing a recognized prefix', () => {
	for (const text of ['{name} {other + 1}', '{name} {', '{name}}', '{name} {other', '{name} {other:}', '{name} {other,10 + 1}', '{name} {\u201Ctext\u201D}']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('incomplete identifier holes retain EOF and physical newline recovery', () => {
	for (const source of ['$"{', '$"{ ', '$"{name', '$"{name ', '$"{name}', '$"{name} text']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			assert.deepEqual(tokenize(source + newline + '#Const x = 1'), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize('#Const x = 1').map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
		}
	}
});

test('simple interpolation recognition preserves opaque contents and type-character precedence', () => {
	for (const [source, kind] of [
		['"$""{name}"""', 'string'],
		['\'$"{name}"', 'comment'],
		['REM $"{name}"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{other}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{other}"', offset: 5 }
	]);
});

test('bracketed interpolation holes retain keyword and Unicode names', () => {
	for (const name of ['Class', 'REM', 'name1', 'café', '日本語', 'e\u0301', '\u{10400}２', '\u2160', '_1', '‿名', 'a\u200Cb', 'a\uFEFFb']) {
		const source = '$"hello {[' + name + ']}"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('bracketed interpolation holes retain outer Zs and tab padding', () => {
	for (const space of [
		' ',
		'\t',
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \u2003\t'
	]) {
		for (const [before, after] of [
			[space, ''],
			['', space],
			[space, space]
		]) {
			const source = '$"{' + before + '[café]' + after + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
		}
	}
});

test('bracketed holes combine with plain holes, escaped braces and doubled quotes', () => {
	for (const text of ['{[Class]}{name}', '{name}{[REM]}', '{{{[name]}}}', '""{[name]}""', '{{[name]}} {[name]}', '{[_1]}{[‿名]}', '{[name]}}}']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('malformed bracketed interpolation holes retain whole-candidate fallback', () => {
	for (const hole of [
		'[]',
		'[_]',
		'[‿]',
		'[1name]',
		'[２]',
		'[\u0301name]',
		'[\uFEFFname]',
		'[😀]',
		'[\uD800]',
		'[ name]',
		'[name ]',
		'[bad name]',
		'[name',
		'name]',
		'[[name]]',
		'[name]]',
		'[name]$',
		'[name]..Value',
		'[name]()',
		'[name],',
		'[name]:',
		'[name]\u0085',
		'\v[name]',
		'[name]\f'
	]) {
		for (const prefix of ['', '{good} ']) {
			const source = '$"' + prefix + '{' + hole + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('incomplete bracketed interpolation holes recover at EOF and physical newlines', () => {
	for (const source of ['$"{[', '$"{[name', '$"{[name]', '$"{[name] ', '$"{[name]}']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			assert.deepEqual(tokenize(source + newline + '#Const x = 1'), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize('#Const x = 1').map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
		}
	}
});

test('bracketed interpolation preserves exact offsets, opaque contents and suffix precedence', () => {
	const literal = '$"😀 {[\u{10400}２]}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const [source, kind] of [
		['"$""{[Class]}"""', 'string'],
		['\'$"{[Class]}"', 'comment'],
		['REM $"{[Class]}"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{[Class]}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{[Class]}"', offset: 5 }
	]);
});

test('dotted interpolation holes retain mixed bracketed and Unicode name chains', () => {
	for (const chain of [
		'customer.Name',
		'customer.Address.City',
		'[customer].Name',
		'customer.[Class]',
		'[customer].[Address].[City]',
		'Me.Name',
		'Global.System.String.Empty',
		'obj.REM',
		'café.日本語',
		'\u{10400}２.[e\u0301].a\u200Cb',
		'_1.[‿名].\u2160'
	]) {
		const source = '$"{' + chain + '}"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('dotted interpolation holes preserve every Zs separator and tab around dots', () => {
	for (const space of [
		' ',
		'\t',
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \u2003\t'
	]) {
		for (const [before, after] of [
			[space, ''],
			['', space],
			[space, space]
		]) {
			const source = '$"{' + space + '[obj]' + before + '.' + after + 'Name' + before + '.' + after + '[Value]' + space + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
		}
	}
});

test('dotted holes coexist with simple holes and escaped text', () => {
	for (const text of ['{obj.Name}{plain}{[Class]}', '{{{obj.Name}}}', '""{obj.[Name]}"" {other.Value}', '{{obj.Name}} {obj.Name}', '{obj.Name}}}']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('malformed dotted holes and unsupported expressions retain whole-candidate fallback', () => {
	for (const chain of [
		'.Name',
		'obj.',
		'obj. ',
		'obj..Name',
		'obj. .Name',
		'obj.1',
		'obj.２',
		'obj._',
		'_.Name',
		'obj.[_]',
		'obj.[]',
		'obj.[Name',
		'obj.[bad name]',
		'obj.[Name]]',
		'obj.\u0301name',
		'obj.\uFEFFname',
		'obj.😀',
		'obj.\uD800',
		'obj\u0085.Name',
		'obj.\vName',
		'obj.\fName',
		'obj.Name$',
		'obj$.Name',
		'obj.Name()',
		'obj.Name(Of T)',
		'obj!!Name',
		'obj?.Name',
		'obj.Name! Value',
		'obj.Name + 1',
		'obj.Name,10,20',
		'obj.Name:N2?',
		'obj.<Name>',
		'obj.@Name',
		'obj...Name',
		'obj.{Name}'
	]) {
		for (const prefix of ['', '{good.Name} ']) {
			const source = '$"' + prefix + '{' + chain + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('incomplete dotted interpolation recovers at EOF and every physical newline', () => {
	for (const source of ['$"{obj.', '$"{obj. ', '$"{obj.[', '$"{obj.[Name', '$"{obj.[Name]', '$"{obj.Name}', '$"{obj.Name} {other.']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const tail = '#Const x = 1';
			assert.deepEqual(tokenize(source + newline + tail), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
		}
	}
});

test('dotted interpolation preserves exact UTF-16 offsets and opaque contents', () => {
	const literal = '$"😀 {[\u{10400}２].e\u0301}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const [source, kind] of [
		['"$""{obj.Name}"""', 'string'],
		['\'$"{obj.Name}"', 'comment'],
		['REM $"{obj.Name}"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{obj.Name}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{obj.Name}"', offset: 5 }
	]);
});

test('long dotted interpolation chains scan without recursive parsing', () => {
	const source = '$"{' + Array(2000).fill('[名]').join('.') + '}"';
	assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
});

test('dictionary interpolation holes preserve plain, bracketed and Unicode names', () => {
	for (const chain of [
		'row!Name',
		'row![Class]',
		'[row]!Name',
		'[row]![REM]',
		'row!REM',
		'café!日本語',
		'row!e\u0301',
		'row!\u{10400}２',
		'row!\u2160',
		'row!_1',
		'row![‿名]',
		'row!a\u200Cb',
		'row![a\uFEFFb]',
		'row!Address.City',
		'obj.Rows!Name',
		'row!Address!City',
		'[obj].Rows![Address].City!Name'
	]) {
		const source = '$"{' + chain + '}"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('dictionary holes allow Zs and tab padding before exclamation but require an immediate name', () => {
	for (const space of [
		' ',
		'\t',
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \u2003\t'
	]) {
		for (const name of ['Name', '[名]']) {
			const source = '$"{' + space + '[row]' + space + '!' + name + space + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			for (const chain of ['row!' + space + name, '[row] !' + space + name]) {
				const unsupported = '$"{' + chain + '}"';
				assert.deepEqual(tokenize(unsupported), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(unsupported.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
			}
		}
	}
});

test('dictionary holes coexist with dotted and simple holes, escaped braces and quotes', () => {
	for (const text of ['{row!Name}{obj.Value}{plain}{[Class]}', '{{{row![Name]}}}', '""{row!Name}"" {other!Value}', '{{row!Name}} {row!Name}', '{row!Name}}}']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('malformed dictionary holes and type-character-like tails retain whole-candidate fallback', () => {
	for (const chain of [
		'!Name',
		'row!',
		'row!!Name',
		'row!.Name',
		'row.!Name',
		'row!1',
		'row!２',
		'row!\u{1D7CE}',
		'row!_',
		'row![‿]',
		'row![]',
		'row![Name',
		'row![bad name]',
		'row![Name]]',
		'row!\u0301name',
		'row!\uFEFFname',
		'row!😀',
		'row!\uD800',
		'row\u0085!Name',
		'row!\vName',
		'row!\fName',
		'row!Name$',
		'row$!Name',
		'row!Name!',
		'row!Name()',
		'row!Name(Of T)',
		'row?!Name',
		'row!Name + 1',
		'row!Name,10,20',
		'row!Name:N2?',
		'row!{Name}',
		"row!Name 'comment",
		'row!Name _'
	]) {
		for (const prefix of ['', '{good!Name} ']) {
			const source = '$"' + prefix + '{' + chain + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('incomplete dictionary interpolation recovers at EOF and every physical newline', () => {
	for (const source of ['$"{row!', '$"{row![', '$"{row![Name', '$"{row![Name]', '$"{row!Name}', '$"{row!Name} {other!']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const tail = '#Const x = 1';
			assert.deepEqual(tokenize(source + newline + tail), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
		}
	}
});

test('dictionary interpolation preserves UTF-16 offsets, opaque contents and ordinary suffix scanning', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const [source, kind] of [
		['"$""{row!Name}"""', 'string'],
		['\'$"{row!Name}"', 'comment'],
		['REM $"{row!Name}"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{row!Name}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{row!Name}"', offset: 5 }
	]);
	assert.deepEqual(tokenize('row!1 row!Name'), [
		{ kind: 'word', text: 'row', offset: 0 },
		{ kind: 'typeCharacter', text: '!', offset: 3 },
		{ kind: 'number', text: '1', offset: 4 },
		{ kind: 'whitespace', text: ' ', offset: 5 },
		{ kind: 'word', text: 'row', offset: 6 },
		{ kind: 'other', text: '!', offset: 9 },
		{ kind: 'word', text: 'Name', offset: 10 }
	]);
});

test('long mixed dictionary and dotted chains scan without recursive parsing', () => {
	const source = '$"{' + Array(1000).fill('[row]!名').join('.') + '}"';
	assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
});

test('interpolation alignment preserves raw signed decimal widths on supported name shapes', () => {
	for (const expression of ['name', '[Class]', 'café', '\u{10400}２', 'customer.[Address].City', 'row!Name', '[row]![名].Value']) {
		for (const width of ['0', '10', '00010', '+10', '-10', '+000', '-000', '2147483648', '-2147483649', '123456789012345678901234567890']) {
			const source = '$"{' + expression + ',' + width + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
		}
	}
});

test('interpolation alignment retains Zs and tab spacing around the comma and signed width', () => {
	for (const space of [
		' ',
		'\t',
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \u2003\t'
	]) {
		for (const width of ['10', '+10', '-10']) {
			for (const clause of [space + ',' + width, ',' + space + width, ',' + width + space, space + ',' + space + width + space]) {
				const source = '$"{row![Name]' + clause + '}"';
				assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			}
		}
	}
});

test('aligned interpolation holes coexist with unaligned holes and escaped text', () => {
	for (const text of ['{name,10}{plain}{[Class],-20}{row!Name,+30}', '{{{name,10}}}', '""{obj.Name,-10}"" {other}', '{{name,10}} {name,10}', '{name,10}}}']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('malformed or unsupported alignment widths retain whole-candidate fallback', () => {
	for (const width of [
		'',
		' ',
		'+',
		'-',
		'++10',
		'--10',
		'+-10',
		'+ 10',
		'-\t10',
		'-\u200310',
		'２',
		'\u{1D7CE}',
		'−10',
		'1_0',
		'10UL',
		'10%',
		'&H10',
		'1.0',
		'.5',
		'1e1',
		'width',
		'(10)',
		'10 + 1',
		'10 20',
		'10,20',
		'10:',
		'10\u0085',
		'\v10',
		'10\f',
		'10\uFEFF',
		"10 'comment",
		'10 _',
		'{10}'
	]) {
		for (const prefix of ['', '{good,10} ']) {
			const source = '$"' + prefix + '{row!Name,' + width + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const expression of ['', 'obj.', 'row!', 'row! Name', 'F()', 'name$', '1']) {
		const source = '$"{' + expression + ',10}"';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('incomplete interpolation alignment recovers at EOF and each physical newline', () => {
	for (const source of ['$"{name,', '$"{name, ', '$"{name,+', '$"{name,-', '$"{name,-10', '$"{name,10 ', '$"{name,10}', '$"{name,10} {other,']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const tail = '#Const x = 1';
			assert.deepEqual(tokenize(source + newline + tail), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
		}
	}
});

test('interpolation alignment preserves UTF-16 offsets and adjacent token boundaries', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301,\u2003-0010 }"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const tail of ['\r\n', '\r', '\n', '\u2028', '\u2029', ' + 42UL', " _ 'comment\r\n", '$"{other,-10}"']) {
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'interpolatedString', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + literal.length }))]);
	}
});

test('interpolation alignment leaves opaque contents, prefix precedence and ordinary numbers intact', () => {
	for (const [source, kind] of [
		['"$""{name,10}"""', 'string'],
		['\'$"{name,10}"', 'comment'],
		['REM $"{name,10}"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{other,10}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{other,10}"', offset: 5 }
	]);
	assert.deepEqual(tokenize('name,-10UL'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'other', text: ',', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '10UL', offset: 6 }
	]);
});

test('interpolation format clauses preserve ASCII alphanumeric codes on supported names and alignments', () => {
	for (const expression of ['price', '[Class]', 'café', '\u{10400}２', 'customer.[Address].City', 'row!Name', '[row]![名].Value']) {
		for (const alignment of ['', ',10', ',-0010', ', +20 ']) {
			for (const format of ['C', 'c', 'N2', 'D3', 'X16', 'G', 'hh', 'yyyyMMdd', '0', '000', 'Format123', 'N999999999999999999999999999999']) {
				const source = '$"{' + expression + alignment + ':' + format + '}"';
				assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			}
		}
	}
});

test('format clauses preserve every Zs separator and tab before and after the colon', () => {
	for (const space of [
		' ',
		'\t',
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \u2003\t'
	]) {
		for (const expression of ['name', 'row![Name],-10']) {
			const source = '$"{' + expression + space + ':N2}"';
			assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			for (const format of [space + 'N2', 'N2' + space, 'N' + space + '2', space, space.repeat(3), '0.00' + space + '%', 'yyyy' + space + 'MM' + space + 'dd']) {
				const formatted = '$"{' + expression + ':' + format + '}"';
				assert.deepEqual(tokenize(formatted), [{ kind: 'interpolatedString', text: formatted, offset: 0 }]);
			}
		}
	}
});

test('formatted interpolation holes coexist with aligned and plain holes and escaped text', () => {
	for (const text of ['{price:N2}{plain}{[Class],-20}{row!Name,+30:C}', '{{{name:N2}}}', '""{obj.Name,-10:C}"" {other:hh}', '{{name:N2}} {name:N2}', '{name:N2}}}']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
});

test('unsupported format text and malformed preceding clauses retain whole-candidate fallback', () => {
	for (const format of [
		'',
		'0.00?',
		'#,##0_',
		'yyyy-MM-dd=',
		'HH:mm|',
		'0%‰',
		'N2;N2&',
		'N2,10!',
		'N2:$',
		'{N2}',
		'{{N2}}',
		'"N2"',
		'""N2"',
		"'N2",
		'\\é',
		'Ｎ2',
		'N２',
		'é',
		'😀',
		'\uD800',
		'N\u0301',
		'N\uFEFF2',
		'N2\u0085',
		'\vN2',
		'N2\f'
	]) {
		for (const prefix of ['', '{good,10:C} ']) {
			const source = '$"' + prefix + '{row!Name,-10:' + format + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const expression of ['', 'obj.', 'row!', 'row! Name', 'F()', 'name$', '1', 'name,', 'name,+', 'name,1_0', 'name,10UL', 'name,10,20']) {
		const source = '$"{' + expression + ':N2}"';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('interpolation formats preserve bounded numeric and date punctuation on every supported hole shape', () => {
	for (const expression of ['price', '[Class]', 'café', '\u{10400}２', 'customer.[Address].City', 'row!Name', '[row]![名].Value']) {
		for (const alignment of ['', ',10', ', -0010\u2003']) {
			for (const format of [
				'0.00',
				'#,##0.00',
				'yyyy-MM-dd',
				'MM/dd/yyyy',
				'HH:mm:ss.fff',
				'0%',
				'0.00E+00',
				'0.00e-00',
				'0.00;-0.00;0',
				'.',
				',',
				'#',
				'%',
				';',
				':',
				'/',
				'+',
				'-',
				'.,#%;:/+-',
				'N2,10',
				'N2:',
				';0;;',
				'#'.repeat(2000)
			]) {
				const source = '$"{' + expression + alignment + ':' + format + '}"';
				assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			}
		}
	}
});

test('punctuated formats coexist with escaped text and keep alignment before the colon', () => {
	for (const text of ['{{{price:#,##0.00}}}', '""{date:yyyy-MM-dd}"" {plain} {hours,-20:HH:mm:ss}', '{x:0.00}{y,+10:#,##0}{z}', '{x:0.00}}}', '{{x:0.00}} {x:0.00}']) {
		const source = '$"' + text + '"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
	for (const expression of ['name,', 'name,+', 'name,1_0', 'name,10,20', 'name,0.00', 'name,#', 'obj.', 'row! Name', 'F()']) {
		const source = '$"{' + expression + ':#,##0.00}"';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('unsupported punctuation and format characters roll back the entire interpolated string', () => {
	for (const character of [
		'_',
		'(',
		')',
		'[',
		']',
		'?',
		'!',
		'$',
		'&',
		'@',
		'*',
		'=',
		'<',
		'>',
		'^',
		'|',
		'~',
		'`',
		'"',
		"'",
		'{',
		'\u2018',
		'\u201D',
		'‰',
		'é',
		'２',
		'😀',
		'\uD800',
		'\u0301',
		'\uFEFF',
		'\u0085',
		'\v',
		'\f',
		'\0'
	]) {
		for (const format of [character + '0.00', '#,##0' + character, 'HH:' + character + 'mm']) {
			const source = '$"{good:0.00} {row!Name,-10:' + format + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('punctuated interpolation formats recover at EOF and every physical newline', () => {
	for (const source of ['$"{name:0.', '$"{name:#,##0.00', '$"{date:yyyy-MM-', '$"{hours,10:HH:mm:', '$"{name:0.00}', '$"{name:0.00} {other:']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(source + newline + tail), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
		}
	}
});

test('punctuated formats preserve UTF-16 offsets and adjacent tokens', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301,\u2003-0010 :#,##0.00;-0.00;0}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const tail of ['\r\n', '\r', '\n', '\u2028', '\u2029', ' + 42UL', " _ 'comment\r\n", '$"{other:HH:mm:ss}"']) {
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'interpolatedString', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + literal.length }))]);
	}
});

test('format punctuation leaves opaque contents, prefix precedence and ordinary number scanning unchanged', () => {
	for (const [source, kind] of [
		['"$""{name:#,##0.00}"""', 'string'],
		['\'$"{name:HH:mm:ss}"', 'comment'],
		['REM $"{name:yyyy-MM-dd}"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{other:#,##0.00}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{other:#,##0.00}"', offset: 5 }
	]);
	assert.deepEqual(tokenize('0.00,10'), [
		{ kind: 'number', text: '0.00', offset: 0 },
		{ kind: 'other', text: ',', offset: 4 },
		{ kind: 'number', text: '10', offset: 5 }
	]);
});

test('format whitespace stays raw across supported names, alignments and escaped outer text', () => {
	for (const expression of ['name', '[Class]', 'café', '\u{10400}２', 'customer.[Address].City', 'row!Name', '[row]![名].Value']) {
		for (const alignment of ['', ',10', ',\t-0010\u2003']) {
			for (const format of [' 0.00 % ', 'yyyy MM dd', 'HH:mm:ss\tzzz', '\u00A0#,##0.00\u3000', '\t \u2003', ' '.repeat(2000)]) {
				const source = '$"{{text}} ""{' + expression + alignment + ':' + format + '}"" {plain} {other,10:N2}"';
				assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			}
		}
	}
});

test('format whitespace does not relax name or alignment syntax or allow empty formats', () => {
	for (const hole of ['name:', 'name,10:', ': ', 'row! Name: ', 'obj. : ', 'name,+ 10: ', 'name,1 0: ', 'name,\t: ', 'name,1_0: ', 'name$: ', 'F(): ', '[bad name]: ']) {
		const source = '$"{' + hole + '}"';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('unsupported contents after format whitespace retain whole-candidate fallback', () => {
	for (const character of ['\\', '"', "'", '{', '?', '(', ')', 'é', '２', '😀', '\uD800', '\u0301', '\uFEFF', '\u200B', '\u0085', '\v', '\f', '\0']) {
		for (const format of [' \t' + character, 'yyyy\u2003' + character + '\tMM', '0.00 % ' + character]) {
			const source = '$"{good:yyyy MM dd} {row!Name,-10:' + format + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('whitespace-bearing interpolation formats recover at EOF and every physical newline', () => {
	for (const source of ['$"{name: ', '$"{name: \t\u2003', '$"{name:yyyy MM dd ', '$"{name,-10:0.00 %\t', '$"{name: }', '$"{name: } {other: ']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(source + newline + tail), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
			const interrupted = source + newline + 'MM dd}"';
			assert.deepEqual(tokenize(interrupted), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(interrupted.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('format whitespace preserves UTF-16 offsets and adjacent token boundaries', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301,\u2003-0010 :\u00A0#,##0.00\t%\u3000}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const tail of ['\r\n', '\r', '\n', '\u2028', '\u2029', ' + 42UL', " _ 'comment\r\n", '$"{other:HH mm ss}"']) {
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'interpolatedString', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + literal.length }))]);
	}
});

test('format whitespace leaves opaque contents, prefix precedence and ordinary whitespace intact', () => {
	for (const [source, kind] of [
		['"$""{name:yyyy MM dd}"""', 'string'],
		['\'$"{name:0.00 %}"', 'comment'],
		['REM $"{name: }"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{other:0.00 %}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{other:0.00 %}"', offset: 5 }
	]);
	assert.deepEqual(tokenize('0.00\u2003\t%'), [
		{ kind: 'number', text: '0.00', offset: 0 },
		{ kind: 'whitespace', text: '\u2003\t', offset: 4 },
		{ kind: 'other', text: '%', offset: 6 }
	]);
});

test('bounded format escapes retain raw character pairs on supported names and alignments', () => {
	for (const expression of ['name', '[Class]', 'café', '\u{10400}２', 'customer.[Address].City', 'row!Name', '[row]![名].Value']) {
		for (const alignment of ['', ',10', ',\t-0010\u2003']) {
			for (const character of ['0', 'A', 'z', '#', '%', '.', ',', ':', ';', '/', '+', '-', '\\', ' ', '_', '(', ')', '?', '!', '$', '&', '@', '*', '=', '<', '>', '^', '|', '~', '`', '[', ']']) {
				const format = '\\' + character;
				for (const contents of [format, '0.00' + format, '\u2003' + format + '\tHH\\:mm']) {
					const source = '$"{' + expression + alignment + ':' + contents + '}"';
					assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
				}
			}
		}
	}
});

test('format escape pairing respects consecutive backslashes and mixed outer escapes', () => {
	for (const format of ['0.00\\%', 'HH\\:mm', '\\(0.00\\)', '\\\\', '\\\\\\#', '\\n\\r\\t', '\\?\\!\\_', '\\\\'.repeat(2000)]) {
		const source = '$"{{text}} ""{name:' + format + '}"" {plain} {other,10:C}"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
	for (const count of [1, 2, 3, 4, 5, 6]) {
		const source = '$"{name:' + '\\'.repeat(count) + '}"';
		if (count % 2 === 0) assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
		else assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('unsupported escaped delimiters, Unicode and controls retain whole-candidate fallback', () => {
	for (const character of [
		'"',
		"'",
		'{',
		'}',
		'é',
		'２',
		'😀',
		'\uD800',
		'\uDC00',
		'\u2018',
		'\u201D',
		'\u0301',
		'\uFEFF',
		'\u200B',
		'\u00A0',
		'\u2003',
		'\u3000',
		'\t',
		'\u0085',
		'\v',
		'\f',
		'\0',
		'\x1F',
		'\x7F'
	]) {
		for (const contents of ['\\' + character, '0.00 \\' + character + ' MM', '\\\\\\' + character]) {
			const source = '$"{good:0.00} {row!Name,-10:' + contents + '}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const hole of ['name:', 'row! Name:\\#', 'F():\\#', 'name,+ 10:\\#', 'name,1_0:\\#', 'name\\?:0', 'name,10,20:\\#']) {
		const source = '$"{' + hole + '}"';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('format escapes recover at EOF and every physical newline without escaping line terminators', () => {
	for (const source of ['$"{name:\\', '$"{name:0.00\\', '$"{name:HH\\:', '$"{name:HH\\:mm}', '$"{good:0\\%} {name:\\']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(source + newline + tail), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
			const interrupted = source + newline + 'mm}"';
			assert.deepEqual(tokenize(interrupted), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(interrupted.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('format escapes preserve UTF-16 offsets and adjacent token boundaries', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301,\u2003-0010 :0.00\\%\t\\\\}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const tail of ['\r\n', '\r', '\n', '\u2028', '\u2029', ' + 42UL', " _ 'comment\r\n", '$"{other:HH\\:mm}"']) {
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'interpolatedString', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + literal.length }))]);
	}
});

test('format escapes leave opaque contents, prefix precedence and ordinary backslashes intact', () => {
	for (const [source, kind] of [
		['"$""{name:0\\%}"""', 'string'],
		['\'$"{name:HH\\:mm}"', 'comment'],
		['REM $"{name:\\\\}"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{other:0\\%}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{other:0\\%}"', offset: 5 }
	]);
	assert.deepEqual(tokenize('10\\2'), [
		{ kind: 'number', text: '10', offset: 0 },
		{ kind: 'other', text: '\\', offset: 2 },
		{ kind: 'number', text: '2', offset: 3 }
	]);
});

test('single-quoted format literals preserve bounded contents on supported holes and alignments', () => {
	for (const expression of ['name', '[Class]', 'café', '\u{10400}２', 'customer.[Address].City', 'row!Name', '[row]![名].Value']) {
		for (const alignment of ['', ',10', ',\t-0010\u2003']) {
			for (const format of ["'kg'", "0.00 'kg'", "'Date:' yyyy-MM-dd", "'(#,##0.00) %;?!_[]'", "' !#$%&()*+,-./012:;<=>?@AZ[]^_`az|~'", "'" + 'text'.repeat(1000) + "'"]) {
				const source = '$"{' + expression + alignment + ':' + format + '}"';
				assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			}
		}
	}
});

test('single-quoted format literals accept empty and adjacent segments and preserve Zs spaces and tabs', () => {
	for (const format of ["''", "''''", "'it''s'", "'kg'0.00'unit'", "'x'\\%'y'", "'text'".repeat(2000)]) {
		const source = '$"{{text}} ""{name:' + format + '}"" {plain} {other,10:C}"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		for (const contents of [space, space + 'kg', 'kg' + space, 'k' + space + 'g']) {
			const source = '$"{row![Name],-10:\'' + contents + '\'}"';
			assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
		}
	}
});

test('unsupported quoted format contents and malformed preceding clauses retain whole-candidate fallback', () => {
	for (const character of ['"', '{', '}', 'é', '２', '😀', '\uD800', '\uDC00', '\u2018', '\u2019', '\u201C', '\u201D', '\u0301', '\uFEFF', '\u200B', '\u0085', '\v', '\f', '\0', '\x1F', '\x7F']) {
		for (const contents of [character, 'kg' + character, character + 'units']) {
			const source = '$"{good:0.00} {row!Name,-10:\'' + contents + '\'}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const expression of ['', 'row! Name', 'obj.', 'F()', 'name$', 'name,+ 10', 'name,1_0', 'name,10,20']) {
		const source = '$"{' + expression + ":'kg'}\"";
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('single-quoted formats recover at EOF and every physical newline', () => {
	for (const source of ['$"{name:\'', '$"{name:\'kg', "$\"{name:'kg'", "$\"{name:'kg'}", "$\"{name:'''", '$"{good:0.00} {name:\'open']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(source + newline + tail), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
			const interrupted = source + newline + 'kg\'}"';
			assert.deepEqual(tokenize(interrupted), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(interrupted.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('single-quoted format literals preserve UTF-16 offsets and adjacent tokens', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301,\u2003-0010 :0.00 \'\u00A0kg\t\'}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const tail of ['\r\n', '\r', '\n', '\u2028', '\u2029', ' + 42UL', " _ 'comment\r\n", '$"{other:\'kg\'}"']) {
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'interpolatedString', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + literal.length }))]);
	}
});

test('quoted format recognition leaves opaque contents, prefix precedence and apostrophe comments intact', () => {
	for (const [source, kind] of [
		['"$""{name:0.00 \'kg\'}"""', 'string'],
		["'$\"{name:'kg'}\"", 'comment'],
		['REM $"{name:\'kg\'}"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{other:\'kg\'}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{other:\'kg\'}"', offset: 5 }
	]);
	assert.deepEqual(tokenize("name:'kg'"), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'other', text: ':', offset: 4 },
		{ kind: 'comment', text: "'kg'", offset: 5 }
	]);
});

test('double-quoted formats retain supported names, alignments and literal contents', () => {
	for (const expression of ['name', '[Class]', 'café', '\u{10400}２', 'customer.[Address].City', 'row!Name', '[row]![名].Value']) {
		for (const alignment of ['', ',10', ',\t-0010\u2003']) {
			for (const contents of ['kg', 'Date:', "it's REM 'text'", ' !#$%&()*+,-./012:;<=>?@AZ[]^_`az|~', 'text'.repeat(1000)]) {
				const source = '$"{' + expression + alignment + ':0.00 ""' + contents + '""}"';
				assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			}
		}
	}
});

test('double-quoted formats retain empty, adjacent and mixed segments with Zs spaces and tabs', () => {
	for (const format of ['""""', '""""""""', '""kg""0.00""units""', '""x""\\%\'y\'', '\'x\'""y""', '""text""'.repeat(2000)]) {
		const source = '$"{{text}} ""{name:' + format + '}"" {plain} {other,10:C}"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
	for (const space of [' ', '\t', '\u00A0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200A', '\u202F', '\u205F', '\u3000']) {
		for (const contents of [space, space + 'kg', 'kg' + space, 'k' + space + 'g']) {
			const source = '$"{row![Name],-10:""' + contents + '""}"';
			assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
		}
	}
});

test('unsupported double-quoted contents and malformed prefixes retain whole-candidate fallback', () => {
	for (const part of ['"', '{', '}', 'é', '２', '😀', '\uD800', '\uDC00', '\u2018', '\u2019', '\u201C', '\u201D', '\u0301', '\uFEFF', '\u200B', '\u0085', '\v', '\f', '\0', '\x1F', '\x7F']) {
		for (const contents of [part, 'kg' + part, part + 'units']) {
			const source = '$"{good:0.00} {row!Name,-10:""' + contents + '""}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const expression of ['', 'row! Name', 'obj.', 'F()', 'name$', 'name,+ 10', 'name,1_0', 'name,10,20']) {
		const source = '$"{' + expression + ':""kg""}"';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('double-quoted formats reject incomplete delimiters and recover after every physical newline', () => {
	for (const format of ['"', '"kg"', '""', '""kg', '""kg"', '""kg"""', '""""""', '""kg"" "open']) {
		const source = '$"{good:N2} {name:' + format;
		for (const ending of ['', '}"']) {
			const candidate = source + ending;
			assert.deepEqual(tokenize(candidate), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(candidate.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const prefix = source + newline;
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(prefix + tail), [...tokenize(prefix), ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length }))]);
			const interrupted = source + newline + 'kg""}"';
			assert.deepEqual(tokenize(interrupted), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(interrupted.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const source of ['$"{name:""kg""', '$"{name:""kg""}', '$"{name:""kg""} {other:""open']) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('double-quoted formats preserve UTF-16 offsets and adjacent token boundaries', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301,\u2003-0010 :0.00 ""\u00A0kg\t""}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const tail of ['\r\n', '\r', '\n', '\u2028', '\u2029', ' + 42UL', " _ 'comment\r\n", '$"{other:""kg""}"']) {
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'interpolatedString', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + literal.length }))]);
	}
});

test('double-quoted formats leave ordinary strings, comments and attached type characters intact', () => {
	const literal = '$"{name:0.00 ""kg""}"';
	for (const [source, kind] of [
		['"' + literal.replaceAll('"', '""') + '"', 'string'],
		["'" + literal, 'comment'],
		['REM ' + literal, 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name' + literal), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: literal.slice(1), offset: 5 }
	]);
	assert.deepEqual(tokenize('"""kg"""'), [{ kind: 'string', text: '"""kg"""', offset: 0 }]);
});

test('single-quoted formats retain bounded backslash pairs on supported holes and alignments', () => {
	const pairs = Array.from({ length: 95 }, (_, index) => String.fromCharCode(index + 32)).filter((part) => !/["'{}]/.test(part));
	for (const expression of ['name', '[Class]', 'café', '\u{10400}２', 'customer.[Address].City', 'row!Name', '[row]![名].Value']) {
		for (const alignment of ['', ',10', ',\t-0010\u2003']) {
			for (const part of pairs) {
				const source = '$"{' + expression + alignment + ":0.00 'kg\\" + part + '\'}"';
				assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			}
		}
	}
});

test('quoted backslash pairs remain raw across repeated, adjacent and mixed format segments', () => {
	for (const format of ["'\\n\\r\\t'", "'\\\\'", "'\\\\\\%'", "'\\%'".repeat(2000), "'\\%'0.00'\\?'", '\'\\%\'""kg""\\%', "'\u00A0\\%\t'"]) {
		const source = '$"{{text}} ""{name:' + format + '}"" {other,10:C}"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
	for (const count of [1, 2, 3, 4, 99, 100]) {
		const source = '$"{name:\'' + '\\'.repeat(count) + '\'}"';
		if (count % 2 === 0) assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
		else assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('unsupported pairs in single-quoted formats retain whole-candidate fallback', () => {
	for (const part of [
		'"',
		"'",
		'{',
		'}',
		'\t',
		'\u00A0',
		'\u2003',
		'é',
		'２',
		'😀',
		'\uD800',
		'\uDC00',
		'\u2018',
		'\u2019',
		'\u201C',
		'\u201D',
		'\u0301',
		'\uFEFF',
		'\u200B',
		'\u0085',
		'\v',
		'\f',
		'\0',
		'\x1F',
		'\x7F'
	]) {
		for (const contents of ['\\' + part, 'kg\\' + part, '\\' + part + 'units']) {
			const source = '$"{good:N2} {row!Name,-10:\'' + contents + '\'}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const expression of ['', 'row! Name', 'obj.', 'F()', 'name$', 'name,+ 10', 'name,1_0', 'name,10,20']) {
		const source = '$"{' + expression + ":'kg\\%'}\"";
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('single-quoted backslash pairs recover at EOF and physical newlines', () => {
	for (const source of ['$"{name:\'\\', '$"{name:\'kg\\%', "$\"{name:'kg\\%'", "$\"{name:'kg\\%'}", '$"{good:N2} {name:\'\\']) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const prefix = source + newline;
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(prefix + tail), [...tokenize(prefix), ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length }))]);
			const interrupted = source + newline + 'kg\'}"';
			assert.deepEqual(tokenize(interrupted), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(interrupted.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('single-quoted backslash pairs preserve UTF-16 offsets and adjacent tokens', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301,\u2003-0010 :0.00 \'kg\\%\'}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const tail of ['\r\n', '\r', '\n', '\u2028', '\u2029', ' + 42UL', " _ 'comment\r\n", '$"{other:\'kg\\%\'}"']) {
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'interpolatedString', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + literal.length }))]);
	}
});

test('single-quoted backslash pair recognition leaves opaque text and prefix precedence intact', () => {
	const literal = '$"{name:\'kg\\%\'}"';
	for (const [source, kind] of [
		['"' + literal.replaceAll('"', '""') + '"', 'string'],
		["'" + literal, 'comment'],
		['REM ' + literal, 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name' + literal), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: literal.slice(1), offset: 5 }
	]);
});

test('double-quoted formats retain all bounded backslash pairs with supported holes and alignments', () => {
	const pairs = Array.from({ length: 95 }, (_, index) => String.fromCharCode(index + 32)).filter((part) => !/["'{}]/.test(part));
	for (const expression of ['name', '[Class]', 'café', '\u{10400}２', 'customer.[Address].City', 'row!Name', '[row]![名].Value']) {
		for (const alignment of ['', ',10', ',\t-0010\u2003']) {
			for (const part of pairs) {
				const source = '$"{' + expression + alignment + ':0.00 ""kg\\' + part + '""}"';
				assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
			}
		}
	}
});

test('double-quoted backslash pairs remain raw in repeated and mixed segments', () => {
	for (const format of ['""\\n\\r\\t""', '""\\\\""', '""\\\\\\%""', '""\\%""'.repeat(2000), '""\\%""0.00""\\?""', '""\\%""\'kg\\%\'\\%', '""\u00A0\\%\t""', '""it\'s \\%""']) {
		const source = '$"{{text}} ""{name:' + format + '}"" {other,10:C}"';
		assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
	}
	for (const count of [1, 2, 3, 4, 99, 100]) {
		const source = '$"{name:""' + '\\'.repeat(count) + '""}"';
		if (count % 2 === 0) assert.deepEqual(tokenize(source), [{ kind: 'interpolatedString', text: source, offset: 0 }]);
		else assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('unsupported double-quoted backslash pairs and malformed prefixes retain whole-candidate fallback', () => {
	for (const part of [
		'"',
		"'",
		'{',
		'}',
		'\t',
		'\u00A0',
		'\u2003',
		'é',
		'２',
		'😀',
		'\uD800',
		'\uDC00',
		'\u2018',
		'\u2019',
		'\u201C',
		'\u201D',
		'\u0301',
		'\uFEFF',
		'\u200B',
		'\u0085',
		'\v',
		'\f',
		'\0',
		'\x1F',
		'\x7F'
	]) {
		for (const contents of ['\\' + part, 'kg\\' + part, '\\' + part + 'units']) {
			const source = '$"{good:N2} {row!Name,-10:""' + contents + '""}"';
			assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
	for (const expression of ['', 'row! Name', 'obj.', 'F()', 'name$', 'name,+ 10', 'name,1_0', 'name,10,20']) {
		const source = '$"{' + expression + ':""kg\\%""}"';
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('double-quoted backslash pairs recover at EOF and every physical newline', () => {
	for (const source of ['$"{name:""\\', '$"{name:""kg\\%', '$"{name:""kg\\%"', '$"{name:""kg\\%""', '$"{name:""kg\\%""}', '$"{good:N2} {name:""\\']) {
		assert.deepEqual(tokenize(source), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(source.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const prefix = source + newline;
			const tail = '#Const x = 42UL';
			assert.deepEqual(tokenize(prefix + tail), [...tokenize(prefix), ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length }))]);
			const interrupted = source + newline + 'kg""}"';
			assert.deepEqual(tokenize(interrupted), [{ kind: 'other', text: '$', offset: 0 }, ...tokenize(interrupted.slice(1)).map((token) => ({ ...token, offset: token.offset + 1 }))]);
		}
	}
});

test('double-quoted backslash pairs preserve UTF-16 offsets and adjacent tokens', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301,\u2003-0010 :0.00 ""kg\\%""}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const tail of ['\r\n', '\r', '\n', '\u2028', '\u2029', ' + 42UL', " _ 'comment\r\n", '$"{other:""kg\\%""}"']) {
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'interpolatedString', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + literal.length }))]);
	}
});

test('double-quoted backslash pairs leave opaque text, ordinary backslashes and prefix precedence intact', () => {
	const literal = '$"{name:""kg\\%""}"';
	for (const [source, kind] of [
		['"' + literal.replaceAll('"', '""') + '"', 'string'],
		["'" + literal, 'comment'],
		['REM ' + literal, 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name' + literal), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: literal.slice(1), offset: 5 }
	]);
	assert.deepEqual(tokenize('10\\2'), [
		{ kind: 'number', text: '10', offset: 0 },
		{ kind: 'other', text: '\\', offset: 2 },
		{ kind: 'number', text: '2', offset: 3 }
	]);
});

test('incomplete interpolation formats recover at EOF and every physical newline', () => {
	for (const source of ['$"{name:', '$"{name:N', '$"{name:N2', '$"{name,10:', '$"{name,-10:C', '$"{name:N2}', '$"{name:N2} {other:']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'other', text: '$', offset: 0 },
			{ kind: 'string', text: source.slice(1), offset: 1 }
		]);
		for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
			const tail = '#Const x = 1';
			assert.deepEqual(tokenize(source + newline + tail), [
				{ kind: 'other', text: '$', offset: 0 },
				{ kind: 'string', text: source.slice(1), offset: 1 },
				{ kind: 'newline', text: newline, offset: source.length },
				...tokenize(tail).map((token) => ({ ...token, offset: token.offset + source.length + newline.length }))
			]);
		}
	}
});

test('interpolation formats preserve UTF-16 offsets and adjacent token boundaries', () => {
	const literal = '$"😀 {[\u{10400}２]!e\u0301,\u2003-0010 :N2}"';
	assert.deepEqual(tokenize('\uFEFF' + literal + 'c\u2019x'), [
		{ kind: 'other', text: '\uFEFF', offset: 0 },
		{ kind: 'interpolatedString', text: literal, offset: 1 },
		{ kind: 'word', text: 'c', offset: 1 + literal.length },
		{ kind: 'comment', text: '\u2019x', offset: 2 + literal.length }
	]);
	for (const tail of ['\r\n', '\r', '\n', '\u2028', '\u2029', ' + 42UL', " _ 'comment\r\n", '$"{other,-10:C}"']) {
		assert.deepEqual(tokenize(literal + tail), [{ kind: 'interpolatedString', text: literal, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + literal.length }))]);
	}
});

test('interpolation formats leave opaque contents, prefix precedence and ordinary colons intact', () => {
	for (const [source, kind] of [
		['"$""{name:N2}"""', 'string'],
		['\'$"{name:N2}"', 'comment'],
		['REM $"{name:N2}"', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('name$"{other:N2}"'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 4 },
		{ kind: 'string', text: '"{other:N2}"', offset: 5 }
	]);
	assert.deepEqual(tokenize('name:N2'), [
		{ kind: 'word', text: 'name', offset: 0 },
		{ kind: 'other', text: ':', offset: 4 },
		{ kind: 'word', text: 'N2', offset: 5 }
	]);
});

test('exclamation type characters precede ASCII digits without changing numeric scanning', () => {
	for (const tail of ['0', '001', '9_000UL', '12.50e-02F', '1e+', '1_', '1_name', '1:REM text', '1\u2019comment']) {
		assert.deepEqual(tokenize('value!' + tail), [
			{ kind: 'word', text: 'value', offset: 0 },
			{ kind: 'typeCharacter', text: '!', offset: 5 },
			...tokenize(tail).map((token) => ({ ...token, offset: token.offset + 6 }))
		]);
	}
});

test('exclamation type characters recognize Unicode decimal digits with UTF-16 offsets', () => {
	for (const digit of ['0', '9', '０', '２', '\u0660', '\u06F9', '\u0966', '\u{1D7CE}', '\u{1E950}']) {
		assert.deepEqual(tokenize('"😀" \u{10400}!' + digit + ' x'), [
			{ kind: 'string', text: '"😀"', offset: 0 },
			{ kind: 'whitespace', text: ' ', offset: 4 },
			{ kind: 'word', text: '\u{10400}', offset: 5 },
			{ kind: 'typeCharacter', text: '!', offset: 7 },
			...tokenize(digit).map((token) => ({ ...token, offset: token.offset + 8 })),
			{ kind: 'whitespace', text: ' ', offset: 8 + digit.length },
			{ kind: 'word', text: 'x', offset: 9 + digit.length }
		]);
	}
});

test('exclamation numeric adjacency preserves Unicode member starts and other suffix limits', () => {
	for (const member of ['Name1', 'é２', '日本語', '\u{10400}0', '\u21600', '_1', '‿２', '[1]', '[Name]']) {
		assert.deepEqual(tokenize('obj!' + member).slice(0, 2), [
			{ kind: 'word', text: 'obj', offset: 0 },
			{ kind: 'other', text: '!', offset: 3 }
		]);
	}
	for (const suffix of ['%', '&', '@', '#', '$']) {
		for (const digit of ['1', '２', '\u{1D7CE}']) {
			assert.deepEqual(tokenize('name' + suffix + digit).slice(0, 2), [
				{ kind: 'word', text: 'name', offset: 0 },
				{ kind: 'other', text: suffix, offset: 4 }
			]);
		}
	}
});

test('exclamation numeric adjacency retains attachment and opaque-context exclusions', () => {
	for (const source of ['!1', '_!1', '‿!1', '[name]!1', 'name !1', 'name\u2003!1', '42!1', '"a"c !1', '"name!1"', '\u201Cname!２\u201D', "'name!1", 'REM name!1']) {
		assert.ok(
			tokenize(source).every((token) => token.kind !== 'typeCharacter'),
			source
		);
	}
	assert.deepEqual(tokenize('REM!1'), [
		{ kind: 'word', text: 'REM', offset: 0 },
		{ kind: 'typeCharacter', text: '!', offset: 3 },
		{ kind: 'number', text: '1', offset: 4 }
	]);
	// An unsupported character-literal boundary leaves c as a normal word.
	assert.deepEqual(tokenize('"a"c!1'), [
		{ kind: 'string', text: '"a"', offset: 0 },
		{ kind: 'word', text: 'c', offset: 3 },
		{ kind: 'typeCharacter', text: '!', offset: 4 },
		{ kind: 'number', text: '1', offset: 5 }
	]);
});

test('exclamation numeric adjacency recovers comments and directives at physical newlines', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		assert.deepEqual(tokenize('n!42UL\u2019😀 _' + newline + '#Const x = 1'), [
			{ kind: 'word', text: 'n', offset: 0 },
			{ kind: 'typeCharacter', text: '!', offset: 1 },
			{ kind: 'number', text: '42UL', offset: 2 },
			{ kind: 'comment', text: '\u2019😀 _', offset: 6 },
			{ kind: 'newline', text: newline, offset: 11 },
			...tokenize('#Const x = 1').map((token) => ({ ...token, offset: token.offset + 11 + newline.length }))
		]);
	}
});

test('exclamation numeric adjacency does not widen unsupported nondigit boundaries', () => {
	for (const tail of ['²', '\u0301', '\uFEFF', '\u200B', '\u0085', '\v', '\f', '\uD835', '😀', '!', '$', '#', '%', '&', '@', ']', '{', '}']) {
		assert.deepEqual(tokenize('name!' + tail).slice(0, 2), [
			{ kind: 'word', text: 'name', offset: 0 },
			{ kind: 'other', text: '!', offset: 4 }
		]);
	}
});

test('identifier type characters preserve exclamation member access and REM exclusions', () => {
	for (const member of ['Name', 'REM', 'café', '\u{10400}', '_name', '[Name]']) {
		assert.deepEqual(tokenize('obj!' + member + ' text').slice(0, 2), [
			{ kind: 'word', text: 'obj', offset: 0 },
			{ kind: 'other', text: '!', offset: 3 }
		]);
	}
	assert.deepEqual(tokenize('obj! REM text'), [
		{ kind: 'word', text: 'obj', offset: 0 },
		{ kind: 'typeCharacter', text: '!', offset: 3 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'word', text: 'REM', offset: 5 },
		{ kind: 'whitespace', text: ' ', offset: 8 },
		{ kind: 'word', text: 'text', offset: 9 }
	]);
	assert.deepEqual(tokenize('REM$ '), [
		{ kind: 'word', text: 'REM', offset: 0 },
		{ kind: 'typeCharacter', text: '$', offset: 3 },
		{ kind: 'whitespace', text: ' ', offset: 4 }
	]);
});

test('identifier type-character text remains opaque in literals and comments', () => {
	for (const [source, kind] of [
		['"name$ value%"', 'string'],
		["'name!", 'comment'],
		['\u2019name#', 'comment'],
		['REM name&', 'comment'],
		['42%', 'number'],
		['42#', 'number'],
		['"a"c', 'character'],
		['#1/2/2026#', 'date']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
	assert.deepEqual(tokenize('#Const name$ = 1').slice(0, 4), [
		{ kind: 'directive', text: '#Const', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 6 },
		{ kind: 'word', text: 'name', offset: 7 },
		{ kind: 'typeCharacter', text: '$', offset: 11 }
	]);
});

test('initial BOM permits REM comments with original casing and opaque contents', () => {
	for (const comment of ['REM', 'rem comment', 'ReM\t"😀" \' [名] : REM _', 'REM \uFEFFtext']) {
		assert.deepEqual(tokenize('\uFEFF' + comment), [
			{ kind: 'other', text: '\uFEFF', offset: 0 },
			{ kind: 'comment', text: comment, offset: 1 }
		]);
	}
});

test('initial BOM retains Zs and tab spacing around REM as separate tokens', () => {
	for (const space of [
		' ',
		'\t',
		'\u00A0',
		'\u1680',
		'\u2000',
		'\u2001',
		'\u2002',
		'\u2003',
		'\u2004',
		'\u2005',
		'\u2006',
		'\u2007',
		'\u2008',
		'\u2009',
		'\u200A',
		'\u202F',
		'\u205F',
		'\u3000',
		' \u2003\t'
	]) {
		for (const indent of ['', space]) {
			const comment = 'rEm' + space + '😀 _';
			assert.deepEqual(tokenize('\uFEFF' + indent + comment), [
				{ kind: 'other', text: '\uFEFF', offset: 0 },
				...(indent ? [{ kind: 'whitespace', text: indent, offset: 1 }] : []),
				{ kind: 'comment', text: comment, offset: 1 + indent.length }
			]);
		}
	}
});

test('initial BOM REM comments preserve exact UTF-16 offsets and newline recovery', () => {
	for (const newline of ['\r\n', '\r', '\n', '\u2028', '\u2029']) {
		for (const comment of ['REM', 'ReM 😀 _']) {
			assert.deepEqual(tokenize('\uFEFF' + comment + newline + '#Const x = 1'), [
				{ kind: 'other', text: '\uFEFF', offset: 0 },
				{ kind: 'comment', text: comment, offset: 1 },
				{ kind: 'newline', text: newline, offset: 1 + comment.length },
				...tokenize('#Const x = 1').map((token) => ({ ...token, offset: token.offset + 1 + comment.length + newline.length }))
			]);
		}
	}
});

test('repeated or misplaced BOMs do not directly introduce REM comments', () => {
	for (const prefix of [
		' \uFEFF',
		'\t\uFEFF',
		'\uFEFF\uFEFF',
		'\uFEFF \uFEFF',
		'\n\uFEFF',
		'\r\n \uFEFF',
		'\u2028\uFEFF',
		':\uFEFF',
		'.\uFEFF',
		'!\uFEFF',
		'\uFEFF\u200B',
		'\uFEFF\v',
		'\uFEFF\f',
		'\uFEFF\u0085'
	]) {
		const tokens = tokenize(prefix + 'REM text');
		assert.ok(
			tokens.every((token) => token.kind !== 'comment'),
			prefix
		);
		assert.deepEqual(tokens.slice(-3), [
			{ kind: 'word', text: 'REM', offset: prefix.length },
			{ kind: 'whitespace', text: ' ', offset: prefix.length + 3 },
			{ kind: 'word', text: 'text', offset: prefix.length + 4 }
		]);
	}
});

test('initial BOM does not widen REM keyword or trailing boundary recognition', () => {
	for (const tail of [
		'Remember text',
		'REM1 text',
		'REM_name text',
		'REMé text',
		'REM\u0301 text',
		'REM\u200C text',
		'REM\uFEFF text',
		'REM:',
		'REM"text"',
		'REM\u200Btext',
		'REM\vtext',
		'REM\ftext',
		'REM\u0085text'
	]) {
		assert.ok(
			tokenize('\uFEFF' + tail).every((token) => token.kind !== 'comment'),
			tail
		);
	}
});

test('initial BOM preserves REM member-access exclusions and opaque tokens', () => {
	for (const source of ['obj.REM text', 'obj.\u2003REM text', 'obj!REM text', 'obj!\tREM text', '[REM] text', '"REM text"', "'REM text", '\u201CREM text\u201D', '\u2019REM text', 'REM \uFEFFREM']) {
		assert.deepEqual(tokenize('\uFEFF' + source), [{ kind: 'other', text: '\uFEFF', offset: 0 }, ...tokenize(source).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
	// Ordinary whitespace-separated trailing comments retain their existing behavior.
	assert.deepEqual(tokenize('\uFEFF\uFEFF REM x').at(-1), { kind: 'comment', text: 'REM x', offset: 3 });
});

test('REM comments preserve casing and opaque contents through end of line', () => {
	for (const source of ['REM', 'rem comment', 'ReM\t"quotes" \' apostrophe [Class] : REM 😀 _']) {
		assert.deepEqual(tokenize(source), [{ kind: 'comment', text: source, offset: 0 }]);
	}
});

test('REM comments follow indentation, statement separators and code', () => {
	for (const prefix of ['  ', '\t', ':', 'label: ', 'x = 1 ', 'x = 1:\t']) {
		const source = `${prefix}REM comment`;
		const tokens = tokenize(source);
		assert.deepEqual(tokens.at(-1), { kind: 'comment', text: 'REM comment', offset: prefix.length });
		assert.deepEqual(tokens.slice(0, -1), tokenize(prefix));
		assert.equal(tokens.map((token) => token.text).join(''), source);
	}
});

test('REM comments stop before CRLF, CR and LF even after continuation text', () => {
	for (const eol of ['\r\n', '\r', '\n']) {
		for (const comment of ['REM', 'REM comment _']) {
			assert.deepEqual(tokenize(`${comment}${eol}Next`), [
				{ kind: 'comment', text: comment, offset: 0 },
				{ kind: 'newline', text: eol, offset: comment.length },
				{ kind: 'word', text: 'Next', offset: comment.length + eol.length }
			]);
		}
	}
});

test('REM-like names and unsupported boundaries do not start comments', () => {
	for (const source of [
		'Remember value',
		'REM1 value',
		'REM_name value',
		'_REM value',
		'REMé value',
		'éREM value',
		'REM$ value',
		'REM: value',
		'REM"value"',
		'obj.Rem value',
		'obj. Rem value',
		'obj!Rem value',
		'obj!\tRem value',
		'[Rem] value'
	]) {
		assert.equal(
			tokenize(source).some((token) => token.kind === 'comment'),
			false,
			source
		);
	}
});

test('REM inside strings, bracketed names and apostrophe comments stays opaque', () => {
	assert.deepEqual(tokenize('"REM text" [Rem] \' REM more'), [
		{ kind: 'string', text: '"REM text"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 10 },
		{ kind: 'bracketedIdentifier', text: '[Rem]', offset: 11 },
		{ kind: 'whitespace', text: ' ', offset: 16 },
		{ kind: 'comment', text: "' REM more", offset: 17 }
	]);
});

test('decimal digit runs preserve raw spelling without numeric conversion', () => {
	for (const source of ['0', '7', '42', '00042', '9007199254740993', '123456789012345678901234567890']) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('numbers keep signs, operators and punctuation in separate tokens', () => {
	assert.deepEqual(tokenize('(-12,+003)*4'), [
		{ kind: 'other', text: '(', offset: 0 },
		{ kind: 'other', text: '-', offset: 1 },
		{ kind: 'number', text: '12', offset: 2 },
		{ kind: 'other', text: ',', offset: 4 },
		{ kind: 'other', text: '+', offset: 5 },
		{ kind: 'number', text: '003', offset: 6 },
		{ kind: 'other', text: ')', offset: 9 },
		{ kind: 'other', text: '*', offset: 10 },
		{ kind: 'number', text: '4', offset: 11 }
	]);
});

test('numbers preserve newline boundaries and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('"😀" 12\r\n34\r5\n6'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'number', text: '12', offset: 5 },
		{ kind: 'newline', text: '\r\n', offset: 7 },
		{ kind: 'number', text: '34', offset: 9 },
		{ kind: 'newline', text: '\r', offset: 11 },
		{ kind: 'number', text: '5', offset: 12 },
		{ kind: 'newline', text: '\n', offset: 13 },
		{ kind: 'number', text: '6', offset: 14 }
	]);
});

test('digits inside identifiers, strings and comments remain opaque', () => {
	assert.deepEqual(tokenize('item42 [Value123] "456" \' 789'), [
		{ kind: 'word', text: 'item42', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 6 },
		{ kind: 'bracketedIdentifier', text: '[Value123]', offset: 7 },
		{ kind: 'whitespace', text: ' ', offset: 17 },
		{ kind: 'string', text: '"456"', offset: 18 },
		{ kind: 'whitespace', text: ' ', offset: 23 },
		{ kind: 'comment', text: "' 789", offset: 24 }
	]);
	assert.deepEqual(tokenize('REM 123'), [{ kind: 'comment', text: 'REM 123', offset: 0 }]);
});

test('only ASCII decimal digits are recognized in this slice', () => {
	assert.deepEqual(tokenize('１２٣'), [
		{ kind: 'other', text: '１', offset: 0 },
		{ kind: 'other', text: '２', offset: 1 },
		{ kind: 'other', text: '٣', offset: 2 }
	]);
});

test('unsupported numeric forms retain separate components', () => {
	assert.deepEqual(tokenize('12.  1E_ 42FD 1_bad &Q77'), [
		{ kind: 'number', text: '12', offset: 0 },
		{ kind: 'other', text: '.', offset: 2 },
		{ kind: 'whitespace', text: '  ', offset: 3 },
		{ kind: 'number', text: '1', offset: 5 },
		{ kind: 'word', text: 'E_', offset: 6 },
		{ kind: 'whitespace', text: ' ', offset: 8 },
		{ kind: 'number', text: '42', offset: 9 },
		{ kind: 'word', text: 'FD', offset: 11 },
		{ kind: 'whitespace', text: ' ', offset: 13 },
		{ kind: 'number', text: '1', offset: 14 },
		{ kind: 'word', text: '_bad', offset: 15 },
		{ kind: 'whitespace', text: ' ', offset: 19 },
		{ kind: 'other', text: '&', offset: 20 },
		{ kind: 'word', text: 'Q77', offset: 21 }
	]);
});

test('decimal integral suffixes preserve all supported spellings', () => {
	for (const suffix of ['S', 'I', 'L', 'US', 'UI', 'UL', 's', 'i', 'l', 'us', 'ui', 'ul', 'uS', 'Ui', 'uL', '%', '&']) {
		const source = `00042${suffix}`;
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('integral suffixes stop before supported separators and punctuation', () => {
	for (const suffix of ['S', 'I', 'L', 'US', 'UI', 'UL', '%', '&']) {
		for (const tail of [' ', '\t', '\r\n', '\r', '\n', ',', ')', '.', '+', '-', '*', '/', '\\', '^', '=', '<', '>', ':']) {
			const number = `12${suffix}`;
			assert.deepEqual(tokenize(`${number}${tail}`), [{ kind: 'number', text: number, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: number.length + token.offset }))]);
		}
	}
});

test('suffix-like prefixes and unsupported suffixes keep separate tokens', () => {
	for (const tail of ['ULong', 'UI2', 'US_name', 'U', 'UU', 'SI', 'LL', 'ULUL', 'Sé', 'S\u0301', 'S１', 'S%', '%I', '&2', '$']) {
		assert.deepEqual(tokenize(`42${tail}`), [{ kind: 'number', text: '42', offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: 2 + token.offset }))]);
	}
});

test('suffix recognition preserves signs, UTF-16 offsets and comment boundaries', () => {
	assert.deepEqual(tokenize('"😀" -12uL\r\n34%\'x'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '12uL', offset: 6 },
		{ kind: 'newline', text: '\r\n', offset: 10 },
		{ kind: 'number', text: '34%', offset: 12 },
		{ kind: 'comment', text: "'x", offset: 15 }
	]);
});

test('suffix text inside identifiers, strings and comments stays opaque', () => {
	for (const [source, kind] of [
		['value42UL', 'word'],
		['[value42UL]', 'bracketedIdentifier'],
		['"42UL 12% 34&"', 'string'],
		["'42UL 12% 34&", 'comment'],
		['REM 42UL 12% 34&', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('whitespace separates suffix-like words and concatenation operators', () => {
	assert.deepEqual(tokenize('42 UL & 2'), [
		{ kind: 'number', text: '42', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 2 },
		{ kind: 'word', text: 'UL', offset: 3 },
		{ kind: 'whitespace', text: ' ', offset: 5 },
		{ kind: 'other', text: '&', offset: 6 },
		{ kind: 'whitespace', text: ' ', offset: 7 },
		{ kind: 'number', text: '2', offset: 8 }
	]);
});

test('single decimal separators preserve grouping and leading zeros', () => {
	for (const source of ['1_000', '1_000_000', '0_0', '000_042', '1_2_3_4', '9_007_199_254_740_993', `1${'_234'.repeat(1000)}`]) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('grouped decimal integers include supported integral suffixes', () => {
	for (const suffix of ['S', 'i', 'L', 'uS', 'Ui', 'ul', '%', '&']) {
		const source = `001_234${suffix}`;
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('unsupported separator placements retain component tokens', () => {
	assert.deepEqual(tokenize('_123'), [{ kind: 'word', text: '_123', offset: 0 }]);
	for (const [source, prefix, tail] of [
		['12_', '12', '_'],
		['12__345', '12', '__345'],
		['12_UL', '12', '_UL'],
		['12_abc', '12', '_abc'],
		['12_３', '12', '_３'],
		['1_234_', '1_234', '_'],
		['1_234__5', '1_234', '__5']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: prefix, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: prefix.length + token.offset }))]);
	}
});

test('grouped integers preserve suffix boundary exclusions', () => {
	assert.deepEqual(tokenize('1_234ULong'), [
		{ kind: 'number', text: '1_234', offset: 0 },
		{ kind: 'word', text: 'ULong', offset: 5 }
	]);
	assert.deepEqual(tokenize('1_234UL_5'), [
		{ kind: 'number', text: '1_234', offset: 0 },
		{ kind: 'word', text: 'UL_5', offset: 5 }
	]);
});

test('decimal separators do not consume whitespace, newlines or comments', () => {
	assert.deepEqual(tokenize('"😀" -1_000UL\r\n2_\n3_4\'5_6'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '1_000UL', offset: 6 },
		{ kind: 'newline', text: '\r\n', offset: 13 },
		{ kind: 'number', text: '2', offset: 15 },
		{ kind: 'word', text: '_', offset: 16 },
		{ kind: 'newline', text: '\n', offset: 17 },
		{ kind: 'number', text: '3_4', offset: 18 },
		{ kind: 'comment', text: "'5_6", offset: 21 }
	]);
	assert.deepEqual(tokenize('1_ 2'), [
		{ kind: 'number', text: '1', offset: 0 },
		{ kind: 'word', text: '_', offset: 1 },
		{ kind: 'whitespace', text: ' ', offset: 2 },
		{ kind: 'number', text: '2', offset: 3 }
	]);
});

test('grouped digits in identifiers, strings and comments remain opaque', () => {
	for (const [source, kind] of [
		['value1_000', 'word'],
		['[value1_000]', 'bracketedIdentifier'],
		['"1_000"', 'string'],
		["' 1_000", 'comment'],
		['REM 1_000', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('hexadecimal integers preserve prefixes, casing, zeros and grouping', () => {
	for (const source of ['&H0', '&h00ff', '&HaBcDeF0123456789', '&H_FF', '&h_00ff_FF', '&H1_2_3', `&H${'ABCDEF'.repeat(1000)}`]) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('hexadecimal integers include integral suffixes after hex digits', () => {
	for (const suffix of ['S', 'i', 'L', 'Us', 'uI', 'ul', '%', '&']) {
		const source = `&H_Ff_00${suffix}`;
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
	// D and F are hexadecimal digits, not decimal floating-point suffixes.
	assert.deepEqual(tokenize('&H1D &H1F'), [
		{ kind: 'number', text: '&H1D', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'number', text: '&H1F', offset: 5 }
	]);
});

test('missing hexadecimal digits retain prefix fallback tokens', () => {
	for (const tail of ['H', 'h_', 'H__FF', 'HGG', 'H_Ｇ', 'H FF']) {
		assert.deepEqual(tokenize(`&${tail}`), [{ kind: 'other', text: '&', offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('unsupported hex tails preserve the recognized prefix and remaining text', () => {
	for (const [source, prefix, tail] of [
		['&HFFG', '&HFF', 'G'],
		['&HFF_', '&HFF', '_'],
		['&HFF__00', '&HFF', '__00'],
		['&HFF_UL', '&HFF', '_UL'],
		['&HFFULong', '&HFF', 'ULong'],
		['&HFFSé', '&HFF', 'Sé'],
		['&HFFR', '&HFF', 'R']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: prefix, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: prefix.length + token.offset }))]);
	}
});

test('hexadecimal tokens preserve signs, punctuation and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('"😀" -&h_FFuL,+&H0'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '&h_FFuL', offset: 6 },
		{ kind: 'other', text: ',', offset: 13 },
		{ kind: 'other', text: '+', offset: 14 },
		{ kind: 'number', text: '&H0', offset: 15 }
	]);
});

test('incomplete hex prefixes stop at newlines and comments remain opaque', () => {
	assert.deepEqual(tokenize("&H\r\n&H_FF' &H12"), [
		{ kind: 'other', text: '&', offset: 0 },
		{ kind: 'word', text: 'H', offset: 1 },
		{ kind: 'newline', text: '\r\n', offset: 2 },
		{ kind: 'number', text: '&H_FF', offset: 4 },
		{ kind: 'comment', text: "' &H12", offset: 9 }
	]);
	for (const [source, kind] of [
		['"&H_FF"', 'string'],
		["' &H_FF", 'comment'],
		['REM &H_FF', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('hex recognition preserves decimal suffix and spaced ampersand behavior', () => {
	assert.deepEqual(tokenize('1& &HFF & HFF'), [
		{ kind: 'number', text: '1&', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 2 },
		{ kind: 'number', text: '&HFF', offset: 3 },
		{ kind: 'whitespace', text: ' ', offset: 7 },
		{ kind: 'other', text: '&', offset: 8 },
		{ kind: 'whitespace', text: ' ', offset: 9 },
		{ kind: 'word', text: 'HFF', offset: 10 }
	]);
});

test('binary integers preserve prefix casing, leading zeros and separators', () => {
	for (const source of ['&B0', '&b1', '&B00101', '&b_0010_1100', '&B1_0_1', `&B${'01'.repeat(3000)}`]) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('binary integers include supported integral suffixes', () => {
	for (const suffix of ['S', 'i', 'L', 'Us', 'uI', 'ul', '%', '&']) {
		const source = `&b_0010_1100${suffix}`;
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('missing binary digits retain prefix fallback tokens', () => {
	for (const tail of ['B', 'b_', 'B__01', 'B2', 'B_2', 'B_１', 'B 01']) {
		assert.deepEqual(tokenize(`&${tail}`), [{ kind: 'other', text: '&', offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('unsupported binary tails preserve the valid prefix and remaining tokens', () => {
	for (const [source, prefix, tail] of [
		['&B102', '&B10', '2'],
		['&B10A', '&B10', 'A'],
		['&B10_', '&B10', '_'],
		['&B10__01', '&B10', '__01'],
		['&B10_UL', '&B10', '_UL'],
		['&B10ULong', '&B10', 'ULong'],
		['&B10Sé', '&B10', 'Sé'],
		['&B10F', '&B10', 'F']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: prefix, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: prefix.length + token.offset }))]);
	}
});

test('binary tokens preserve signs, punctuation and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('"😀" -&b_10uL,+&B0'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '&b_10uL', offset: 6 },
		{ kind: 'other', text: ',', offset: 13 },
		{ kind: 'other', text: '+', offset: 14 },
		{ kind: 'number', text: '&B0', offset: 15 }
	]);
});

test('binary prefixes recover at newlines and stay opaque in strings/comments', () => {
	for (const eol of ['\r\n', '\r', '\n']) {
		assert.deepEqual(tokenize(`&B_${eol}&B1`), [
			{ kind: 'other', text: '&', offset: 0 },
			{ kind: 'word', text: 'B_', offset: 1 },
			{ kind: 'newline', text: eol, offset: 3 },
			{ kind: 'number', text: '&B1', offset: 3 + eol.length }
		]);
	}
	for (const [source, kind] of [
		['"&B_10"', 'string'],
		["' &B_10", 'comment'],
		['REM &B_10', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('binary, hex and decimal scanning retain their own digit alphabets', () => {
	assert.deepEqual(tokenize('1& &B10 &HAB & B10'), [
		{ kind: 'number', text: '1&', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 2 },
		{ kind: 'number', text: '&B10', offset: 3 },
		{ kind: 'whitespace', text: ' ', offset: 7 },
		{ kind: 'number', text: '&HAB', offset: 8 },
		{ kind: 'whitespace', text: ' ', offset: 12 },
		{ kind: 'other', text: '&', offset: 13 },
		{ kind: 'whitespace', text: ' ', offset: 14 },
		{ kind: 'word', text: 'B10', offset: 15 }
	]);
});

test('octal integers preserve prefix casing, zeros and separators', () => {
	for (const source of ['&O0', '&o7', '&O01234567', '&o_007_654', '&O1_2_3', `&O${'01234567'.repeat(1000)}`]) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('octal integers include supported integral suffixes', () => {
	for (const suffix of ['S', 'i', 'L', 'Us', 'uI', 'ul', '%', '&']) {
		const source = `&o_007_654${suffix}`;
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('missing octal digits retain prefix fallback tokens', () => {
	for (const tail of ['O', 'o_', 'O__07', 'O8', 'O9', 'O_8', 'O_７', 'O 07']) {
		assert.deepEqual(tokenize(`&${tail}`), [{ kind: 'other', text: '&', offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + 1 }))]);
	}
});

test('unsupported octal tails preserve the valid prefix and remaining tokens', () => {
	for (const [source, prefix, tail] of [
		['&O078', '&O07', '8'],
		['&O079', '&O07', '9'],
		['&O07A', '&O07', 'A'],
		['&O07_', '&O07', '_'],
		['&O07__01', '&O07', '__01'],
		['&O07_UL', '&O07', '_UL'],
		['&O07ULong', '&O07', 'ULong'],
		['&O07Sé', '&O07', 'Sé'],
		['&O07F', '&O07', 'F']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: prefix, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: prefix.length + token.offset }))]);
	}
});

test('octal tokens preserve signs, punctuation and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('"😀" -&o_07uL,+&O0'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '&o_07uL', offset: 6 },
		{ kind: 'other', text: ',', offset: 13 },
		{ kind: 'other', text: '+', offset: 14 },
		{ kind: 'number', text: '&O0', offset: 15 }
	]);
});

test('octal prefixes recover at newlines and stay opaque in strings/comments', () => {
	for (const eol of ['\r\n', '\r', '\n']) {
		assert.deepEqual(tokenize(`&O_${eol}&O7`), [
			{ kind: 'other', text: '&', offset: 0 },
			{ kind: 'word', text: 'O_', offset: 1 },
			{ kind: 'newline', text: eol, offset: 3 },
			{ kind: 'number', text: '&O7', offset: 3 + eol.length }
		]);
	}
	for (const [source, kind] of [
		['"&O_07"', 'string'],
		["' &O_07", 'comment'],
		['REM &O_07', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('octal recognition preserves other bases and spaced ampersand behavior', () => {
	assert.deepEqual(tokenize('1& &O77 &B10 &HAB & O77'), [
		{ kind: 'number', text: '1&', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 2 },
		{ kind: 'number', text: '&O77', offset: 3 },
		{ kind: 'whitespace', text: ' ', offset: 7 },
		{ kind: 'number', text: '&B10', offset: 8 },
		{ kind: 'whitespace', text: ' ', offset: 12 },
		{ kind: 'number', text: '&HAB', offset: 13 },
		{ kind: 'whitespace', text: ' ', offset: 17 },
		{ kind: 'other', text: '&', offset: 18 },
		{ kind: 'whitespace', text: ' ', offset: 19 },
		{ kind: 'word', text: 'O77', offset: 20 }
	]);
});

test('decimal fractions preserve spelling, zeros and single separators', () => {
	for (const source of ['0.0', '12.5', '.5', '.00_50', '001_234.50_00', '1.23456789012345678901234567890', `1.${'123_'.repeat(1000)}456`]) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('fractional tokens preserve signs, punctuation and UTF-16 offsets', () => {
	assert.deepEqual(tokenize('"😀" -12.50,+.25'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '12.50', offset: 6 },
		{ kind: 'other', text: ',', offset: 11 },
		{ kind: 'other', text: '+', offset: 12 },
		{ kind: 'number', text: '.25', offset: 13 }
	]);
});

test('trailing dots and member access retain their existing boundaries', () => {
	assert.deepEqual(tokenize('12.ToString()'), [
		{ kind: 'number', text: '12', offset: 0 },
		{ kind: 'other', text: '.', offset: 2 },
		{ kind: 'word', text: 'ToString', offset: 3 },
		{ kind: 'other', text: '(', offset: 11 },
		{ kind: 'other', text: ')', offset: 12 }
	]);
	for (const tail of ['', ' ', '\t', '\r\n', '\r', '\n', '_5', '５']) {
		assert.deepEqual(tokenize(`12.${tail}`), [
			{ kind: 'number', text: '12', offset: 0 },
			{ kind: 'other', text: '.', offset: 2 },
			...tokenize(tail).map((token) => ({ ...token, offset: token.offset + 3 }))
		]);
	}
});

test('fractions leave integral suffixes as separate components', () => {
	for (const tail of ['S', 'I', 'L', 'US', 'UI', 'UL', '%', '&']) {
		assert.deepEqual(tokenize(`1.25${tail}`), [{ kind: 'number', text: '1.25', offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + 4 }))]);
	}
});

test('unsupported fractional separators retain the supported prefix', () => {
	for (const [source, prefix, tail] of [
		['1.25_', '1.25', '_'],
		['1.25__00', '1.25', '__00'],
		['1.25_UL', '1.25', '_UL'],
		['.25_５', '.25', '_５']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: prefix, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: token.offset + prefix.length }))]);
	}
});

test('fractional recognition preserves integer suffixes and base-prefixed tokens', () => {
	for (const prefix of ['12UL', '&HFF', '&B10', '&O77']) {
		assert.deepEqual(tokenize(`${prefix}.5`), [
			{ kind: 'number', text: prefix, offset: 0 },
			{ kind: 'number', text: '.5', offset: prefix.length }
		]);
	}
});

test('fractional tokens stop before line endings and comments remain opaque', () => {
	for (const eol of ['\r\n', '\r', '\n']) {
		assert.deepEqual(tokenize(`1.25${eol}.5`), [
			{ kind: 'number', text: '1.25', offset: 0 },
			{ kind: 'newline', text: eol, offset: 4 },
			{ kind: 'number', text: '.5', offset: 4 + eol.length }
		]);
	}
	for (const [source, kind] of [
		['"1.25"', 'string'],
		["' .25", 'comment'],
		['REM 1.25', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('floating-point suffixes preserve decimal forms and casing', () => {
	for (const mantissa of ['00042', '1_234', '001.250_0', '.5', '1e3', '.5E-0_2', '123456789012345678901234567890.0000000000000000001E+999']) {
		for (const suffix of ['D', 'd', 'F', 'f', 'R', 'r', '@', '!', '#']) {
			const source = mantissa + suffix;
			assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
		}
	}
});

test('floating-point suffixes use supported punctuation and whitespace boundaries', () => {
	for (const suffix of ['D', 'F', 'R', '@', '!', '#']) {
		for (const boundary of [' ', '\t', '\r', '\n', '\r\n', '(', ')', ',', '.', ':', '+', '-', '*', '/', '\\', '^', '=', '<', '>', "'comment", '"text"']) {
			const number = `1.25e-2${suffix}`;
			assert.deepEqual(tokenize(number + boundary), [{ kind: 'number', text: number, offset: 0 }, ...tokenize(boundary).map((token) => ({ ...token, offset: number.length + token.offset }))]);
		}
	}
});

test('floating-point suffix prefixes retain unsupported tails separately', () => {
	for (const mantissa of ['42', '1.25', '.5E+2']) {
		for (const tail of ['FD', 'RR', 'Double', 'F2', 'D_name', 'Fé', 'R\u0301', 'D１', '@D', '!member', '##', '#?', 'D$', '_F', '__2F']) {
			assert.deepEqual(tokenize(mantissa + tail), [{ kind: 'number', text: mantissa, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: mantissa.length + token.offset }))]);
		}
	}
});

test('floating-point suffixes do not attach to base-prefixed numbers', () => {
	for (const prefix of ['&B10', '&O07', '&H10']) {
		for (const suffix of ['R', 'r', '@', '!', '#']) {
			assert.deepEqual(tokenize(prefix + suffix), [{ kind: 'number', text: prefix, offset: 0 }, ...tokenize(suffix).map((token) => ({ ...token, offset: prefix.length + token.offset }))]);
		}
	}
	for (const source of ['&H10D', '&H10F']) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
	for (const source of ['&B10D', '&B10F', '&O07D', '&O07F']) {
		assert.deepEqual(tokenize(source), [
			{ kind: 'number', text: source.slice(0, -1), offset: 0 },
			{ kind: 'word', text: source.slice(-1), offset: source.length - 1 }
		]);
	}
});

test('floating-point suffixes preserve signs, UTF-16 offsets and newline recovery', () => {
	assert.deepEqual(tokenize('"😀" -1.25e-2f\r\n+.5@'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '1.25e-2f', offset: 6 },
		{ kind: 'newline', text: '\r\n', offset: 14 },
		{ kind: 'other', text: '+', offset: 16 },
		{ kind: 'number', text: '.5@', offset: 17 }
	]);
});

test('floating-point suffix-like text stays opaque or separated by whitespace', () => {
	assert.deepEqual(tokenize('n42F [x42D] "42#" REM .5!'), [
		{ kind: 'word', text: 'n42F', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'bracketedIdentifier', text: '[x42D]', offset: 5 },
		{ kind: 'whitespace', text: ' ', offset: 11 },
		{ kind: 'string', text: '"42#"', offset: 12 },
		{ kind: 'whitespace', text: ' ', offset: 17 },
		{ kind: 'comment', text: 'REM .5!', offset: 18 }
	]);
	assert.deepEqual(tokenize('42 F'), [
		{ kind: 'number', text: '42', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 2 },
		{ kind: 'word', text: 'F', offset: 3 }
	]);
});

test('decimal exponents preserve spelling, signs, zeros and digit separators', () => {
	for (const source of ['1E3', '001e0003', '1.25e-2', '.5E+1', '1_234.50_00e-0_2', '1e1_000', `1E${'123_'.repeat(1000)}456`]) {
		assert.deepEqual(tokenize(source), [{ kind: 'number', text: source, offset: 0 }]);
	}
});

test('incomplete exponents retain the mantissa and fallback tokens', () => {
	for (const mantissa of ['1', '1.25', '.5']) {
		for (const tail of ['E', 'e+', 'E-', 'E_2', 'e+_2', 'E--2', 'E 2', 'E２']) {
			assert.deepEqual(tokenize(`${mantissa}${tail}`), [{ kind: 'number', text: mantissa, offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: mantissa.length + token.offset }))]);
		}
	}
});

test('exponent tokens leave unsupported tails and suffixes separate', () => {
	for (const tail of ['_', '__2', '_F', 'E3', 'S', 'I', 'L', 'US', 'UI', 'UL', '%', '&']) {
		assert.deepEqual(tokenize(`1e2${tail}`), [{ kind: 'number', text: '1e2', offset: 0 }, ...tokenize(tail).map((token) => ({ ...token, offset: 3 + token.offset }))]);
	}
});

test('exponent signs stay inside numbers while expression signs stay separate', () => {
	assert.deepEqual(tokenize('"😀" -1.25e-02,+.5E+1'), [
		{ kind: 'string', text: '"😀"', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 4 },
		{ kind: 'other', text: '-', offset: 5 },
		{ kind: 'number', text: '1.25e-02', offset: 6 },
		{ kind: 'other', text: ',', offset: 14 },
		{ kind: 'other', text: '+', offset: 15 },
		{ kind: 'number', text: '.5E+1', offset: 16 }
	]);
});

test('exponent scanning respects base-prefixed integers and member access', () => {
	assert.deepEqual(tokenize('&H1E3 &B1E3 &O7E3'), [
		{ kind: 'number', text: '&H1E3', offset: 0 },
		{ kind: 'whitespace', text: ' ', offset: 5 },
		{ kind: 'number', text: '&B1', offset: 6 },
		{ kind: 'word', text: 'E3', offset: 9 },
		{ kind: 'whitespace', text: ' ', offset: 11 },
		{ kind: 'number', text: '&O7', offset: 12 },
		{ kind: 'word', text: 'E3', offset: 15 }
	]);
	assert.deepEqual(tokenize('1.E3'), [
		{ kind: 'number', text: '1', offset: 0 },
		{ kind: 'other', text: '.', offset: 1 },
		{ kind: 'word', text: 'E3', offset: 2 }
	]);
});

test('exponent scanning stops before line endings without consuming incomplete signs', () => {
	for (const eol of ['\r\n', '\r', '\n']) {
		assert.deepEqual(tokenize(`1e+${eol}2E3`), [
			{ kind: 'number', text: '1', offset: 0 },
			{ kind: 'word', text: 'e', offset: 1 },
			{ kind: 'other', text: '+', offset: 2 },
			{ kind: 'newline', text: eol, offset: 3 },
			{ kind: 'number', text: '2E3', offset: 3 + eol.length }
		]);
	}
});

test('exponent text in identifiers, strings and comments remains opaque', () => {
	for (const [source, kind] of [
		['value1E3', 'word'],
		['[value1E3]', 'bracketedIdentifier'],
		['"1.25e-2"', 'string'],
		["' .5E+1", 'comment'],
		['REM 1E3', 'comment']
	] as const) {
		assert.deepEqual(tokenize(source), [{ kind, text: source, offset: 0 }]);
	}
});

test('Try branches preserve nesting, local exits and procedure indentation', () => {
	const eols = ['\r\n', '\n', '\r', '\u2028', '\u2029'];
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const isSub of [true, false]) {
				const body: [number, string][] = [
					[0, parent + ' M'],
					[1, isSub ? 'Sub S()' : 'Function F() As Integer'],
					[2, 'tRy REM café 😀  '],
					[3, 'While ready'],
					[4, 'If stopRequested Then'],
					[5, 'eXiT\tTrY'],
					[4, 'Else'],
					[5, 'Continue While'],
					[4, 'End If'],
					[3, 'End While'],
					[3, isSub ? 'Return' : 'Return -1'],
					[2, "cAtCh\t' opaque"],
					[3, 'Try'],
					[4, isSub ? 'Exit Sub' : 'Exit Function'],
					[3, 'Finally'],
					[4, "' inner cleanup"],
					[3, 'End Try'],
					[3, 'Exit Try'],
					[2, 'fInAlLy'],
					[3, ' \t'],
					[3, 'For i = 1 To 2'],
					[4, 'Continue For'],
					[4, 'Exit For'],
					[3, 'Next i'],
					[3, 'Do'],
					[4, 'Exit Do'],
					[3, 'Loop'],
					[3, 'While True'],
					[4, 'Exit While'],
					[3, 'End While'],
					[3, 'Try'],
					[4, 'Exit Try'],
					[3, 'Catch'],
					[4, 'Exit Try'],
					[3, 'End Try'],
					[2, "eNd\tTrY ' tail  "],
					[2, 'If ready Then'],
					[3, 'Try'],
					[3, 'Catch'],
					[3, 'End Try'],
					[2, 'Else'],
					[3, 'Try'],
					[3, 'Finally'],
					[3, 'End Try'],
					[2, 'End If'],
					[2, isSub ? 'Return' : 'Return 0'],
					[1, isSub ? 'End Sub' : 'End Function'],
					[0, 'End ' + parent]
				];
				const join = (lines: string[]) => '\uFEFF' + lines.map((line, i) => line + (i < lines.length - 1 ? eols[i % eols.length]! : '')).join('');
				const source = join(body.map(([, line]) => (line === ' \t' ? line : ' \t ' + line)));
				const expected = join(body.map(([depth, line]) => (line === ' \t' ? line : indent.repeat(depth) + line)));
				assert.equal(formatDocument(source, options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	}
});

test('unsupported Try branches and transfers out of Finally roll back the whole document', () => {
	const unsupported = [
		'Try',
		'Catch',
		'Finally',
		'End Try',
		'Exit Try',
		'Continue Try',
		'Try\nEnd Try',
		'Try\nCatch',
		'Try\nFinally',
		'Try\nCatch\nCatch\nEnd Try',
		'Try\nFinally\nFinally\nEnd Try',
		'Try\nFinally\nCatch\nEnd Try',
		'Try extra\nCatch\nEnd Try',
		'Try\nCatch ex\nEnd Try',
		'Try\nCatch ex As Exception\nEnd Try',
		'Try\nCatch When ready\nEnd Try',
		'Try\nFinally extra\nEnd Try',
		'Try\nCatch\nEnd Try extra',
		'Try\nIf ready Then\nCatch\nEnd If\nEnd Try',
		'Try\nWhile True\nFinally\nEnd While\nEnd Try',
		'If ready Then\nTry\nCatch\nEnd If\nEnd Try',
		'Try\nCatch\nElse\nEnd Try',
		'Try\nFinally\nElseIf ready Then\nEnd Try',
		'Try\nEnd Sub',
		'Try\nEnd Function',
		'Try\nEnd Module',
		'Try\nCatch\nEnd While',
		'Try\nCatch\nExit Try extra\nEnd Try',
		'Try\nCatch\nContinue Try\nEnd Try',
		'Try\nFinally\nExit Try\nEnd Try',
		'Try\nFinally\nReturn\nEnd Try',
		'Try\nFinally\nReturn 1\nEnd Try',
		'Try\nFinally\nExit Sub\nEnd Try',
		'Try\nFinally\nExit Function\nEnd Try',
		'Try\nFinally\nIf ready Then\nExit Try\nEnd If\nEnd Try',
		'Try\nFinally\nTry\nReturn\nCatch\nEnd Try\nEnd Try',
		'Try\nFinally\nWhile True\nExit Try\nEnd While\nEnd Try',
		'Try\nThrow\nCatch\nEnd Try',
		'Try\nDim x = 1\nCatch\nEnd Try',
		'Try\nvalue = 1\nFinally\nEnd Try',
		'Try\nReturn <x/>\nCatch\nEnd Try',
		'Try\nCatch : Return\nEnd Try',
		'Try\nFinally\nCall Run()\nEnd Try',
		'Try\nCatch\u2003\nEnd Try',
		'Try _\nCatch\nEnd Try'
	];
	for (const [open, close, kind] of [
		['While True', 'End While', 'While'],
		['Do', 'Loop', 'Do'],
		['For i = 1 To 2', 'Next', 'For']
	]) {
		for (const transfer of ['Exit', 'Continue']) unsupported.push(open + '\nTry\nFinally\n' + transfer + ' ' + kind + '\nEnd Try\n' + close);
	}
	for (const procedure of ['Sub S()', 'Function F() As Integer']) {
		const end = procedure.startsWith('Sub') ? 'Sub' : 'Function';
		for (const contents of unsupported) {
			const source = '  Module M\n' + procedure + '\nTry\nCatch\nEnd Try\n' + contents + '\nEnd ' + end + '\nEnd Module';
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source, contents);
		}
	}
	for (const parent of ['Module', 'Class', 'Structure']) {
		const source = '  ' + parent + ' M\nTry\nCatch\nEnd Try\nEnd ' + parent;
		assert.equal(formatDocument(source), source);
	}
});

test('With Using and SyncLock share bounded headers and preserve mixed nesting', () => {
	const kinds = ['With', 'Using', 'SyncLock'];
	const eols = ['\r\n', '\n', '\r', '\u2028', '\u2029'];
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const isSub of [true, false]) {
				for (let i = 0; i < kinds.length; i++) {
					const outer = kinds[i]!;
					const middle = kinds[(i + 1) % kinds.length]!;
					const inner = kinds[(i + 2) % kinds.length]!;
					const body: [number, string][] = [
						[0, parent + ' M'],
						[1, isSub ? 'Sub S()' : 'Function F() As Integer'],
						[2, outer.toLowerCase() + '\t(Global.Factory.Get(, fallback:=nested(1,))) REM café 😀  '],
						[3, "' body  "],
						[3, ' \t'],
						[3, 'If ready Then'],
						[4, middle + ' root.Then'],
						[5, inner + ' [True]'],
						[6, isSub ? 'Return' : 'Return -1'],
						[5, 'eNd\t' + inner.toLowerCase()],
						[4, 'End ' + middle],
						[3, 'Else'],
						[4, isSub ? 'Exit Sub' : 'Exit Function'],
						[3, 'End If'],
						[3, 'Try'],
						[4, 'Exit Try'],
						[3, 'Finally'],
						[4, outer + ' (café.resource)'],
						[5, 'Do'],
						[6, 'Exit Do'],
						[5, 'Loop'],
						[4, 'End ' + outer],
						[3, 'End Try'],
						[2, 'End ' + outer + " ' tail  "],
						[2, 'While ready'],
						[3, outer + ' current'],
						[4, 'Continue While'],
						[4, 'Exit While'],
						[3, 'End ' + outer],
						[2, 'End While'],
						[2, outer + ' empty'],
						[2, 'End ' + outer],
						[2, isSub ? 'Return' : 'Return 0'],
						[1, isSub ? 'End Sub' : 'End Function'],
						[0, 'End ' + parent]
					];
					const join = (lines: string[]) => '\uFEFF' + lines.map((line, i) => line + (i < lines.length - 1 ? eols[i % eols.length]! : '')).join('');
					const source = join(body.map(([, line]) => (line === ' \t' ? line : ' \t ' + line)));
					const expected = join(body.map(([depth, line]) => (line === ' \t' ? line : indent.repeat(depth) + line)));
					assert.equal(formatDocument(source, options), expected);
					assert.equal(formatDocument(expected, options), expected);
				}
			}
		}
	}
});

test('unsupported With Using and SyncLock headers or crossed boundaries preserve the document', () => {
	for (const kind of ['With', 'Using', 'SyncLock']) {
		const end = 'End ' + kind;
		const unsupported = [kind, end, kind + ' resource', kind + ' resource\nEnd Sub', kind + ' resource\nEnd Function', kind + ' resource\nEnd Module'];
		for (const header of [
			'',
			'True',
			'Nothing',
			'1',
			'"text"',
			'New Resource()',
			'resource + other',
			'resource = other',
			'resource, other',
			'resource As Resource',
			'resource As New Resource()',
			'getValue(x:=)',
			'getValue(1value)',
			'getValue().child',
			'resource Then',
			'resource : Return',
			'.child',
			'resource _',
			'\u2003resource'
		]) {
			unsupported.push(kind + ' ' + header + '\n' + end);
		}
		for (const body of [
			'Else',
			'ElseIf ready Then',
			'Catch',
			'Finally',
			'End If',
			'End While',
			'End Try',
			'Exit ' + kind,
			'Continue ' + kind,
			'.Value = 1',
			'Dim x = 1',
			'value = 1',
			'Call Run()',
			'Return <x/>'
		]) {
			unsupported.push(kind + ' resource\n' + body + '\n' + end);
		}
		for (const nested of ['If ready Then', 'While True', 'Try', 'Do', 'For i = 1 To 2']) unsupported.push(kind + ' resource\n' + nested + '\n' + end);
		for (const other of ['With', 'Using', 'SyncLock'].filter((other) => other !== kind)) unsupported.push(kind + ' resource\nEnd ' + other);
		unsupported.push('If ready Then\n' + kind + ' resource\nEnd If\n' + end);
		unsupported.push('Try\n' + kind + ' resource\nFinally\n' + end + '\nEnd Try');
		unsupported.push('Try\nFinally\n' + kind + ' resource\nExit Try\n' + end + '\nEnd Try');
		for (const isSub of [true, false]) {
			unsupported.push('Try\nFinally\n' + kind + ' resource\n' + (isSub ? 'Return' : 'Return 1') + '\n' + end + '\nEnd Try');
			for (const contents of unsupported) {
				const source =
					'  Module M\n' +
					(isSub ? 'Sub S()' : 'Function F() As Integer') +
					'\n' +
					kind +
					' resource\n' +
					end +
					'\n' +
					contents +
					'\n' +
					(isSub ? 'End Sub' : 'End Function') +
					'\nEnd Module';
				for (const options of indentationOptions) assert.equal(formatDocument(source, options), source, contents);
			}
		}
		for (const parent of ['Module', 'Class', 'Structure']) {
			const source = '  ' + parent + ' M\n' + kind + ' resource\n' + end + '\nEnd ' + parent;
			assert.equal(formatDocument(source), source);
		}
	}
});

test('Select Case preserves clause lists, nested branches and enclosing indentation', () => {
	const eols = ['\r\n', '\n', '\r', '\u2028', '\u2029'];
	for (const parent of ['Module', 'Class', 'Structure']) {
		for (const options of indentationOptions) {
			const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
			for (const isSub of [true, false]) {
				const body: [number, string][] = [
					[0, parent + ' M'],
					[1, isSub ? 'Sub S()' : 'Function F() As Integer'],
					[2, 'sElEcT\tCaSe (Global.Values.Get(, fallback:=nested(1,))) REM café 😀  '],
					[3, "' before first case  "],
					[3, 'cAsE -(-2) To (+2), Is >= limits.End(2), = 7, <> 8, < 9, <= 10, > 11'],
					[4, 'With resource'],
					[5, 'If ready Then'],
					[6, 'eXiT\tSeLeCt'],
					[5, 'End If'],
					[4, 'End With'],
					[4, 'While ready'],
					[5, 'Continue While'],
					[5, 'Exit Select'],
					[4, 'End While'],
					[4, 'Try'],
					[5, 'Exit Try'],
					[4, 'Catch'],
					[5, 'Select Case True'],
					[6, 'Case (True), False'],
					[7, 'Exit Select'],
					[5, 'End Select'],
					[4, 'Finally'],
					[5, 'Select Case "café"'],
					[6, 'Case "a" To "z"'],
					[7, 'Exit Select'],
					[5, 'End Select'],
					[4, 'End Try'],
					[3, 'Case "x"c, #1/1/2026#, [True], root.Then'],
					[4, ' \t'],
					[3, "Case Else ' last"],
					[4, isSub ? 'Return' : 'Return -1'],
					[2, "eNd\tSeLeCt ' tail  "],
					[2, 'Select Case empty'],
					[2, 'End Select'],
					[2, 'If ready Then'],
					[3, 'Select Case value'],
					[4, 'Case Else'],
					[5, isSub ? 'Exit Sub' : 'Exit Function'],
					[3, 'End Select'],
					[2, 'Else'],
					[3, "' restored"],
					[2, 'End If'],
					[2, isSub ? 'Return' : 'Return 0'],
					[1, isSub ? 'End Sub' : 'End Function'],
					[0, 'End ' + parent]
				];
				const join = (lines: string[]) => '\uFEFF' + lines.map((line, i) => line + (i < lines.length - 1 ? eols[i % eols.length]! : '')).join('');
				const source = join(body.map(([, line]) => (line === ' \t' ? line : ' \t ' + line)));
				const expected = join(body.map(([depth, line]) => (line === ' \t' ? line : indent.repeat(depth) + line)));
				assert.equal(formatDocument(source, options), expected);
				assert.equal(formatDocument(expected, options), expected);
			}
		}
	}
	for (const value of ['(-1)', '"x"c', '#1/1/2026#']) {
		const source = '  Module M\nSub S()\nSelect Case ' + value + '\nCase ' + value + '\nExit Select\nEnd Select\nEnd Sub\nEnd Module';
		const expected = 'Module M\n    Sub S()\n        Select Case ' + value + '\n            Case ' + value + '\n                Exit Select\n        End Select\n    End Sub\nEnd Module';
		assert.equal(formatDocument(source), expected);
	}
});

test('malformed Select Case and invalid branch transfers roll back the complete document', () => {
	const unsupported = [
		'Select',
		'Select Case',
		'Select value\nEnd Select',
		'End Select',
		'Case 1',
		'Case Else',
		'Exit Select',
		'Select Case value',
		'Select Case value\nCase',
		'Select Case value\nReturn\nEnd Select',
		'Select Case value\nWhile True\nEnd While\nEnd Select',
		'Select Case value\nSelect Case other\nEnd Select\nEnd Select',
		'Select Case value\nExit Select\nEnd Select',
		'Select Case value\nCase Else\nCase 1\nEnd Select',
		'Select Case value\nCase Else\nCase Else\nEnd Select',
		'Select Case value\nCase 1\nIf ready Then\nCase 2\nEnd If\nEnd Select',
		'If ready Then\nSelect Case value\nCase 1\nEnd If\nEnd Select',
		'Select Case value\nCase 1\nEnd Sub',
		'Select Case value\nEnd Function',
		'Select Case value\nCase 1\nElse\nEnd Select',
		'Select Case value\nCase 1\nCatch\nEnd Select',
		'Select Case value\nCase 1\nContinue Select\nEnd Select',
		'Select Case value\nCase 1\nTry\nFinally\nExit Select\nEnd Try\nEnd Select',
		'Try\nFinally\nSelect Case value\nCase 1\nExit Try\nEnd Select\nEnd Try',
		'Select Case value\nCase 1\nvalue = 1\nEnd Select',
		'Select Case value\nCase 1\nReturn <x/>\nEnd Select',
		'Select Case value\nCase 1\nEnd Select extra'
	];
	for (const value of ['Nothing', 'value + 1', 'value Then', 'getValue().child', 'ready(x:=)', 'value _', 'value : Return', '\u2003value']) unsupported.push('Select Case ' + value + '\nEnd Select');
	for (const clause of [
		',1',
		'1,',
		'1,,2',
		'1 To',
		'To 2',
		'1 To 2 To 3',
		'Is',
		'IsNot 1',
		'Is 1',
		'Is >',
		'Is > 1 To 2',
		'< = 1',
		'1 + 2',
		'Nothing',
		'Else, 1',
		'Else extra',
		'True Then',
		'1 : Return',
		'1To 2',
		'1,2Else',
		'ready(x:=)',
		'\u20031'
	])
		unsupported.push('Select Case value\nCase ' + clause + '\nEnd Select');
	for (const isSub of [true, false]) {
		for (const contents of unsupported) {
			const source =
				'  Module M\n' +
				(isSub ? 'Sub S()' : 'Function F() As Integer') +
				'\nSelect Case value\nCase 1\nEnd Select\n' +
				contents +
				'\n' +
				(isSub ? 'End Sub' : 'End Function') +
				'\nEnd Module';
			for (const options of indentationOptions) assert.equal(formatDocument(source, options), source, contents);
		}
	}
	for (const parent of ['Module', 'Class', 'Structure']) {
		const source = '  ' + parent + ' M\nSelect Case value\nCase 1\nEnd Select\nEnd ' + parent;
		assert.equal(formatDocument(source), source);
	}
});
