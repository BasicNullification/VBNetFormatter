import * as assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as path from 'node:path';
import * as vscode from 'vscode';

const options = [
	{ name: 'spaces2', tabSize: 2, insertSpaces: true },
	{ name: 'tabs4', tabSize: 4, insertSpaces: false }
];

async function editsFor(document: vscode.TextDocument, formattingOptions: vscode.FormattingOptions): Promise<vscode.TextEdit[]> {
	return (await vscode.commands.executeCommand<vscode.TextEdit[]>('vscode.executeFormatDocumentProvider', document.uri, formattingOptions)) ?? [];
}

async function testHost(): Promise<void> {
	const folder = vscode.workspace.workspaceFolders?.[0];
	assert.ok(folder, 'The runner must provide its disposable workspace');
	const extension = vscode.extensions.getExtension('basicnullification.vbnet-formatter');
	assert.ok(extension, 'Development extension is installed in the test host');
	await extension.activate();
	assert.equal(extension.isActive, true);
	console.log(`Host: VS Code ${vscode.version}; extension activated`);
	let passed = 0;
	for (const container of ['Module', 'Class', 'Structure']) {
		for (const eol of ['\n', '\r\n']) {
			for (const option of options) {
				const label = `${container}/${eol === '\n' ? 'LF' : 'CRLF'}/${option.name}`;
				const receiver = container === 'Module' ? 'Global.Flags' : container === 'Class' ? 'MyClass' : 'Me';
				const uri = vscode.Uri.joinPath(folder.uri, `${container}-${eol.length}-${option.name}.vb`);
				const source = [
					`  Public ${container} [Sample]`,
					"' café 😀  ",
					'Private Sub Before()',
					' If nOt(nOt(nOt(True))) REM sub condition',
					" ReTuRn ' early exit café 😀  ",
					' eXiT\tSuB REM exit tail  ',
					"' still in Sub",
					' eLsEiF\tNoT\tNot\tFalse\tThEn REM conditional alternative  ',
					"' conditional café 😀",
					'Return',
					'Exit Sub',
					" ElseIf (Not( nOt True ) )'next alternative",
					'Return',
					' eLsE\tREM alternative  ',
					"' Sub alternative café 😀",
					'If Not(Global.Flags.value("café", , fallback:=nested(1, (Nothing),)) Like "café*")AndAlso([Class].Then())Then',
					'ElseIf (Not Not True>=Not(True)) OrElse Not(False AndAlso Not Not( Not True ))',
					'Exit Sub',
					'Else',
					'Return',
					'End If',
					' Return',
					'Exit Sub',
					'End If',
					'While Global.Flags.Ready(, fallback:=nested(1,))',
					'If ready Then',
					'Continue While',
					'Else',
					'Exit While',
					'End If',
					'End While',
					'For [index] As Integer = -1 To Global.Bounds.End(, fallback:=2) Step +1',
					'If ready Then',
					'Continue For',
					'Else',
					'Exit For',
					'End If',
					'Next INDEX',
					'For other = start To finish',
					'Next',
					'Try',
					'If ready Then',
					'Exit Try',
					'End If',
					'Catch',
					'Exit Try',
					'Finally',
					'While True',
					'Exit While',
					'End While',
					'End Try',
					'Select Case Global.Values.Get(, fallback:=1)',
					'Case -1 To 2, Is >= limit',
					'If ready Then',
					'Exit Select',
					'End If',
					'Case Else',
					'Select Case True',
					'Case True',
					'Exit Select',
					'End Select',
					'End Select',
					"' after Sub If",
					' End Sub',
					'Public Function Read() As String',
					" ' body",
					` iF\tNot Not((${receiver}.value(True, count:=-2, [Class]:=Nothing)) Like ("[A-Z]*")) OrElse [Await].ready\tThEn`,
					' If (Not Not\tTrue ) REM nested',
					' ReTuRn "café ""😀""" REM raw tail  ',
					'Else',
					'Exit Function',
					'End If',
					' eXiT\tFuNcTiOn REM function exit  ',
					"' still in Function",
					" ElseIf((True))Then'conditional alternative",
					'Return "conditional"',
					'Exit Function',
					' ElseIf False Or Not([True]) Xor (NotTrue And ("café"Like[text].value(, text:="café", fallback:=root.Then)))',
					'Return "second conditional"',
					" Else'function alternative",
					'Return "alternative"',
					'Exit Function',
					'End If',
					'Do',
					'If ready Then',
					'Continue Do',
					'Else',
					'Exit Do',
					'End If',
					'Loop Until Global.Flags.Done(, fallback:=True)',
					'Do While True',
					'Loop',
					'Do Until False',
					'Loop',
					'Do',
					'Loop While [True]',
					'With Global.Factory.Get(, fallback:=resource)',
					'Using resources.Current',
					'SyncLock (gate)',
					'If ready Then',
					'Exit Function',
					'End If',
					'End SyncLock',
					'End Using',
					'End With',
					"' after Function If",
					' End Function',
					'Friend Function Flag() As Boolean',
					'Return True',
					'End Function',
					'Private Function Number() As Double',
					' Return -1.25e-2',
					'Return +\t.25 REM signed tail',
					'End Function',
					'Sub After()',
					' Return REM final exit',
					'End Sub',
					` End ${container}`,
					''
				].join(eol);
				// Expected text is independent of the engine and includes untouched trailing spaces.
				const indent = option.insertSpaces ? '  ' : '\t';
				const expected = [
					`Public ${container} [Sample]`,
					`${indent}' café 😀  `,
					`${indent}Private Sub Before()`,
					`${indent.repeat(2)}If nOt(nOt(nOt(True))) REM sub condition`,
					`${indent.repeat(3)}ReTuRn ' early exit café 😀  `,
					`${indent.repeat(3)}eXiT\tSuB REM exit tail  `,
					`${indent.repeat(3)}' still in Sub`,
					`${indent.repeat(2)}eLsEiF\tNoT\tNot\tFalse\tThEn REM conditional alternative  `,
					`${indent.repeat(3)}' conditional café 😀`,
					`${indent.repeat(3)}Return`,
					`${indent.repeat(3)}Exit Sub`,
					`${indent.repeat(2)}ElseIf (Not( nOt True ) )'next alternative`,
					`${indent.repeat(3)}Return`,
					`${indent.repeat(2)}eLsE\tREM alternative  `,
					`${indent.repeat(3)}' Sub alternative café 😀`,
					`${indent.repeat(3)}If Not(Global.Flags.value("café", , fallback:=nested(1, (Nothing),)) Like "café*")AndAlso([Class].Then())Then`,
					`${indent.repeat(3)}ElseIf (Not Not True>=Not(True)) OrElse Not(False AndAlso Not Not( Not True ))`,
					`${indent.repeat(4)}Exit Sub`,
					`${indent.repeat(3)}Else`,
					`${indent.repeat(4)}Return`,
					`${indent.repeat(3)}End If`,
					`${indent.repeat(3)}Return`,
					`${indent.repeat(3)}Exit Sub`,
					`${indent.repeat(2)}End If`,
					`${indent.repeat(2)}While Global.Flags.Ready(, fallback:=nested(1,))`,
					`${indent.repeat(3)}If ready Then`,
					`${indent.repeat(4)}Continue While`,
					`${indent.repeat(3)}Else`,
					`${indent.repeat(4)}Exit While`,
					`${indent.repeat(3)}End If`,
					`${indent.repeat(2)}End While`,
					`${indent.repeat(2)}For [index] As Integer = -1 To Global.Bounds.End(, fallback:=2) Step +1`,
					`${indent.repeat(3)}If ready Then`,
					`${indent.repeat(4)}Continue For`,
					`${indent.repeat(3)}Else`,
					`${indent.repeat(4)}Exit For`,
					`${indent.repeat(3)}End If`,
					`${indent.repeat(2)}Next INDEX`,
					`${indent.repeat(2)}For other = start To finish`,
					`${indent.repeat(2)}Next`,
					`${indent.repeat(2)}Try`,
					`${indent.repeat(3)}If ready Then`,
					`${indent.repeat(4)}Exit Try`,
					`${indent.repeat(3)}End If`,
					`${indent.repeat(2)}Catch`,
					`${indent.repeat(3)}Exit Try`,
					`${indent.repeat(2)}Finally`,
					`${indent.repeat(3)}While True`,
					`${indent.repeat(4)}Exit While`,
					`${indent.repeat(3)}End While`,
					`${indent.repeat(2)}End Try`,
					`${indent.repeat(2)}Select Case Global.Values.Get(, fallback:=1)`,
					`${indent.repeat(3)}Case -1 To 2, Is >= limit`,
					`${indent.repeat(4)}If ready Then`,
					`${indent.repeat(5)}Exit Select`,
					`${indent.repeat(4)}End If`,
					`${indent.repeat(3)}Case Else`,
					`${indent.repeat(4)}Select Case True`,
					`${indent.repeat(5)}Case True`,
					`${indent.repeat(6)}Exit Select`,
					`${indent.repeat(4)}End Select`,
					`${indent.repeat(2)}End Select`,
					`${indent.repeat(2)}' after Sub If`,
					`${indent}End Sub`,
					`${indent}Public Function Read() As String`,
					`${indent}${indent}' body`,
					`${indent.repeat(2)}iF\tNot Not((${receiver}.value(True, count:=-2, [Class]:=Nothing)) Like ("[A-Z]*")) OrElse [Await].ready\tThEn`,
					`${indent.repeat(3)}If (Not Not\tTrue ) REM nested`,
					`${indent.repeat(4)}ReTuRn "café ""😀""" REM raw tail  `,
					`${indent.repeat(3)}Else`,
					`${indent.repeat(4)}Exit Function`,
					`${indent.repeat(3)}End If`,
					`${indent.repeat(3)}eXiT\tFuNcTiOn REM function exit  `,
					`${indent.repeat(3)}' still in Function`,
					`${indent.repeat(2)}ElseIf((True))Then'conditional alternative`,
					`${indent.repeat(3)}Return "conditional"`,
					`${indent.repeat(3)}Exit Function`,
					`${indent.repeat(2)}ElseIf False Or Not([True]) Xor (NotTrue And ("café"Like[text].value(, text:="café", fallback:=root.Then)))`,
					`${indent.repeat(3)}Return "second conditional"`,
					`${indent.repeat(2)}Else'function alternative`,
					`${indent.repeat(3)}Return "alternative"`,
					`${indent.repeat(3)}Exit Function`,
					`${indent.repeat(2)}End If`,
					`${indent.repeat(2)}Do`,
					`${indent.repeat(3)}If ready Then`,
					`${indent.repeat(4)}Continue Do`,
					`${indent.repeat(3)}Else`,
					`${indent.repeat(4)}Exit Do`,
					`${indent.repeat(3)}End If`,
					`${indent.repeat(2)}Loop Until Global.Flags.Done(, fallback:=True)`,
					`${indent.repeat(2)}Do While True`,
					`${indent.repeat(2)}Loop`,
					`${indent.repeat(2)}Do Until False`,
					`${indent.repeat(2)}Loop`,
					`${indent.repeat(2)}Do`,
					`${indent.repeat(2)}Loop While [True]`,
					`${indent.repeat(2)}With Global.Factory.Get(, fallback:=resource)`,
					`${indent.repeat(3)}Using resources.Current`,
					`${indent.repeat(4)}SyncLock (gate)`,
					`${indent.repeat(5)}If ready Then`,
					`${indent.repeat(6)}Exit Function`,
					`${indent.repeat(5)}End If`,
					`${indent.repeat(4)}End SyncLock`,
					`${indent.repeat(3)}End Using`,
					`${indent.repeat(2)}End With`,
					`${indent.repeat(2)}' after Function If`,
					`${indent}End Function`,
					`${indent}Friend Function Flag() As Boolean`,
					`${indent}${indent}Return True`,
					`${indent}End Function`,
					`${indent}Private Function Number() As Double`,
					`${indent}${indent}Return -1.25e-2`,
					`${indent}${indent}Return +\t.25 REM signed tail`,
					`${indent}End Function`,
					`${indent}Sub After()`,
					`${indent}${indent}Return REM final exit`,
					`${indent}End Sub`,
					`End ${container}`,
					''
				].join(eol);
				await vscode.workspace.fs.writeFile(uri, Buffer.from(source));
				const document = await vscode.workspace.openTextDocument(uri);
				assert.equal(document.languageId, 'vb', label);
				assert.equal(document.getText(), source, `${label}: input text`);
				const edits = await editsFor(document, option);
				// VS Code may minimize the provider's whole-document replacement.
				assert.ok(edits.length > 0, `${label}: formatting edits returned`);
				for (const edit of edits) assert.equal(document.validateRange(edit.range).isEqual(edit.range), true, `${label}: valid edit range`);
				const edit = new vscode.WorkspaceEdit();
				edit.set(uri, edits);
				assert.equal(await vscode.workspace.applyEdit(edit), true, label);
				assert.equal(document.getText(), expected, `${label}: applied text`);
				assert.equal(await document.save(), true, `${label}: save`);
				assert.equal(Buffer.from(await vscode.workspace.fs.readFile(uri)).toString('utf8'), expected, `${label}: saved bytes`);
				assert.deepEqual(await editsFor(document, option), [], `${label}: repeat returns no edits`);
				assert.equal(document.isDirty, false, `${label}: repeat stays clean`);
				console.log(`PASS ${label}: edit ranges, exact apply, save and repeat`);
				passed++;
			}
		}
	}
	const unsupported = await readFile(path.resolve(__dirname, '../../../src/test/fixtures/host-smoke.vb'), 'utf8');
	const uri = vscode.Uri.joinPath(folder.uri, 'unsupported.vb');
	await vscode.workspace.fs.writeFile(uri, Buffer.from(unsupported));
	const document = await vscode.workspace.openTextDocument(uri);
	assert.equal(document.languageId, 'vb');
	assert.deepEqual(await editsFor(document, options[0]!), [], 'Unsupported fixture returns no edits');
	assert.equal(document.getText(), unsupported);
	assert.equal(document.isDirty, false);
	assert.equal(Buffer.from(await vscode.workspace.fs.readFile(uri)).toString('utf8'), unsupported);
	console.log('PASS unsupported fixture: no edits and unchanged bytes');
	const plain = await vscode.workspace.openTextDocument({ language: 'plaintext', content: '  Module M\nEnd Module\n' });
	assert.deepEqual(await editsFor(plain, options[0]!), [], 'Provider does not register for plaintext');
	console.log('PASS plaintext: no formatter edits');
	console.log(`${passed + 2} automated host checks passed`);
}

export async function run(): Promise<void> {
	let timeout: ReturnType<typeof setTimeout> | undefined;
	try {
		await Promise.race([
			testHost(),
			new Promise<never>((_, reject) => {
				timeout = setTimeout(() => reject(new Error('Host tests exceeded 60 seconds')), 60_000);
			})
		]);
	} finally {
		clearTimeout(timeout);
	}
}
