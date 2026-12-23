// Lossless, intentionally shallow tokenizer. Not a VB.NET parser.
// Offsets are UTF-16 code units, as used by JavaScript and VS Code.
// prettier-ignore
export type TokenKind =
	| 'whitespace'
	| 'newline'
	| 'lineContinuation'
	| 'string'
	| 'interpolatedString'
	| 'character'
	| 'date'
	| 'directive'
	| 'comment'
	| 'xmlComment'
	| 'xmlCdata'
	| 'xmlEmptyElement'
	| 'bracketedIdentifier'
	| 'number'
	| 'word'
	| 'typeCharacter'
	| 'other';

export interface Token {
	readonly kind: TokenKind;
	readonly text: string;
	readonly offset: number;
}

const wordStart = /[\p{L}\p{Nl}\p{Pc}]/u;
const wordPart = /[\p{L}\p{Nl}\p{Pc}\p{Nd}\p{Mn}\p{Mc}\p{Cf}]/u;
const whitespace = /[\p{Zs}\t]/u;
const lineTerminator = /[\r\n\u2028\u2029]/;
const singleQuote = /['\u2018\u2019]/;
const doubleQuote = /["\u201C\u201D]/;

export function tokenize(source: string): Token[] {
	const tokens: Token[] = [];
	let index = 0;

	while (index < source.length) {
		const start = index;
		const ch = source.charAt(index);
		let kind: TokenKind;

		if (lineTerminator.test(ch)) {
			kind = 'newline';
			index += ch === '\r' && source.charAt(index + 1) === '\n' ? 2 : 1;
		} else if (whitespace.test(ch)) {
			kind = 'whitespace';
			while (whitespace.test(source.charAt(index))) index++;
		} else if (singleQuote.test(ch)) {
			kind = 'comment';
			while (index < source.length && !lineTerminator.test(source.charAt(index))) index++;
		} else if (ch === '<' && source.slice(index, index + 4) === '<!--') {
			// Commit only to a complete bounded XML comment; otherwise consume '<'.
			kind = 'other';
			index++;
			let end = start + 4;
			while (end < source.length) {
				if (source.slice(end, end + 2) === '--') {
					if (source.charAt(end + 2) === '>') {
						kind = 'xmlComment';
						index = end + 3;
					}
					break;
				}
				const part = source.charAt(end);
				if (!/[\x20-\x7E]/.test(part) && !whitespace.test(part)) break;
				end++;
			}
		} else if (ch === '<' && source.slice(index, index + 9) === '<![CDATA[') {
			// CDATA contents stay opaque; failed candidates consume only '<'.
			kind = 'other';
			index++;
			let end = start + 9;
			while (end < source.length) {
				if (source.slice(end, end + 3) === ']]>') {
					kind = 'xmlCdata';
					index = end + 3;
					break;
				}
				const part = source.charAt(end);
				if (!/[\x20-\x7E]/.test(part) && !whitespace.test(part)) break;
				end++;
			}
		} else if (ch === '<' && /[A-Za-z_]/.test(source.charAt(index + 1))) {
			// Recognize only a complete unprefixed empty element, without attributes.
			kind = 'other';
			index++;
			let end = index + 1;
			while (/[A-Za-z0-9_.-]/.test(source.charAt(end))) end++;
			while (/[ \t]/.test(source.charAt(end))) end++;
			if (source.slice(end, end + 2) === '/>') {
				kind = 'xmlEmptyElement';
				index = end + 2;
			}
		} else if (ch === '$' && source.charAt(index + 1) === '"') {
			// Commit only to complete interpolation with supported holes. On failure,
			// consume just '$' so ordinary string/fallback recovery is retained.
			kind = 'other';
			index++;
			let end = index + 1;
			interpolation: while (end < source.length && !lineTerminator.test(source.charAt(end))) {
				const character = source.charAt(end);
				if (doubleQuote.test(character)) {
					if (character !== '"') break;
					end++;
					if (!doubleQuote.test(source.charAt(end))) {
						kind = 'interpolatedString';
						index = end;
						break;
					}
					if (source.charAt(end) !== '"') break;
					end++;
				} else if (character === '{' || character === '}') {
					if (source.charAt(end + 1) === character) end += 2;
					else if (character === '{') {
						end++;
						while (whitespace.test(source.charAt(end))) end++;
						// Scan names separated by dots or dictionary access, without resolving them.
						while (true) {
							const bracketed = source.charAt(end) === '[';
							if (bracketed) end++;
							const nameStart = end;
							if (!wordStart.test(String.fromCodePoint(source.codePointAt(end) ?? 0))) break interpolation;
							while (end < source.length) {
								const part = String.fromCodePoint(source.codePointAt(end)!);
								if (!wordPart.test(part)) break;
								end += part.length;
							}
							// A leading connector needs another character.
							if (/^\p{Pc}$/u.test(source.slice(nameStart, end))) break interpolation;
							if (bracketed) {
								if (source.charAt(end) !== ']') break interpolation;
								end++;
							}
							while (whitespace.test(source.charAt(end))) end++;
							const separator = source.charAt(end);
							if (separator !== '.' && separator !== '!') break;
							end++;
							// An immediate name disambiguates '!' from a type character.
							if (separator === '.') while (whitespace.test(source.charAt(end))) end++;
						}
						if (source.charAt(end) === ',') {
							end++;
							while (whitespace.test(source.charAt(end))) end++;
							if (source.charAt(end) === '+' || source.charAt(end) === '-') end++;
							const widthStart = end;
							while (/[0-9]/.test(source.charAt(end))) end++;
							// Retain the raw signed width without numeric conversion or range checks.
							if (end === widthStart) break;
							while (whitespace.test(source.charAt(end))) end++;
						}
						if (source.charAt(end) === ':') {
							end++;
							const formatStart = end;
							// Keep a bounded raw format subset; do not interpret type-specific codes.
							while (end < source.length) {
								if (/[A-Za-z0-9.,#%;:/+\-]/.test(source.charAt(end)) || whitespace.test(source.charAt(end))) end++;
								else if (source.charAt(end) === '\\' && /[\x20-\x7E]/.test(source.charAt(end + 1)) && !/["'{}]/.test(source.charAt(end + 1))) {
									// Retain escape pairs raw; quotes and braces need separate delimiter handling.
									end += 2;
								} else if (source.charAt(end) === "'") {
									end++;
									// Scan a bounded literal segment without interpreting its contents.
									while (end < source.length && source.charAt(end) !== "'") {
										const part = source.charAt(end);
										if (part === '\\' && /[\x20-\x7E]/.test(source.charAt(end + 1)) && !/["'{}]/.test(source.charAt(end + 1))) {
											// Keep bounded pairs raw without changing quoted delimiter handling.
											end += 2;
											continue;
										}
										if ((!/[\x20-\x7E]/.test(part) && !whitespace.test(part)) || /["\\{}]/.test(part)) break interpolation;
										end++;
									}
									if (source.charAt(end) !== "'") break interpolation;
									end++;
								} else if (source.charAt(end) === '"' && source.charAt(end + 1) === '"') {
									// Each format delimiter is a doubled ASCII quote in VB source.
									end += 2;
									while (end < source.length && source.charAt(end) !== '"') {
										const part = source.charAt(end);
										if (part === '\\' && /[\x20-\x7E]/.test(source.charAt(end + 1)) && !/["'{}]/.test(source.charAt(end + 1))) {
											// Keep bounded pairs raw without consuming source quote delimiters.
											end += 2;
											continue;
										}
										if ((!/[\x20-\x7E]/.test(part) && !whitespace.test(part)) || /[\\{}]/.test(part)) break interpolation;
										end++;
									}
									if (source.charAt(end) !== '"' || source.charAt(end + 1) !== '"') break interpolation;
									end += 2;
								} else break;
							}
							if (end === formatStart) break;
						}
						if (source.charAt(end) !== '}') break;
						end++;
					} else break;
				} else end++;
			}
		} else if (doubleQuote.test(ch)) {
			kind = 'string';
			let closed = false;
			let characterCount = 0;
			index++;
			while (index < source.length && !lineTerminator.test(source.charAt(index))) {
				if (doubleQuote.test(source.charAt(index))) {
					index++;
					if (!doubleQuote.test(source.charAt(index))) {
						closed = true;
						break;
					}
				}
				characterCount++;
				index++;
			}
			// Recognize a single BMP character or an escaped quote. Keep
			// unsupported contents and suffix boundaries as string + fallback.
			const afterSuffix = source.charAt(index + 1);
			if (
				closed &&
				characterCount === 1 &&
				!/[\uD800-\uDFFF]/.test(source.charAt(start + 1)) &&
				/^[Cc]$/.test(source.charAt(index)) &&
				(afterSuffix === '' ||
					whitespace.test(afterSuffix) ||
					lineTerminator.test(afterSuffix) ||
					singleQuote.test(afterSuffix) ||
					doubleQuote.test(afterSuffix) ||
					/[ \t\r\n(),.:+\-*/\\^=<>'"]/.test(afterSuffix))
			) {
				kind = 'character';
				index++;
			}
		} else if (ch === '#') {
			const previous = tokens.at(-1);
			const beforeIndent = previous?.kind === 'whitespace' ? tokens.at(-2) : previous;
			const followsInitialBom = beforeIndent?.kind === 'other' && beforeIndent.offset === 0 && beforeIndent.text === '\uFEFF';
			if (beforeIndent === undefined || beforeIndent.kind === 'newline' || followsInitialBom) {
				let end = index + 1;
				while (whitespace.test(source.charAt(end))) end++;
				let hasEnd = false;
				if (source.slice(end, end + 3).toLowerCase() === 'end' && whitespace.test(source.charAt(end + 3))) {
					hasEnd = true;
					end += 3;
					while (whitespace.test(source.charAt(end))) end++;
				}
				let keywordLength = 0;
				const isExternalSource = source.slice(end, end + 14).toLowerCase() === 'externalsource';
				const isExternalChecksum = !hasEnd && source.slice(end, end + 16).toLowerCase() === 'externalchecksum';
				if (isExternalSource) keywordLength = 14;
				else if (isExternalChecksum) keywordLength = 16;
				else if (source.slice(end, end + 6).toLowerCase() === 'region') keywordLength = 6;
				else if (!hasEnd && source.slice(end, end + 5).toLowerCase() === 'const') keywordLength = 5;
				else if (!hasEnd && source.slice(end, end + 6).toLowerCase() === 'elseif') keywordLength = 6;
				else if (!hasEnd && source.slice(end, end + 4).toLowerCase() === 'else') keywordLength = 4;
				else if (source.slice(end, end + 2).toLowerCase() === 'if') keywordLength = 2;
				else if (!hasEnd) {
					let actionLength = 0;
					if (source.slice(end, end + 6).toLowerCase() === 'enable') actionLength = 6;
					else if (source.slice(end, end + 7).toLowerCase() === 'disable') actionLength = 7;
					if (actionLength > 0 && whitespace.test(source.charAt(end + actionLength))) {
						let warningStart = end + actionLength;
						while (whitespace.test(source.charAt(warningStart))) warningStart++;
						if (source.slice(warningStart, warningStart + 7).toLowerCase() === 'warning') keywordLength = warningStart - end + 7;
					}
				}
				if (keywordLength > 0) {
					end += keywordLength;
					const next = source.charAt(end);
					if (
						next === '' ||
						whitespace.test(next) ||
						lineTerminator.test(next) ||
						singleQuote.test(next) ||
						doubleQuote.test(next) ||
						(!hasEnd && (isExternalSource || isExternalChecksum) && next === '(')
					) {
						// Group only the header; directive arguments and
						// surrounding syntax are not validated here.
						tokens.push({
							kind: 'directive',
							text: source.slice(start, end),
							offset: start
						});
						index = end;
						continue;
					}
				}
			}
			// Commit only to a complete supported date/time shape.
			// Failed candidates consume just '#' before normal fallback resumes.
			kind = 'other';
			let end = index + 1;
			while (whitespace.test(source.charAt(end))) end++;
			const contentStart = end;
			let separator = '';
			let complete = true;
			for (let component = 0; component < 3; component++) {
				const digitsStart = end;
				while (/[0-9]/.test(source.charAt(end))) end++;
				if (end === digitsStart) {
					complete = false;
					break;
				}
				if (component < 2) {
					if (component === 0) separator = source.charAt(end);
					if ((separator !== '/' && separator !== '-') || source.charAt(end) !== separator) {
						complete = false;
						break;
					}
					end++;
				}
			}
			const dateEnd = end;
			while (whitespace.test(source.charAt(end))) end++;
			if (!complete || source.charAt(end) !== '#') {
				// A complete date needs whitespace before its time component.
				// Otherwise retry from the beginning as a time-only literal.
				const hasDate = complete && end > dateEnd;
				if (!hasDate) end = contentStart;
				complete = true;
				let components = 0;
				for (let component = 0; component < 3; component++) {
					const digitsStart = end;
					while (/[0-9]/.test(source.charAt(end))) end++;
					if (end === digitsStart) {
						complete = false;
						break;
					}
					components++;
					if (component === 2 || source.charAt(end) !== ':') break;
					end++;
				}
				while (whitespace.test(source.charAt(end))) end++;
				const hasAmPm = /^(AM|PM)$/i.test(source.slice(end, end + 2));
				if (hasAmPm) end += 2;
				complete = complete && (components > 1 || hasAmPm);
				while (whitespace.test(source.charAt(end))) end++;
			}
			if (complete && source.charAt(end) === '#') {
				kind = 'date';
				index = end + 1;
			} else {
				index++;
			}
		} else if (ch === '[') {
			// Recognize only complete identifier names. Failed
			// candidates leave '[' as punctuation and use the usual fallback.
			let end = index + 1;
			const first = String.fromCodePoint(source.codePointAt(end) ?? 0);
			let characterCount = 0;
			if (wordStart.test(first)) {
				while (end < source.length) {
					const character = String.fromCodePoint(source.codePointAt(end)!);
					if (!wordPart.test(character)) break;
					characterCount++;
					end += character.length;
				}
			}
			const hasName = characterCount > 0 && (!/\p{Pc}/u.test(first) || characterCount > 1);
			if (hasName && source.charAt(end) === ']') {
				kind = 'bracketedIdentifier';
				index = end + 1;
			} else {
				kind = 'other';
				index++;
			}
		} else if (
			/[0-9]/.test(ch) ||
			(ch === '.' && /[0-9]/.test(source.charAt(index + 1))) ||
			/^&[Hh]_?[0-9A-Fa-f]/.test(source.slice(index, index + 4)) ||
			/^&[Bb]_?[01]/.test(source.slice(index, index + 4)) ||
			/^&[Oo]_?[0-7]/.test(source.slice(index, index + 4))
		) {
			// Require a valid digit before committing to a base prefix. Keep
			// digits, single separators and supported suffixes as written.
			// Other numeric forms still have only component tokenization.
			kind = 'number';
			const prefixed = ch === '&';
			let fractional = ch === '.';
			if (fractional) index++;
			let digit = /[0-9]/;
			if (prefixed) {
				const prefix = source.charAt(index + 1);
				if (/[Hh]/.test(prefix)) digit = /[0-9A-Fa-f]/;
				else if (/[Bb]/.test(prefix)) digit = /[01]/;
				else digit = /[0-7]/;
				index += 2;
				if (source.charAt(index) === '_') index++;
			}
			do {
				index++;
			} while (digit.test(source.charAt(index)) || (source.charAt(index) === '_' && digit.test(source.charAt(index + 1))));

			// A trailing dot may be member access; consume it only when a
			// decimal fractional digit follows. Base-prefixed forms stay whole.
			if (!prefixed && !fractional && source.charAt(index) === '.' && /[0-9]/.test(source.charAt(index + 1))) {
				fractional = true;
				index++;
				do {
					index++;
				} while (/[0-9]/.test(source.charAt(index)) || (source.charAt(index) === '_' && /[0-9]/.test(source.charAt(index + 1))));
			}

			let exponent = false;
			if (!prefixed && /[Ee]/.test(source.charAt(index))) {
				let exponentDigits = index + 1;
				if (/[+-]/.test(source.charAt(exponentDigits))) exponentDigits++;
				// Commit only after a digit, leaving incomplete E/sign text
				// available to the normal word/punctuation fallback.
				if (/[0-9]/.test(source.charAt(exponentDigits))) {
					exponent = true;
					index = exponentDigits;
					do {
						index++;
					} while (/[0-9]/.test(source.charAt(index)) || (source.charAt(index) === '_' && /[0-9]/.test(source.charAt(index + 1))));
				}
			}

			let suffixLength = 0;
			if (!prefixed && /^[DFR@!#]$/i.test(source.charAt(index))) suffixLength = 1;
			else if (!fractional && !exponent && /^(US|UI|UL)$/i.test(source.slice(index, index + 2))) suffixLength = 2;
			else if (!fractional && !exponent && /^[SIL%&]$/i.test(source.charAt(index))) suffixLength = 1;
			const afterSuffix = source.charAt(index + suffixLength);
			// Require a supported boundary rather than consuming a prefix of
			// an identifier, malformed suffix or unsupported Unicode text.
			if (
				suffixLength > 0 &&
				(afterSuffix === '' ||
					whitespace.test(afterSuffix) ||
					lineTerminator.test(afterSuffix) ||
					singleQuote.test(afterSuffix) ||
					doubleQuote.test(afterSuffix) ||
					/[ \t\r\n(),.:+\-*/\\^=<>'"]/.test(afterSuffix))
			)
				index += suffixLength;
		} else if (wordStart.test(String.fromCodePoint(source.codePointAt(index)!))) {
			kind = 'word';
			// Keep complete code points together while offsets stay in UTF-16.
			// As before, word grouping does not validate an identifier: even a
			// lone connector (such as '_') remains a word token.
			while (index < source.length) {
				const character = String.fromCodePoint(source.codePointAt(index)!);
				if (!wordPart.test(character)) break;
				index += character.length;
			}

			const previous = tokens.at(-1);
			// Keep the required preceding whitespace and physical newline as
			// separate tokens; include only '_' and its trailing whitespace.
			if (source.slice(start, index) === '_' && previous?.kind === 'whitespace') {
				let end = index;
				while (whitespace.test(source.charAt(end))) end++;
				// VB 16.0 permits an apostrophe comment after the underscore.
				// Look through it for a newline without absorbing the comment.
				let terminator = end;
				if (singleQuote.test(source.charAt(terminator))) {
					while (terminator < source.length && !lineTerminator.test(source.charAt(terminator))) terminator++;
				}
				if (lineTerminator.test(source.charAt(terminator))) {
					kind = 'lineContinuation';
					index = end;
				}
			}
			// Limit REM recognition to unambiguous whitespace-separated forms.
			// A spaced member access (obj. Rem) must not become a comment.
			const beforeWhitespace = previous?.kind === 'whitespace' ? tokens.at(-2) : previous;
			const followsInitialBom = previous?.kind === 'other' && previous.offset === 0 && previous.text === '\uFEFF';
			const separated = previous === undefined || previous.kind === 'newline' || previous.kind === 'whitespace' || previous.text === ':' || followsInitialBom;
			const next = source.charAt(index);
			if (
				source.slice(start, index).toLowerCase() === 'rem' &&
				separated &&
				beforeWhitespace?.text !== '.' &&
				beforeWhitespace?.text !== '!' &&
				(next === '' || whitespace.test(next) || lineTerminator.test(next))
			) {
				kind = 'comment';
				while (index < source.length && !lineTerminator.test(source.charAt(index))) index++;
			}
		} else {
			kind = 'other';
			index++;
		}

		tokens.push({ kind, text: source.slice(start, index), offset: start });
		// Keep attached identifier type characters separate from the word.
		// Conservative boundaries exclude !member, joined names/operators
		// and repeated suffixes; lone connectors are not identifier names.
		if (kind === 'word' && !/^\p{Pc}$/u.test(source.slice(start, index)) && /^[%&@!#$]$/.test(source.charAt(index))) {
			const afterSuffix = source.charAt(index + 1);
			if (
				afterSuffix === '' ||
				whitespace.test(afterSuffix) ||
				lineTerminator.test(afterSuffix) ||
				singleQuote.test(afterSuffix) ||
				doubleQuote.test(afterSuffix) ||
				/[(),.:+\-*/\\^=<>]/.test(afterSuffix) ||
				// Decimal digits cannot start a member name. Inspect a complete
				// code point without changing the following numeric/fallback scan.
				(source.charAt(index) === '!' && /^\p{Nd}/u.test(source.slice(index + 1, index + 3)))
			) {
				tokens.push({ kind: 'typeCharacter', text: source.charAt(index), offset: index });
				index++;
			}
		}
	}

	return tokens;
}
