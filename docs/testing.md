# Automated testing

[Documentation](README.md) · [Development guide](development.md) · [Manual host records](host-validation.md)

## Commands

Use Node.js 22 or newer for the development test tooling.

```powershell
npm ci
npm run test:all
```

`test:all` runs strict TypeScript checking, the existing engine unit tests and the automated VS Code Extension Host tests. Each command exits unsuccessfully when its checks fail. To run a layer separately:

| Command             | Checks                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `npm run check`     | Strict TypeScript checking, including the host test code.                                 |
| `npm test`          | Build and fast tokenizer/formatter unit tests using Node's built-in test runner.          |
| `npm run test:host` | Build, launch an isolated VS Code instance, run integration assertions and exit the host. |

## Extension Host runner

The development-only `@vscode/test-electron` dependency follows Microsoft's [custom extension test runner](https://code.visualstudio.com/api/working-with-extensions/testing-extension#advanced-setup-your-own-runner) approach. The suite uses Node assertions directly, so it needs no additional test framework. The formatting engine and shipped extension still have no runtime npm dependencies.

The first host run downloads VS Code stable into `vbnet-formatter-vscode-cache` under the operating system's temporary directory; later runs reuse that installation, although resolving the latest stable version still needs network access. Keeping the downloaded installation outside the repository prevents its bundled source/configuration files from becoming workspace TypeScript projects. The download cache persists between runs and can be regenerated if the operating system clears it. A desktop session is needed locally and a test window may appear briefly. Linux CI runs under Xvfb. A new temporary workspace, user-data directory and extensions directory are created for every invocation. Installed user extensions are disabled in this test instance, and normal workspace files and settings are not edited. These per-run temporary directories are removed when the host exits. The launcher clears inherited `ELECTRON_RUN_AS_NODE` only in its child environment so an integrated or agent terminal can launch the actual application.

The suite explicitly activates `basicnullification.vbnet-formatter` and invokes `vscode.executeFormatDocumentProvider`, which exercises the registered provider through VS Code. Independently written expectations check Module, Class and Structure samples with LF/CRLF and spaces/tabs, including literal Returns, sibling transitions, Unicode, escaped quotes and trailing spaces. Assertions verify `.vb` language detection, valid edit ranges, exact text after applying edits, saved bytes and a clean repeat with no edits. VS Code can minimize the provider's whole-document replacement into smaller edits, so the suite checks their result rather than requiring one command-level edit. The existing unsupported mixed-syntax fixture must return no edits and stay unchanged. A plaintext document must receive no formatter edits.

The assertions have a 60-second execution timeout after the host calls the suite. This does not bound downloading or host startup. The GitHub Actions job has a separate 15-minute limit. Assertion failures propagate to the command's exit code.

## Selecting VS Code

To test a particular release instead of the latest stable version:

```powershell
$env:VSCODE_TEST_VERSION = '1.96.0'
npm run test:host
Remove-Item Env:VSCODE_TEST_VERSION
```

To use an already available installation without downloading or resolving a release:

```powershell
$env:VSCODE_TEST_EXECUTABLE = 'C:\path\to\Code.exe'
npm run test:host
Remove-Item Env:VSCODE_TEST_EXECUTABLE
```

Use the actual VS Code executable, not the `code` shell wrapper. An executable override takes precedence over `VSCODE_TEST_VERSION`; the suite prints the running VS Code version. Profiles and test files remain isolated with either option. Download/network errors and an invalid executable fail the run; they are not skipped tests.

## Continuous integration and limits

[The Tests workflow](../.github/workflows/test.yml) runs checking, unit tests and host tests on Windows and Linux for pushes, pull requests and manual dispatch. It uses Node 22 and VS Code stable. Nothing is published or packaged by the workflow.

These integration checks verify the provider API and saved output. They do not exercise the formatter picker, editor indentation controls, automatic language-event activation timing, other extensions, cancellation, minimum-version compatibility, packaging, Visual Studio project loading or the debug host's close-first shutdown problem. Manual milestone checks remain useful for those UI and coexistence behaviors; historical results remain in the [host validation record](host-validation.md). Future formatting rules generally belong in fast engine tests, with host cases added when there is a distinct integration risk.
