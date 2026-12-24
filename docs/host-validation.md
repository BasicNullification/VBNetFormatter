# Host validation record

[Documentation](README.md) · [Development checklist](development.md#validation-and-host-smoke-tests)

## Reusable VS Code fixture

Use [host-smoke.vb](../src/test/fixtures/host-smoke.vb) in an Extension Development Host. It intentionally contains uneven indentation, tabs, Unicode, strings, interpolation, directives, continuations, supported XML shapes, unsupported paired XML and an incomplete statement. It is formatting input, not a compilable VB program.

1. Build the extension and launch **Run VB.NET Formatter** with F5 as described in the development guide. If a previous workspace is restored, open this repository explicitly before continuing.
2. Open the fixture and confirm **Visual Basic** language mode. Check **Developer: Show Running Extensions** for `basicnullification.vbnet-formatter` and inspect the Debug Console for activation errors.
3. Use **Format Document With...** and select **VB.NET Formatter** for this invocation. The buffer must remain identical, without becoming dirty. Repeat with spaces and tabs selected in the editor, and with LF and CRLF copies. Do not save indentation or line-ending experiments over the tracked fixture.
4. Repeat with the normally used VB extensions enabled. Record their names, versions, language mode, provider choices and any conflicts. Confirm ordinary **Format Document** respects the existing default formatter; selecting this provider once must not change that setting. Use a disposable copy if the existing default formatter changes source.
5. Record results and errors in [issue #5](https://github.com/BasicNullification/VBNetFormatter/issues/5). Leave unchecked criteria open. A CLI extension inventory establishes installation, not enablement or activation.

The reusable mixed-syntax fixture must produce no edits; it remains outside the [supported formatting scope](formatting.md#comment-only-module-blocks). Cancellation is covered by the provider's guard in source but has not been exercised in a host; an instantaneous no-op is insufficient evidence of cancellation behavior.

## Attempt on 2026-12-23

| Check | Observed result |
| --- | --- |
| Strict checking and unit tests | `npm run check` and `npm test` passed; 465 tests, including build. |
| Installed stable host | VS Code 1.151.1, commit `5333c1dd678257d8b3d71cbd683e0923ad2d3d0d`, x64, reported by `code --version`. |
| Development-host launch | `code --new-window --extensionDevelopmentPath="V:\source\repos\VSCode Extensions\VBNetFormatter"` returned success; a window titled **[Extension Development Host]** was observed, restoring an unrelated workspace. This does not prove this extension activated. |
| Relevant installed extensions | `dnakode.vbnet-language-support@0.1.21`, `serkonda7.vscode-vba@1.2.1` and `esbenp.prettier-vscode@12.4.0` appeared in `code --list-extensions --show-versions`. Coexistence is unverified. |
| Automation limitation | The Open File dialog was visible, but its observed filename control could not be targeted: `element 2081 is not available in cached app state for Code.exe`. Window reselection and keyboard focus recovery did not establish filename focus. UI input stopped. |
| Activation, fixture language mode, formatter choice and unchanged buffer | Unverified; the fixture could not be reliably opened through automation. |
| Default formatter and coexistence | Unverified. No default formatter or extension enablement settings were changed. |
| Shared F5 launch and Debug Console | Unverified; direct CLI launch is not evidence for the shared F5 path or an error-free activation. |

Initial sandboxed CLI inspection emitted crashpad access-denied diagnostics and an `EPERM` error creating a VS Code log directory. The permitted CLI launch returned without output. These are environment observations, not a diagnosed extension defect. The fixture and this record were added after the attempt and have not yet been committed or pushed.

Foundation remains open at 4 of 6 completed issues (66.7%). [VS Code verification](https://github.com/BasicNullification/VBNetFormatter/issues/5) and [Visual Studio verification](https://github.com/BasicNullification/VBNetFormatter/issues/6) still require their host acceptance checks.

## Follow-up on 2026-12-23

After the user opened the fixture, the development host became targetable and the following checks succeeded:

- The editable `host-smoke.vb` tab was open in **Visual Basic** mode, using UTF-8, LF and tab size 4.
- **Format Document With...** offered **VB.NET Formatter** alongside **VB.NET Language Support**, with the latter marked **(default)**.
- Selecting **VB.NET Formatter** returned to the clean fixture tab without a dirty marker; the deliberately uneven source remained visibly unchanged.
- **Developer: Show Running Extensions** listed `basicnullification.vbnet-formatter` with **Activation: 5ms** and VB.NET Language Support with **Activation: 67ms**. This verifies activation in the prepared host, rather than merely observing a host window.
- Reopening the formatter picker after invocation still marked **VB.NET Language Support** as the default. Selecting our provider once did not replace that default.

The observed VB.NET Language Support installation is 0.1.21. Its language server was running concurrently. This establishes a basic coexistence result for that extension, not compatibility with every installed extension. The fixture is intentionally incomplete; three source problems appeared after the language server analyzed it. These are not evidence of formatter activation errors.

At this checkpoint, the shared F5 launch path, Debug Console inspection, ordinary Format Document, CRLF and spaces variants, and cancellation remained unverified. No file edits or settings changes were made through the host. Issue #5 remained open pending the remaining smoke checks.

## VS Code smoke completion on 2026-12-23

The shared **Run VB.NET Formatter** configuration was selected in the parent workspace. Pressing F5 ran its configured `npm: build` prerequisite and opened a new Extension Development Host with the smoke fixture restored. The parent displayed **Debugging started**, one active session, and restart/stop controls. The host used the same VS Code stable 1.151.1 installation recorded above.

The Debug Console was inspected after launch and again after formatting. It contained Node deprecation warnings **DEP0169** (`url.parse()`) and **DEP0040** (`punycode`), displayed from `extensionHostProcess.js`. No formatter activation exception was observed. The origin of these warnings was not isolated; they are recorded rather than attributed to a particular extension.

| Smoke check | Result |
| --- | --- |
| Original fixture, UTF-8/LF, tabs at width 4 | Prior explicit provider invocation left the tab clean and source visibly unchanged, with Visual Basic mode and formatter activation verified. |
| Disposable fixture, UTF-8/CRLF, spaces at width 2 | Created `dist/host-smoke-crlf.vb` from the tracked fixture with CRLF. Selected **Indent Using Spaces**, width 2, for that editor. Explicitly selecting **VB.NET Formatter** left the tab clean, the uneven text visibly unchanged, and the status bar at **CRLF** and **Spaces: 2**. |
| Existing default formatter | On a separate valid `dist/host-default.vb`, ordinary **Format Document** completed without a provider prompt, error notification or visible source change. Reopening **Format Document With...** still marked **VB.NET Language Support** as **(default)** and offered **VB.NET Formatter** separately. This verifies the observed default-selection behavior; it does not instrument the other provider's internals. |
| Concurrent VB extension | VB.NET Language Support 0.1.21 remained active, with its language-server status visible, while our formatter was selectable and invoked successfully. |

The disposable files are local outputs under ignored `dist/`; neither the tracked fixture nor any default formatter or extension enablement setting was changed. Only the disposable CRLF editor's indentation option was changed. The original fixture was selected again at the end. The intentionally incomplete fixture produced source diagnostics from the language tooling; these were separate from Debug Console output.

Validation passed: `npm run check`, `npm test` (465 tests including build), and `git diff --check`. These manual observations cover a small host sample and two option/EOL combinations; they do not establish exact edit arrays, compatibility with every extension, or a complete host matrix. Host cancellation remains unverified and belongs with later cancellation/integration work; it is not inferred from the instantaneous no-op provider.

The [VS Code host topic](https://github.com/BasicNullification/VBNetFormatter/issues/5) is complete for its documented smoke acceptance. Foundation is now 5 of 6 completed issues (83.3%); [Visual Studio 2026 project loading/build](https://github.com/BasicNullification/VBNetFormatter/issues/6) remains open. No source-changing formatter behavior is enabled.

## Visual Studio smoke completion on 2026-12-23

Visual Studio Community 2026 **18.13.2** (installation build **18.13.12514.329**, stable) was identified with the installed `vswhere.exe` and launched from `C:\Program Files\Microsoft Visual Studio\18\Community\Common7\IDE\devenv.exe`.

Dependencies were installed with `npm ci --ignore-scripts --no-audit --no-fund` (4 development packages). `npm run check` and `npm test` passed with 465 tests, including the TypeScript build. The environment used Node.js **22.22.2** and npm **10.9.7**; the tracked lockfile was unchanged.

Opened `VBNetFormatter.slnx` from Visual Studio's recent projects. The solution loaded with **Documentation** and **VBNetFormatter** nodes in Solution Explorer, without an unavailable-project or load-error indication. Ran **Build Solution** with Ctrl+Shift+B in **Debug / Any CPU**. The Output pane showed the project invoking the configured npm build:

```text
1>------ Build started: Project: VBNetFormatter, Configuration: Debug Any CPU ------
1>
1>  > vbnet-formatter@0.1.0 build
1>  > tsc -p tsconfig.json
1>
========== Build: 1 succeeded or up-to-date, 0 failed, 0 skipped ==========
========== Build completed at 1:01 AM and took 03.381 seconds ==========
```

The status bar reported **Build succeeded**. This verifies the `.slnx`/`.esproj` entry point and npm-driven build in the installed IDE, in addition to the separate command-line checks. Visual Studio did not require a project-file change, dependency update or migration. Extension debugging remains in VS Code; no Visual Studio extension-debugging claim is made.

The [Visual Studio host topic](https://github.com/BasicNullification/VBNetFormatter/issues/6) is complete. Together with the bounded tokenizer review and VS Code host checks, this completes all 6 Foundation topics (100%). The next milestone is Indentation (0.2). Broader host matrices, automated integration, cancellation and source-changing safety remain separate work; the engine was still a no-op at this checkpoint. Source-changing behavior added afterward requires its own verification.
