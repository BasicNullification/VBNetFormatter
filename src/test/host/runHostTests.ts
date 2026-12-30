import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { runTests } from '@vscode/test-electron';

async function main(): Promise<void> {
	const root = await mkdtemp(path.join(os.tmpdir(), 'vbnet-formatter-host-'));
	const workspace = path.join(root, 'workspace');
	try {
		await mkdir(workspace);
		await mkdir(path.join(root, 'user-data', 'User'), { recursive: true });
		await writeFile(
			path.join(root, 'user-data', 'User', 'settings.json'),
			JSON.stringify({ 'files.autoSave': 'off', 'editor.formatOnSave': false, 'editor.detectIndentation': false, 'telemetry.telemetryLevel': 'off', 'chat.disableAIFeatures': true })
		);
		await runTests({
			// Keep VS Code's bundled source/configs outside the development workspace.
			cachePath: path.join(os.tmpdir(), 'vbnet-formatter-vscode-cache'),
			extensionDevelopmentPath: path.resolve(__dirname, '../../..'),
			extensionTestsPath: path.join(__dirname, 'suite.js'),
			version: process.env.VSCODE_TEST_VERSION || 'stable',
			vscodeExecutablePath: process.env.VSCODE_TEST_EXECUTABLE || undefined,
			// Integrated/agent terminals can inherit Electron's Node-only mode.
			extensionTestsEnv: { ELECTRON_RUN_AS_NODE: undefined },
			launchArgs: [workspace, '--disable-extensions', '--disable-telemetry', '--user-data-dir', path.join(root, 'user-data'), '--extensions-dir', path.join(root, 'extensions')]
		});
	} finally {
		// Only remove the temporary directory created by this invocation.
		if (path.dirname(root) !== path.resolve(os.tmpdir()) || !path.basename(root).startsWith('vbnet-formatter-host-')) throw new Error('Unexpected host test directory');
		await rm(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
	}
}

void main().catch((error: unknown) => {
	console.error(error);
	process.exitCode = 1;
});
