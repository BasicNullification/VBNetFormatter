import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tokenize } from '../formatter/lexer';
import { formatDocument } from '../formatter/formatter';

// These fixtures assert preservation, not recognition of unsupported syntax.
const preservationCases = [
    { name: 'empty input', source: '' },
    {
        name: 'mixed line endings',
        source: 'Module M\r\n\tDim x = 1\rEnd Module\n'
    },
    { name: 'whitespace and blank lines', source: ' \t\r\n\n\t ' },
    {
        name: 'escaped quotes and comments',
        source: 'Dim s = "it\'s ""VB""" \' café'
    },
    { name: 'unterminated string', source: 'Dim s = "unfinished\r\nDim x = 1' },
    {
        name: 'bracketed identifiers and REM',
        source: '[Class] = 1 : REM "comment"'
    },
    {
        name: 'numeric and date literals',
        source: 'Dim n = &HFFUL : Dim d = #12/19/2026#'
    },
    {
        name: 'directives',
        source: '#If DEBUG Then\n#Region "Name"\n#End Region\n#End If'
    },
    {
        name: 'interpolation',
        source: 'Dim s = $"value: {If(ok, "yes", "no")}"'
    },
    {
        name: 'XML contents',
        source: 'Dim x = <a attr=" x ">\r\n  café <%= value %>\r\n</a>'
    },
    {
        name: 'Unicode and BOM',
        source: '\uFEFFDim café = "😀 e\u0301 日本語"\u00A0\n'
    },
    {
        name: 'incomplete block and continuation',
        source: 'Module M\nDim x = 1 + _\n'
    }
];

for (const { name, source } of preservationCases) {
    test(`lossless tokenization: ${name}`, () => {
        const tokens = tokenize(source);
        assert.equal(tokens.map((token) => token.text).join(''), source);
        let offset = 0;
        for (const token of tokens) {
            assert.ok(token.text.length > 0, 'tokens must make progress');
            assert.equal(token.offset, offset);
            assert.equal(
                token.text,
                source.slice(offset, offset + token.text.length)
            );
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

test('apostrophes and escaped quotes inside strings do not start comments', () => {
    const tokens = tokenize('Dim s = "it\'s ""VB""" \' comment');
    assert.equal(
        tokens.find((token) => token.kind === 'string')?.text,
        '"it\'s ""VB"""'
    );
    assert.equal(
        tokens.find((token) => token.kind === 'comment')?.text,
        "' comment"
    );
});

test('empty, incomplete and mixed-EOL input remain unchanged', () => {
    for (const source of [
        '',
        'Dim x = "',
        '\tDim x = 3\r\n\n',
        'Dim xml = <a> x </a>'
    ]) {
        assert.equal(formatDocument(source), source);
    }
});

test('formatting is idempotent', () => {
    const source = 'Module M\n    Sub Main()\n    End Sub\nEnd Module\n';
    assert.equal(
        formatDocument(formatDocument(source)),
        formatDocument(source)
    );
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
        assert.deepEqual(tokenize(source), [
            { kind: 'bracketedIdentifier', text: source, offset: 0 }
        ]);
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
    for (const source of [
        '[',
        '[]',
        '[_]',
        '[1name]',
        '[two words]',
        '[name$]',
        '[café]',
        '[日本語]',
        '[unfinished',
        '[name\r\n]'
    ]) {
        // Compare with the preexisting word/punctuation rules: replacing the
        // opening bracket cannot affect how the rest of the input is scanned.
        const fallback = tokenize(`?${source.slice(1)}`);
        assert.deepEqual(tokenize(source), [
            { kind: 'other', text: '[', offset: 0 },
            ...fallback.slice(1)
        ]);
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
