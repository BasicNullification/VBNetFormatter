import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tokenize } from '../formatter/lexer';
import { formatDocument } from '../formatter/formatter';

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
