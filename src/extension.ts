import * as vscode from 'vscode';
import { formatDocument } from './formatter/formatter';

export function activate(context: vscode.ExtensionContext): void {
    const provider = vscode.languages.registerDocumentFormattingEditProvider(
        { language: 'vb' },
        {
            provideDocumentFormattingEdits(document, options, token) {
                if (token.isCancellationRequested) return [];

                const original = document.getText();
                const formatted = formatDocument(original, {
                    tabSize: options.tabSize,
                    insertSpaces: options.insertSpaces
                });

                if (original === formatted || token.isCancellationRequested)
                    return [];
                return [
                    vscode.TextEdit.replace(
                        new vscode.Range(
                            document.positionAt(0),
                            document.positionAt(original.length)
                        ),
                        formatted
                    )
                ];
            }
        }
    );
    context.subscriptions.push(provider);
}
