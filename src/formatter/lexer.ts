// Lossless, intentionally shallow tokenizer. Not a VB.NET parser.
// Offsets are UTF-16 code units, as used by JavaScript and VS Code.
export type TokenKind =
    | 'whitespace'
    | 'newline'
    | 'string'
    | 'comment'
    | 'word'
    | 'other';

export interface Token {
    readonly kind: TokenKind;
    readonly text: string;
    readonly offset: number;
}

export function tokenize(source: string): Token[] {
    const tokens: Token[] = [];
    let index = 0;

    while (index < source.length) {
        const start = index;
        const ch = source.charAt(index);
        let kind: TokenKind;

        if (ch === '\r' || ch === '\n') {
            kind = 'newline';
            index += ch === '\r' && source.charAt(index + 1) === '\n' ? 2 : 1;
        } else if (ch === ' ' || ch === '\t') {
            kind = 'whitespace';
            while (
                source.charAt(index) === ' ' ||
                source.charAt(index) === '\t'
            )
                index++;
        } else if (ch === "'") {
            kind = 'comment';
            while (
                index < source.length &&
                !/[\r\n]/.test(source.charAt(index))
            )
                index++;
        } else if (ch === '"') {
            kind = 'string';
            index++;
            while (
                index < source.length &&
                !/[\r\n]/.test(source.charAt(index))
            ) {
                if (source.charAt(index) === '"') {
                    index++;
                    if (source.charAt(index) !== '"') break;
                }
                index++;
            }
        } else if (/[A-Za-z_]/.test(ch)) {
            kind = 'word';
            while (
                index < source.length &&
                /[A-Za-z0-9_]/.test(source.charAt(index))
            )
                index++;
        } else {
            kind = 'other';
            index++;
        }

        tokens.push({ kind, text: source.slice(start, index), offset: start });
    }

    return tokens;
}
