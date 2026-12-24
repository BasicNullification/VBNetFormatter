import { defaultOptions, type FormatterOptions } from './options';
import { tokenize } from './lexer';

// Accept a whole bounded document before applying any leading-whitespace edits.
// In particular, lexical fallback inside XML is not a safe formatting boundary.
export function formatDocument(source: string, options: FormatterOptions = defaultOptions): string {
	if (!Number.isSafeInteger(options.tabSize) || options.tabSize < 1 || options.tabSize > 32 || typeof options.insertSpaces !== 'boolean') return source;
	if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u0085]/.test(source)) return source;

	const bom = source.startsWith('\uFEFF') ? '\uFEFF' : '';
	const parts = source.slice(bom.length).split(/(\r\n|[\r\n\u2028\u2029])/);
	const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
	let state: 'before' | 'body' | 'after' = 'before';

	for (let index = 0; index < parts.length; index += 2) {
		const line = parts[index]!;
		const tokens = tokenize(line);
		// Unicode separators are preserved by declining the entire document.
		if (tokens.some((token) => token.kind === 'whitespace' && !/^[ \t]+$/.test(token.text))) return source;
		const content = tokens.filter((token) => token.kind !== 'whitespace');
		if (content.length === 0) continue; // Keep blank-line whitespace exactly.
		if (content[0]!.kind === 'comment') {
			if (state === 'body') parts[index] = indent + line.replace(/^[ \t]*/, '');
			continue;
		}

		// A trailing comment is opaque; nothing else may follow either boundary.
		if (content.at(-1)?.kind === 'comment') content.pop();
		if (content.length !== 2 || content[0]!.kind !== 'word') return source;
		const first = content[0]!.text.toLowerCase();
		const second = content[1]!;
		if (second.offset === content[0]!.offset + content[0]!.text.length) return source;
		if (state === 'before' && first === 'module' && (second.kind === 'word' || second.kind === 'bracketedIdentifier') && second.text !== '_') {
			state = 'body';
		} else if (state === 'body' && first === 'end' && second.kind === 'word' && second.text.toLowerCase() === 'module') {
			state = 'after';
		} else {
			return source;
		}
		parts[index] = line.replace(/^[ \t]*/, '');
	}

	return state === 'after' ? bom + parts.join('') : source;
}
