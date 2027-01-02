import { defaultOptions, type FormatterOptions } from './options';
import { tokenize } from './lexer';

// Unqualified condition names conservatively exclude reserved and contextual keywords.
const conditionKeywords = new Set(
	`AddHandler AddressOf Alias And AndAlso As Boolean ByRef Byte ByVal Call Case Catch CBool CByte CChar CDate CDbl CDec Char
CInt Class CLng CObj Const Continue CSByte CShort CSng CStr CType CUInt CULng CUShort Date Decimal Declare Default Delegate Dim
DirectCast Do Double Each Else ElseIf End EndIf Enum Erase Error Event Exit False Finally For Friend Function Get GetType GetXmlNamespace
Global GoSub GoTo Handles If Implements Imports In Inherits Integer Interface Is IsNot Let Lib Like Long Loop Me Mod Module
MustInherit MustOverride MyBase MyClass NameOf Namespace Narrowing New Next Not Nothing NotInheritable NotOverridable Object Of On
Operator Option Optional Or OrElse Out Overloads Overridable Overrides ParamArray Partial Private Property Protected Public RaiseEvent
ReadOnly ReDim REM RemoveHandler Resume Return SByte Select Set Shadows Shared Short Single Static Step Stop String Structure Sub SyncLock
Then Throw To True Try TryCast TypeOf UInteger ULong UShort Using Variant Wend When While Widening With WithEvents WriteOnly Xor
Aggregate Ansi Assembly Async Auto Await Binary By Compare Custom Distinct Equals Explicit From Group Into IsFalse IsTrue Iterator
Join Key Mid Off Order Preserve Skip Strict Take Text Unicode Until Where Yield`
		.toLowerCase()
		.split(/\s+/)
);

// Accept a whole bounded document before applying any leading-whitespace edits.
// In particular, lexical fallback inside XML is not a safe formatting boundary.
export function formatDocument(source: string, options: FormatterOptions = defaultOptions): string {
	if (!Number.isSafeInteger(options.tabSize) || options.tabSize < 1 || options.tabSize > 32 || typeof options.insertSpaces !== 'boolean') return source;
	if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u0085]/.test(source)) return source;

	const bom = source.startsWith('\uFEFF') ? '\uFEFF' : '';
	const parts = source.slice(bom.length).split(/(\r\n|[\r\n\u2028\u2029])/);
	const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
	let state: 'before' | 'module' | 'sub' | 'function' | 'class' | 'structure' | 'after' = 'before';
	let subParent: 'module' | 'class' | 'structure' = 'module';
	let functionParent: 'module' | 'class' | 'structure' = 'module';
	const blocks: (
		| { kind: 'if'; hasElse: boolean }
		| { kind: 'while' }
		| { kind: 'do'; preTest: boolean }
		| { kind: 'for'; counter: string }
		| { kind: 'try'; phase: 'try' | 'catch' | 'finally' }
		| { kind: 'with' | 'using' | 'synclock' }
		| { kind: 'select'; phase: 'before' | 'case' | 'else' }
	)[] = [];
	// Each selection with an active Case adds a second body level beyond its block.
	let caseBodies = 0;
	const bodyDepth = () => 2 + blocks.length + caseBodies;

	for (let index = 0; index < parts.length; index += 2) {
		const line = parts[index]!;
		const tokens = tokenize(line);
		// Unicode separators are preserved by declining the entire document.
		if (tokens.some((token) => token.kind === 'whitespace' && !/^[ \t]+$/.test(token.text))) return source;
		const content = tokens.filter((token) => token.kind !== 'whitespace');
		if (content.length === 0) continue; // Keep blank-line whitespace exactly.
		if (content[0]!.kind === 'comment') {
			if (state === 'module' || state === 'sub' || state === 'function' || state === 'class' || state === 'structure')
				parts[index] = indent.repeat(state === 'sub' || state === 'function' ? bodyDepth() : 1) + line.replace(/^[ \t]*/, '');
			continue;
		}

		// A trailing comment is opaque; nothing else may follow the statement.
		if (content.at(-1)?.kind === 'comment') content.pop();
		const pendingSelect = blocks.at(-1);
		if (
			pendingSelect?.kind === 'select' &&
			pendingSelect.phase === 'before' &&
			!(
				content[0]?.kind === 'word' &&
				(content[0].text.toLowerCase() === 'case' ||
					(content[0].text.toLowerCase() === 'end' && content.length === 2 && content[1]?.kind === 'word' && content[1].text.toLowerCase() === 'select'))
			)
		)
			return source;
		if (content.length === 1 && content[0]!.kind === 'word' && content[0]!.text.toLowerCase() === 'else') {
			const block = blocks.at(-1);
			if (block?.kind !== 'if' || block.hasElse) return source;
			block.hasElse = true;
			parts[index] = indent.repeat(bodyDepth() - 1) + line.replace(/^[ \t]*/, '');
			continue;
		}
		if (content.length === 1 && content[0]!.kind === 'word' && ['try', 'catch', 'finally'].includes(content[0]!.text.toLowerCase())) {
			if (state !== 'sub' && state !== 'function') return source;
			const keyword = content[0]!.text.toLowerCase();
			if (keyword === 'try') blocks.push({ kind: 'try', phase: 'try' });
			else {
				const block = blocks.at(-1);
				// A bare Catch handles all exceptions, so no later Catch is reachable.
				if (block?.kind !== 'try' || block.phase === 'finally' || (keyword === 'catch' && block.phase === 'catch')) return source;
				block.phase = keyword === 'catch' ? 'catch' : 'finally';
			}
			parts[index] = indent.repeat(bodyDepth() - 1) + line.replace(/^[ \t]*/, '');
			continue;
		}
		if (state === 'sub' && content.length === 1 && content[0]!.kind === 'word' && content[0]!.text.toLowerCase() === 'return') {
			if (blocks.some((block) => block.kind === 'try' && block.phase === 'finally')) return source;
			parts[index] = indent.repeat(bodyDepth()) + line.replace(/^[ \t]*/, '');
			continue;
		}
		if (
			(state === 'before' || state === 'module' || state === 'class' || state === 'structure') &&
			content[0]!.kind === 'word' &&
			['public', 'friend', 'private', 'protected'].includes(content[0]!.text.toLowerCase())
		) {
			const modifier = content.shift()!;
			const access = modifier.text.toLowerCase();
			if ((state === 'before' && access !== 'public' && access !== 'friend') || ((state === 'module' || state === 'structure') && access === 'protected')) return source;
			const keyword = content[0];
			if (
				keyword?.kind !== 'word' ||
				!(state === 'before' ? ['module', 'class', 'structure'] : ['sub', 'function']).includes(keyword.text.toLowerCase()) ||
				keyword.offset === modifier.offset + modifier.text.length
			)
				return source;
		}
		if (content[0]!.kind === 'word' && content[0]!.text.toLowerCase() === 'next') {
			const block = blocks.at(-1);
			if (block?.kind !== 'for' || content.length > 2) return source;
			if (content.length === 2) {
				const name = content[1]!;
				if (
					(name.kind !== 'bracketedIdentifier' && (name.kind !== 'word' || conditionKeywords.has(name.text.toLowerCase()) || /^\p{Pc}$/u.test(name.text))) ||
					name.text.replace(/^\[|\]$/g, '').toLowerCase() !== block.counter
				)
					return source;
			}
			blocks.pop();
			parts[index] = indent.repeat(bodyDepth()) + line.replace(/^[ \t]*/, '');
			continue;
		}
		if (content.length === 1 && content[0]!.kind === 'word' && ['do', 'loop'].includes(content[0]!.text.toLowerCase())) {
			if (state !== 'sub' && state !== 'function') return source;
			const opening = content[0]!.text.toLowerCase() === 'do';
			if (opening) blocks.push({ kind: 'do', preTest: false });
			else {
				if (blocks.at(-1)?.kind !== 'do') return source;
				blocks.pop();
			}
			parts[index] = indent.repeat(bodyDepth() - (opening ? 1 : 0)) + line.replace(/^[ \t]*/, '');
			continue;
		}
		if (content.length < 2 || content[0]!.kind !== 'word') return source;
		const first = content[0]!.text.toLowerCase();
		const second = content[1]!;
		if (
			first === 'if' ||
			first === 'elseif' ||
			first === 'while' ||
			first === 'do' ||
			first === 'loop' ||
			first === 'for' ||
			first === 'with' ||
			first === 'using' ||
			first === 'synclock' ||
			first === 'select' ||
			first === 'case'
		) {
			const block = blocks.at(-1);
			if ((state !== 'sub' && state !== 'function') || (first === 'elseif' && (block?.kind !== 'if' || block.hasElse))) return source;
			const doCondition = first === 'do' || first === 'loop';
			if (doCondition && (second.kind !== 'word' || !['while', 'until'].includes(second.text.toLowerCase()) || second.offset === content[0]!.offset + content[0]!.text.length)) return source;
			if (first === 'loop' && (block?.kind !== 'do' || block.preTest)) return source;
			const comparisonLength = (position: number): number => {
				const token = content[position];
				if (token?.kind !== 'other') return 0;
				if (token.text === '=') return 1;
				if (token.text !== '<' && token.text !== '>') return 0;
				const next = content[position + 1];
				return next?.kind === 'other' && next.offset === token.offset + token.text.length && (next.text === '=' || (token.text === '<' && next.text === '>')) ? 2 : 1;
			};
			// Index simple operands once, preserving their category and avoiding nested rescans.
			const operands: ({ end: number; kind: 'number' | 'string' | 'character' | 'date' | 'boolean' | 'identifier' | 'nothing' } | undefined)[] = new Array(content.length);
			// A keyword is a name after a dot, independently of its standalone operand meaning.
			const memberEnds: (number | undefined)[] = new Array(content.length);
			// Index list suffixes; named suffixes cannot contain positional or omitted arguments.
			const argumentEnds: (number | undefined)[] = new Array(content.length);
			const namedArgumentEnds: (number | undefined)[] = new Array(content.length);
			const parent = state === 'sub' ? subParent : functionParent;
			for (let start = content.length - 1; start > 0; start--) {
				const token = content[start]!;
				const word = token.text.toLowerCase();
				const isName = token.kind === 'bracketedIdentifier' || (token.kind === 'word' && !/^\p{Pc}$/u.test(token.text));
				if (isName) {
					const dot = content[start + 1];
					memberEnds[start] = dot?.kind === 'other' && dot.text === '.' ? (memberEnds[start + 2] ?? start + 1) : start + 1;
				}
				const qualifiedReceiver =
					(memberEnds[start] ?? 0) > start + 1 && (word === 'global' || (word === 'me' && parent !== 'module') || (['mybase', 'myclass'].includes(word) && ['class'].includes(parent)));
				if (token.kind === 'number' || token.kind === 'character' || token.kind === 'date' || (token.kind === 'string' && /^"(?:[^"\u201C\u201D]|"")*"$/.test(token.text))) {
					operands[start] = { end: start + 1, kind: token.kind };
				} else if (token.kind === 'word' && ['true', 'false'].includes(word)) {
					operands[start] = { end: start + 1, kind: 'boolean' };
				} else if (token.kind === 'word' && word === 'nothing') {
					operands[start] = { end: start + 1, kind: 'nothing' };
				} else if (isName && (token.kind === 'bracketedIdentifier' || !conditionKeywords.has(word) || qualifiedReceiver)) {
					let end = memberEnds[start]!;
					if (content[end]?.kind === 'other' && content[end]!.text === '(') {
						end = argumentEnds[end + 1] ?? end;
					}
					operands[start] = { end, kind: 'identifier' };
				} else if (token.kind === 'other') {
					const inner = operands[start + 1];
					if (inner && token.text === '(' && content[inner.end]?.kind === 'other' && content[inner.end]!.text === ')') {
						operands[start] = { end: inner.end + 1, kind: inner.kind };
					} else if (inner && ['+', '-'].includes(token.text) && inner.kind === 'number' && (content[start + 1]?.kind === 'number' || content[start + 1]?.text === '(')) {
						operands[start] = inner;
					}
				}
				if (token.kind === 'other' && token.text === ')') {
					argumentEnds[start] = start + 1;
				} else if (token.kind === 'other' && token.text === ',') {
					argumentEnds[start] = argumentEnds[start + 1];
				} else {
					const colon = content[start + 1];
					const equals = content[start + 2];
					const named = isName && colon?.kind === 'other' && colon.text === ':' && equals?.kind === 'other' && equals.text === '=' && equals.offset === colon.offset + 1;
					const value = operands[start + (named ? 3 : 0)];
					const separator = value ? content[value.end] : undefined;
					if (value && separator?.kind === 'other') {
						const end = separator.text === ')' ? value.end + 1 : separator.text === ',' ? (named ? namedArgumentEnds : argumentEnds)[value.end + 1] : undefined;
						argumentEnds[start] = end;
						if (named) namedArgumentEnds[start] = end;
					}
				}
			}
			const expressionBlock = first === 'with' || first === 'using' || first === 'synclock';
			if (first === 'for' || expressionBlock || first === 'select' || first === 'case') {
				if (
					content.some(
						(token, i) => i > 0 && token.kind === 'word' && ['word', 'number'].includes(content[i - 1]!.kind) && token.offset === content[i - 1]!.offset + content[i - 1]!.text.length
					)
				)
					return source;
			}
			if (first === 'select' || first === 'case') {
				let position = first === 'select' ? 2 : 1;
				if (first === 'select') {
					if (second.kind !== 'word' || second.text.toLowerCase() !== 'case') return source;
					const value = operands[position];
					if (!value || value.kind === 'nothing' || value.end !== content.length) return source;
					blocks.push({ kind: 'select', phase: 'before' });
				} else {
					if (block?.kind !== 'select' || block.phase === 'else') return source;
					const firstCase = block.phase === 'before';
					if (second.kind === 'word' && second.text.toLowerCase() === 'else') {
						if (content.length !== 2) return source;
						block.phase = 'else';
					} else {
						while (position < content.length) {
							const is = content[position]?.kind === 'word' && content[position]!.text.toLowerCase() === 'is';
							if (is) position++;
							const comparison = comparisonLength(position);
							if (is && comparison === 0) return source;
							position += comparison;
							const value = operands[position];
							if (!value || value.kind === 'nothing') return source;
							position = value.end;
							if (comparison === 0 && content[position]?.kind === 'word' && content[position]!.text.toLowerCase() === 'to') {
								const upper = operands[++position];
								if (!upper || upper.kind === 'nothing') return source;
								position = upper.end;
							}
							if (position === content.length) break;
							if (content[position]?.kind !== 'other' || content[position]!.text !== ',' || ++position === content.length) return source;
						}
						block.phase = 'case';
					}
					if (firstCase) caseBodies++;
				}
				parts[index] = indent.repeat(bodyDepth() - 1) + line.replace(/^[ \t]*/, '');
				continue;
			}
			if (expressionBlock) {
				const value = operands[1];
				if (value?.kind !== 'identifier' || value.end !== content.length) return source;
				blocks.push({ kind: first });
				parts[index] = indent.repeat(bodyDepth() - 1) + line.replace(/^[ \t]*/, '');
				continue;
			}
			if (first === 'for') {
				if (second.kind !== 'bracketedIdentifier' && (second.kind !== 'word' || conditionKeywords.has(second.text.toLowerCase()) || /^\p{Pc}$/u.test(second.text))) return source;
				let position = 2;
				if (content[position]?.kind === 'word' && content[position]!.text.toLowerCase() === 'as') {
					const type = content[++position];
					if (type?.kind !== 'word' || !['byte', 'sbyte', 'short', 'ushort', 'integer', 'uinteger', 'long', 'ulong', 'decimal', 'single', 'double'].includes(type.text.toLowerCase()))
						return source;
					position++;
				}
				if (content[position]?.kind !== 'other' || content[position]!.text !== '=') return source;
				position++;
				for (const separator of ['to', 'step', undefined]) {
					const value = operands[position];
					if (!value || (value.kind !== 'number' && value.kind !== 'identifier')) return source;
					position = value.end;
					if (separator === 'step' && position === content.length) break;
					if (separator !== undefined) {
						if (content[position]?.kind !== 'word' || content[position]!.text.toLowerCase() !== separator) return source;
						position++;
					}
				}
				if (position !== content.length) return source;
				blocks.push({ kind: 'for', counter: second.text.replace(/^\[|\]$/g, '').toLowerCase() });
				parts[index] = indent.repeat(bodyDepth() - 1) + line.replace(/^[ \t]*/, '');
				continue;
			}
			const groups = [{ hasComparison: false, hasAtomicComparison: false, hasIdentifier: false, containsIdentifier: false }];
			let position = doCondition ? 2 : 1;
			let expectOperand = true;
			while (position < content.length) {
				const token = content[position]!;
				const previous = content[position - 1]!;
				const group = groups.at(-1)!;
				if (expectOperand) {
					const typeTest = token.kind === 'word' && token.text.toLowerCase() === 'typeof';
					const left = operands[position + (typeTest ? 1 : 0)];
					const operator = left ? content[left.end] : undefined;
					const referenceComparison = operator?.kind === 'word' && ['is', 'isnot'].includes(operator.text.toLowerCase());
					const patternComparison = operator?.kind === 'word' && operator.text.toLowerCase() === 'like';
					const comparison = left ? (referenceComparison || patternComparison ? 1 : comparisonLength(left.end)) : 0;
					const right = left && comparison > 0 ? operands[left.end + comparison] : undefined;
					let typeEnd: number | undefined;
					if (typeTest && left && referenceComparison) {
						const typeStart = left.end + 1;
						const name = content[typeStart];
						const word = name?.text.toLowerCase() ?? '';
						if (name?.kind === 'bracketedIdentifier' || (name?.kind === 'word' && (!conditionKeywords.has(word) || (word === 'global' && (memberEnds[typeStart] ?? 0) > typeStart + 1))))
							typeEnd = memberEnds[typeStart];
						else if (
							name?.kind === 'word' &&
							['boolean', 'byte', 'sbyte', 'short', 'ushort', 'integer', 'uinteger', 'long', 'ulong', 'decimal', 'single', 'double', 'date', 'char', 'string', 'object'].includes(word)
						)
							typeEnd = typeStart + 1;
					}
					const namedComparison = left && right && left.kind !== 'nothing' && right.kind !== 'nothing' && (left.kind === 'identifier' || right.kind === 'identifier');
					if (typeTest || referenceComparison || patternComparison || namedComparison) {
						const end = typeTest ? typeEnd : right?.end;
						if (group.hasComparison || !left || end === undefined) return source;
						if (typeTest && (!referenceComparison || left.kind !== 'identifier')) return source;
						if (patternComparison && (!right || !['identifier', 'string'].includes(left.kind) || !['identifier', 'string'].includes(right.kind))) return source;
						if (referenceComparison) {
							if (!typeTest && (!right || !['identifier', 'nothing'].includes(left.kind) || !['identifier', 'nothing'].includes(right.kind))) return source;
						}
						if (referenceComparison || patternComparison) {
							const before = content[left.end - 1]!;
							const after = content[left.end + 1]!;
							if (
								(before.kind === 'word' && operator.offset === before.offset + before.text.length) ||
								(after.kind === 'word' && after.offset === operator.offset + operator.text.length)
							)
								return source;
						}
						position = end - 1;
						group.hasAtomicComparison = true;
						expectOperand = false;
					} else if (left && left.kind !== 'identifier' && left.kind !== 'boolean' && left.kind !== 'nothing') {
						if (group.hasComparison) return source;
						let end = position;
						// Read one complete same-category literal comparison as a Boolean operand.
						for (let operand = 0; operand < 2; operand++) {
							const value = operands[end];
							if (!value || value.kind !== left.kind) return source;
							end = value.end;
							if (operand === 0) {
								const length = comparisonLength(end);
								if (length === 0) return source;
								end += length;
							}
						}
						position = end - 1;
						group.hasAtomicComparison = true;
						expectOperand = false;
					} else if (token.kind === 'other' && token.text === '(') {
						groups.push({ hasComparison: false, hasAtomicComparison: false, hasIdentifier: false, containsIdentifier: false });
					} else if (token.kind === 'word' && token.text.toLowerCase() === 'not') {
						// A unary Not still requires its operand.
					} else if (token.kind === 'word' && ['true', 'false'].includes(token.text.toLowerCase())) {
						expectOperand = false;
					} else if (left?.kind === 'identifier') {
						if (group.hasComparison) return source;
						position = left.end - 1;
						group.hasIdentifier = true;
						group.containsIdentifier = true;
						expectOperand = false;
					} else return source;
				} else if (token.kind === 'other' && token.text === ')') {
					if (groups.length === 1) return source;
					const closed = groups.pop()!;
					if (closed.containsIdentifier) {
						const parent = groups.at(-1)!;
						if (parent.hasComparison) return source;
						parent.hasIdentifier = true;
						parent.containsIdentifier = true;
					}
				} else {
					const length = comparisonLength(position);
					if (length > 0) {
						// Do not reinterpret an ungrouped atomic comparison as a relational operand.
						if (group.hasAtomicComparison || group.hasIdentifier) return source;
						group.hasComparison = true;
						position += length - 1;
					} else if (token.kind === 'word' && ['and', 'andalso', 'or', 'orelse', 'xor'].includes(token.text.toLowerCase())) {
						group.hasComparison = false;
						group.hasAtomicComparison = false;
						group.hasIdentifier = false;
					} else break;
					expectOperand = true;
				}
				if ((previous.kind === 'word' || previous.kind === 'number') && token.kind === 'word' && token.offset === previous.offset + previous.text.length) return source;
				position++;
			}
			if (expectOperand || groups.length !== 1) return source;
			if (position < content.length) {
				if (first !== 'if' && first !== 'elseif') return source;
				const previous = content[position - 1]!;
				const then = content[position++]!;
				if (then.kind !== 'word' || then.text.toLowerCase() !== 'then' || ((previous.kind === 'word' || previous.kind === 'number') && then.offset === previous.offset + previous.text.length))
					return source;
			}
			if (position !== content.length) return source;
			if (first === 'if') blocks.push({ kind: 'if', hasElse: false });
			else if (first === 'while') blocks.push({ kind: 'while' });
			else if (first === 'do') blocks.push({ kind: 'do', preTest: true });
			else if (first === 'loop') blocks.pop();
			parts[index] = indent.repeat(bodyDepth() - (first === 'loop' ? 0 : 1)) + line.replace(/^[ \t]*/, '');
			continue;
		}
		if ((content.length !== 2 && content.length !== 3 && content.length !== 4 && content.length !== 6) || second.offset === content[0]!.offset + content[0]!.text.length) return source;
		const isName = (second.kind === 'word' || second.kind === 'bracketedIdentifier') && second.text !== '_';
		let level = 0;
		if (first === 'end' && content.length === 2 && second.kind === 'word' && ['if', 'while', 'try', 'with', 'using', 'synclock', 'select'].includes(second.text.toLowerCase())) {
			const block = blocks.at(-1);
			if (block?.kind !== second.text.toLowerCase() || (block.kind === 'try' && block.phase === 'try')) return source;
			if (block.kind === 'select' && block.phase !== 'before') caseBodies--;
			blocks.pop();
			level = bodyDepth();
		} else if (blocks.length > 0 && first === 'end') {
			return source; // A procedure cannot close while a control-flow block is still open.
		} else if (state === 'before' && first === 'module' && content.length === 2 && isName) {
			state = 'module';
		} else if (state === 'before' && first === 'class' && content.length === 2 && isName) {
			state = 'class';
		} else if (state === 'before' && first === 'structure' && content.length === 2 && isName) {
			state = 'structure';
		} else if (
			(state === 'module' || state === 'class' || state === 'structure') &&
			first === 'sub' &&
			content.length === 4 &&
			isName &&
			(state === 'module' || !['new', '[new]'].includes(second.text.toLowerCase())) &&
			content[2]!.kind === 'other' &&
			content[2]!.text === '(' &&
			content[3]!.kind === 'other' &&
			content[3]!.text === ')'
		) {
			subParent = state;
			state = 'sub';
			level = 1;
		} else if (
			(state === 'module' || state === 'class' || state === 'structure') &&
			first === 'function' &&
			content.length === 6 &&
			isName &&
			content[2]!.kind === 'other' &&
			content[2]!.text === '(' &&
			content[3]!.kind === 'other' &&
			content[3]!.text === ')' &&
			content[4]!.kind === 'word' &&
			content[4]!.text.toLowerCase() === 'as' &&
			content[4]!.offset > content[3]!.offset + content[3]!.text.length &&
			(content[5]!.kind === 'word' || content[5]!.kind === 'bracketedIdentifier') &&
			content[5]!.text !== '_' &&
			content[5]!.offset > content[4]!.offset + content[4]!.text.length
		) {
			functionParent = state;
			state = 'function';
			level = 1;
		} else if (state === 'function' && first === 'end' && content.length === 2 && second.kind === 'word' && second.text.toLowerCase() === 'function') {
			state = functionParent;
			level = 1;
		} else if (
			state === 'function' &&
			first === 'return' &&
			((content.length === 2 &&
				(['number', 'character', 'date'].includes(second.kind) ||
					(second.kind === 'string' && /^"(?:[^"\u201C\u201D]|"")*"$/.test(second.text)) ||
					(second.kind === 'word' && ['true', 'false', 'nothing'].includes(second.text.toLowerCase())))) ||
				(content.length === 3 && second.kind === 'other' && ['+', '-'].includes(second.text) && content[2]!.kind === 'number'))
		) {
			if (blocks.some((block) => block.kind === 'try' && block.phase === 'finally')) return source;
			level = bodyDepth();
		} else if (
			['exit', 'continue'].includes(first) &&
			content.length === 2 &&
			second.kind === 'word' &&
			(['while', 'do', 'for'].includes(second.text.toLowerCase()) || (first === 'exit' && ['try', 'select'].includes(second.text.toLowerCase())))
		) {
			let target = blocks.length - 1;
			for (; target >= 0; target--) {
				const block = blocks[target]!;
				if (block.kind === 'try' && block.phase === 'finally') return source;
				if (block.kind === second.text.toLowerCase()) break;
			}
			if (target < 0) return source;
			level = bodyDepth();
		} else if (first === 'exit' && content.length === 2 && second.kind === 'word' && (state === 'sub' || state === 'function') && second.text.toLowerCase() === state) {
			if (blocks.some((block) => block.kind === 'try' && block.phase === 'finally')) return source;
			level = bodyDepth();
		} else if (state === 'sub' && first === 'end' && content.length === 2 && second.kind === 'word' && second.text.toLowerCase() === 'sub') {
			state = subParent;
			level = 1;
		} else if (state === 'module' && first === 'end' && content.length === 2 && second.kind === 'word' && second.text.toLowerCase() === 'module') {
			state = 'after';
		} else if (state === 'class' && first === 'end' && content.length === 2 && second.kind === 'word' && second.text.toLowerCase() === 'class') {
			state = 'after';
		} else if (state === 'structure' && first === 'end' && content.length === 2 && second.kind === 'word' && second.text.toLowerCase() === 'structure') {
			state = 'after';
		} else {
			return source;
		}
		parts[index] = indent.repeat(level) + line.replace(/^[ \t]*/, '');
	}

	return state === 'after' && blocks.length === 0 ? bom + parts.join('') : source;
}
