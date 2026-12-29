# Host validation record

[Documentation](README.md) · [Development checklist](development.md#validation-and-host-smoke-tests)

## Automated Extension Host validation on 2026-12-28

The [automated runner](testing.md#extension-host-runner) passed on Windows with downloaded stable VS Code 1.151.1. `npm run test:all` passed strict checking, all 955 existing unit tests and 14 host scenarios in 11.1 seconds with the VS Code download cached. The host scenarios cover Module/Class/Structure, LF/CRLF and spaces2/tabs4, plus unsupported mixed syntax and plaintext exclusion. Exact applied text, saved bytes, valid command-level edit ranges and no-edit/clean repeat behavior passed. The runner received host exit code 0 and removed its temporary data; no computer-use interaction was needed.

A negative control changed only an ignored compiled expected string: the host failed at the exact applied-text assertion and the command returned exit code 1. The compiled file was restored before the complete passing run. This also exercised the executable override without a download/version lookup. The initial launch experiments identified inherited `ELECTRON_RUN_AS_NODE`, Windows paths with spaces in the older runner and VS Code's command-level edit minimization; the final runner handles those observed cases.

This verifies the isolated provider API path, with explicit extension activation and other installed extensions disabled. It does not establish automatic activation timing, picker/default-formatter UI behavior, coexistence, cancellation, minimum-version compatibility, packaging, Visual Studio project loading or a fix for the debugger close-first hang. The added Windows/Linux GitHub Actions workflow has not run remotely because these changes are uncommitted and unpublished. Historical manual records below retain their original evidence and limitations.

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

## Source-changing indentation smoke on 2026-12-23

Added [host-indent.vb](../src/test/fixtures/host-indent.vb), an intentionally uneven but supported Module with two parameterless, comment-only Sub members. It includes Unicode, sibling transitions, inline comments, and XML/interpolation-looking text inside an opaque REM comment. Keep this tracked fixture unformatted; use disposable copies under ignored `dist/` for host experiments.

Repeatable procedure:

1. Run the development checks, then launch **Run VB.NET Formatter** with F5. Open a disposable copy of the supported fixture in Visual Basic mode.
2. Use LF with tabs at size 4, then a fresh CRLF copy with **Indent Using Spaces → 2**. These are per-editor options; leave default formatter and extension enablement settings unchanged.
3. For each copy, use **Format Document With... → VB.NET Formatter**. Save only the disposable result and compare it to the [documented indentation](formatting.md#comment-only-sub-members): Module boundaries at column zero, Sub boundaries/Module comments one level in, and Sub body comments two levels in. Preserve every other character and each line ending.
4. Invoke the same provider again on each saved output; the editor must remain clean. Repeat the existing unsupported `host-smoke.vb` check without saving changes over it.
5. Check **Developer: Show Running Extensions** and the parent Debug Console. Record actual results and limits in the current indentation tracking topic, [issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7), rather than reopening the completed Foundation smoke topic.

Observed with VS Code stable **1.151.1**, commit **5333c1dd678257d8b3d71cbd683e0923ad2d3d0d**, x64. F5 from the project launched a fresh Development Host, which restored the Bill Buddy workspace. Only this repository's fixtures/disposable copies were used; no files in that other project were edited.

| Sample | Actual editor options | Result |
| --- | --- | --- |
| `dist/host-indent-lf.vb` | LF, UTF-8, tabs, tab size 4 | Explicit provider invocation changed indentation. Saved text matched an independently written exact expected string, including Unicode/comment contents and final LF. Second invocation left the editor clean. |
| `dist/host-indent-crlf.vb` | CRLF, UTF-8, spaces, size 2 | Saved text matched an independently written exact expected string with two/four spaces and every CRLF retained. Second invocation left the editor clean. |
| Tracked `src/test/fixtures/host-smoke.vb` | LF, UTF-8, tabs, tab size 4 | Explicit provider invocation left the editor clean with no tracked-file diff. Its unsupported XML/interpolation/directives/incomplete syntax remained unchanged. |

The picker offered **VB.NET Formatter** alongside **VB.NET Language Support (default)** on every invocation. Running Extensions reported `basicnullification.vbnet-formatter` activation in **7 ms**, alongside VB.NET Language Support **0.1.21** (72 ms). The existing default was retained. The original unsupported fixture was selected again at the end, with the running-extensions dialog dismissed. Only the disposable CRLF editor's indentation option changed.

The Debug Console contained Node deprecation warnings DEP0169 (`url.parse()`) and DEP0040 (`punycode`), as in earlier host checks; their origin was not isolated. The version CLI also emitted a Crashpad access-denied diagnostic and returned the version above; its generated local `debug.log` was removed. These diagnostics did not prevent the observed formatting checks. No formatter exception was observed in the inspected Debug Console.

Validation: `npm run check` and `npm test` passed **539 tests**, including build. Automated tests now read both actual fixtures, assert supported exact output/idempotence with tabs/spaces and LF/CRLF, and assert unsupported-fixture preservation. Saved host outputs were compared independently through Node assertions; the LF file also remained equal after its second invocation. `git diff --check` and relative documentation links passed.

This verifies the two sampled source-changing host combinations and the unsupported LF fixture. It does not assert exact edit arrays, host cancellation, every option/EOL combination or compatibility with every extension. Class/Structure, executable bodies and other unsupported syntax remain outside the current rule. Issue #7 remains open because its full declaration/member and nesting acceptance criteria are incomplete.

## Modifier-bearing indentation smoke on 2026-12-24

Added [host-modifiers.vb](../src/test/fixtures/host-modifiers.vb), an intentionally uneven supported Module with a mixed-case Public modifier and Public, Private, Friend and unmodified parameterless Subs. It retains Unicode comments, inline tabs and opaque XML/interpolation-looking comment text. Keep the tracked fixture unformatted. Follow the [source-changing smoke procedure](#source-changing-indentation-smoke-on-2026-12-23), substituting this fixture and changing the CRLF copy's outer modifier to mixed-case Friend.

A fresh F5 launch from the project opened the Extension Development Host in the restored Bill Buddy workspace. Only this repository's fixtures and ignored disposable copies were used. The provider was explicitly selected through **Format Document With... → VB.NET Formatter** for every invocation.

| Sample | Observed editor options | Result |
| --- | --- | --- |
| `dist/host-modifiers-lf.vb` | LF, UTF-8, tabs at width 4; `pUbLiC Module` | Saved output matched an independently written exact expected string. Module boundaries moved to column zero, Sub boundaries/Module comments received one tab, and Sub comments two. The second invocation left the editor clean; saved text remained exact. |
| `dist/host-modifiers-crlf.vb` | CRLF, UTF-8, spaces at width 2; `fRiEnD Module` | Saved output matched the independent expectation with two/four spaces and every CRLF retained. Inline tabs, keyword casing, Unicode and comments remained exact. The second invocation left the editor clean; saved text remained exact. |
| Tracked `src/test/fixtures/host-smoke.vb` | Existing Visual Basic editor | Explicit invocation left the editor clean and the tracked fixture had no diff. It was selected again after the running-extensions dialog was dismissed. |

The picker continued to mark **VB.NET Language Support** as **(default)** while offering our provider separately. Running Extensions showed Language Support active (354 ms activation); the formatter's activation timing was not captured in the visible portion of that list. Successful explicit formatting supplies the provider execution evidence. No default formatter or extension enablement setting changed; only the disposable CRLF editor's indentation option changed.

The inspected portion of the parent Debug Console contained MCP Diagnostics refresh/export messages and HTTP 404 failures fetching VS Code remote command-embedding caches (latest.txt and core.json). No formatter exception was observed in that portion; this is not a claim about the entire console history. The host's intentionally incomplete fixture still had three language-tooling diagnostics, separate from formatter execution.

Validation: `npm run check` and `npm test` passed **605 tests**, including build. The new regression reads the actual fixture and verifies exact output/idempotence for both outer modifiers, LF/CRLF and all three existing indentation option samples. Independent Node assertions compared the saved host files to expected text after both invocations. `git diff --check` passed.

This checkpoint covers the sampled modifier-bearing declarations, preservation and provider coexistence. It does not verify exact edit arrays, cancellation, packaging or a broad host/options matrix. [Issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7) remains open because Class/Structure, general member bodies and nesting are incomplete.

## Class member indentation smoke on 2026-12-24

Added [host-class.vb](../src/test/fixtures/host-class.vb), an intentionally uneven standalone Class with two unmodified, parameterless, comment-only Sub siblings. It includes mixed keyword casing, Unicode comments, inline spacing, comments between/after members and opaque XML/interpolation-looking comment contents. Keep the tracked fixture unformatted. Repeat the [source-changing smoke procedure](#source-changing-indentation-smoke-on-2026-12-23) with disposable copies of this fixture.

A fresh project F5 launch opened the Development Host in the restored Bill Buddy workspace. Only this repository's fixtures and ignored disposable copies were used. Explicit **Format Document With... → VB.NET Formatter** invocation produced these results:

| Sample | Observed editor options | Result |
| --- | --- | --- |
| `dist/host-class-lf.vb` | Visual Basic, LF, UTF-8, tabs at width 4 | Saved output matched an independently written exact expected string. Class boundaries moved to column zero; Sub boundaries/Class comments received one tab and Sub comments two. Second invocation left the editor clean; saved text remained exact. |
| `dist/host-class-crlf.vb` | Visual Basic, CRLF, UTF-8, spaces at width 2 | Saved output matched the independent expectation with two/four spaces and every CRLF retained. Casing, Unicode, comments and inline spacing remained exact. Second invocation left the editor clean; saved text remained exact. |
| Tracked `src/test/fixtures/host-smoke.vb` | Existing Visual Basic editor | Explicit provider invocation left the editor clean and produced no tracked-file diff. The fixture was selected again at the end. |

The provider picker consistently offered our formatter alongside **VB.NET Language Support (default)**. No formatter default or extension enablement setting changed; only the disposable CRLF editor's indentation option changed. Activation timing was not measured in this checkpoint. The inspected portion of the parent Debug Console contained MCP Diagnostics background-analysis, refresh and export messages; no formatter exception was observed there. This is a bounded observation, not a review of the entire console history.

Validation: `npm run check` and `npm test` passed **680 tests**, including build. A regression reads the actual Class fixture and verifies exact output/idempotence with LF/CRLF and all three existing indentation option samples. Independent Node assertions compared both saved host files to expected text, including after repeated invocations. `git diff --check` and relative documentation links passed.

This establishes the sampled Class/Sub provider behavior and unsupported-input preservation. Class/member modifiers, constructors, parameters and executable bodies remain excluded. Exact edit arrays, cancellation, packaging and broader host/options matrices remain unverified. [Issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7) stays open: Structure, general member bodies and nesting acceptance are incomplete.

## Class access-modifier smoke on 2026-12-24

Added [host-class-modifiers.vb](../src/test/fixtures/host-class-modifiers.vb), an intentionally uneven supported Class with a mixed-case Public header and Public, Friend, Private, Protected and unmodified Sub siblings. It preserves Unicode comments, inline tabs and opaque XML/interpolation-looking comment contents. Keep this fixture unformatted. Follow the [source-changing smoke procedure](#source-changing-indentation-smoke-on-2026-12-23), using this fixture and replacing the outer modifier with mixed-case Friend in the CRLF copy.

A fresh F5 launch opened the Development Host in the restored Bill Buddy workspace. Only this repository's fixtures and ignored disposable copies were used. Every formatting invocation explicitly selected **Format Document With... → VB.NET Formatter**.

| Sample | Observed editor options | Result |
| --- | --- | --- |
| `dist/host-class-modifiers-lf.vb` | Visual Basic, LF, UTF-8, tabs at width 4; Public Class | Saved output matched an independently written exact expected string. Class boundaries moved to column zero, Sub boundaries/Class comments received one tab and Sub comments two. Second invocation left the editor clean; saved text remained exact. |
| `dist/host-class-modifiers-crlf.vb` | Visual Basic, CRLF, UTF-8, spaces at width 2; Friend Class | Saved output matched the independent expectation with two/four spaces and every CRLF retained. Modifier casing, inline tabs, Unicode and comment contents remained exact. Second invocation left the editor clean; saved text remained exact. |
| Tracked `src/test/fixtures/host-smoke.vb` | Existing Visual Basic editor | Explicit provider invocation left the editor clean with no tracked-file diff. It was selected again at the end. |

The picker consistently retained **VB.NET Language Support (default)** alongside our formatter. No formatter default or extension enablement setting changed; only the disposable CRLF editor's indentation option changed. Activation timing was not measured. The inspected portion of the parent Debug Console contained MCP Diagnostics analysis/refresh/export messages, with no formatter exception observed there; this does not establish the contents of the entire console history.

Validation: `npm run check` and `npm test` passed **755 tests**, including build. The new regression reads the actual fixture and checks both outer modifiers, LF/CRLF and all three existing indentation option samples for exact output/idempotence. Independent Node assertions verified both saved host outputs after repeated formatting. `git diff --check` and relative documentation links passed.

This checkpoint verifies the two sampled combinations for single Class/Sub access modifiers. Combined/procedure modifiers, constructors, parameters and executable bodies remain unsupported. Exact edit arrays, cancellation, packaging and broader host/options matrices remain unverified. [Issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7) remains open because Structure, general member bodies and nesting criteria are incomplete.

## Structure member smoke on 2026-12-25

Added [host-structure.vb](../src/test/fixtures/host-structure.vb), an intentionally uneven supported Structure with two unmodified parameterless, comment-only Sub siblings. It includes mixed keyword casing, inline tabs, Unicode comments and opaque XML/interpolation-looking comment contents. Keep this fixture unformatted. Follow the [source-changing smoke procedure](#source-changing-indentation-smoke-on-2026-12-23), using this fixture for both disposable copies.

A fresh F5 launch opened the Development Host in the restored Bill Buddy workspace. Only this repository's fixtures and ignored disposable copies were used. Every formatting invocation explicitly selected **Format Document With... → VB.NET Formatter**.

| Sample | Observed editor options | Result |
| --- | --- | --- |
| `dist/host-structure-lf.vb` | Visual Basic, LF, UTF-8, tabs at width 4 | Saved output matched an independently written exact expected string. Structure boundaries moved to column zero, Sub boundaries/Structure comments received one tab and Sub body comments two. Second invocation left the editor clean; saved text remained exact. |
| `dist/host-structure-crlf.vb` | Visual Basic, CRLF, UTF-8, spaces at width 2 | Saved output matched the independent expectation with two/four spaces and every CRLF retained. Keyword casing, inline tabs, Unicode and comment contents remained exact. Second invocation left the editor clean; saved text remained exact. |
| Tracked `src/test/fixtures/host-smoke.vb` | Existing Visual Basic editor | Explicit provider invocation left the editor clean with no tracked-file diff. It remained selected at the end. |

The picker retained **VB.NET Language Support (default)** alongside our formatter. No formatter default or extension enablement setting changed; only the disposable CRLF editor's indentation option changed. Activation timing was not measured. The inspected portion of the parent Debug Console contained MCP Diagnostics refresh/export messages and initial analysis completion, with no formatter exception observed there; this is not a review of the entire console history.

Validation: `npm run check` and `npm test` passed **833 tests**, including build. The new regression reads the actual fixture and checks LF/CRLF and all three existing indentation option samples for exact output/idempotence. Independent Node assertions verified both saved host outputs, including after repeated formatting. `git diff --check` and relative documentation links passed.

This establishes the two sampled Structure/Sub provider combinations and unsupported-input preservation. Structure/Sub modifiers, constructors, parameters, executable bodies and nested declarations remain unsupported. Exact edit arrays, cancellation, packaging and broader host/options matrices remain unverified. [Issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7) stays open because general member bodies and nesting acceptance remain incomplete.

## Structure access-modifier smoke on 2026-12-27

Added [host-structure-modifiers.vb](../src/test/fixtures/host-structure-modifiers.vb), an intentionally uneven supported Structure with a mixed-case Public header and Public, Friend, Private and unmodified Sub siblings. It retains inline tabs, Unicode comments and opaque XML/interpolation-looking comment text. Keep this fixture unformatted. Follow the [source-changing smoke procedure](#source-changing-indentation-smoke-on-2026-12-23), replacing the outer modifier with mixed-case Friend in the disposable CRLF copy.

A fresh F5 launch opened the Development Host in the restored Bill Buddy workspace. Only this repository's fixtures and ignored disposable copies were used. Every formatting invocation explicitly selected **Format Document With... → VB.NET Formatter**.

| Sample | Observed editor options | Result |
| --- | --- | --- |
| `dist/host-structure-modifiers-lf.vb` | Visual Basic, LF, UTF-8, tabs at width 4; Public Structure | Saved output matched an independently written exact expected string. Structure boundaries moved to column zero, Sub boundaries/Structure comments received one tab and Sub body comments two. Second invocation left the editor clean; saved text remained exact. |
| `dist/host-structure-modifiers-crlf.vb` | Visual Basic, CRLF, UTF-8, spaces at width 2; Friend Structure | Saved output matched the independent expectation with two/four spaces and every CRLF retained. Modifier casing, inline tabs, Unicode and comment contents remained exact. Second invocation left the editor clean; saved text remained exact. |
| Tracked `src/test/fixtures/host-smoke.vb` | Existing Visual Basic editor | Explicit provider invocation left the editor clean with no tracked-file diff. It remained selected at the end. |

The picker retained **VB.NET Language Support (default)** alongside our formatter. No formatter default or extension enablement setting changed; only the disposable CRLF editor's indentation option changed. Activation timing was not measured. The inspected portion of the parent Debug Console contained MCP Diagnostics background-analysis, refresh and export messages, with no formatter exception observed there; this is not a review of the entire console history.

Validation: `npm run check` and `npm test` passed **907 tests**, including build. The new regression reads the actual fixture and checks both outer modifiers, LF/CRLF and all three existing indentation option samples for exact output/idempotence. Independent Node assertions verified both saved host outputs, including after repeated formatting. `git diff --check` and relative documentation links passed.

This establishes the two sampled Structure/Sub access-modifier combinations and unsupported-input preservation. Protected Structure Subs, combined/procedure modifiers, constructors, parameters, executable bodies and nested declarations remain unsupported. Exact edit arrays, cancellation, packaging and broader host/options matrices remain unverified. [Issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7) stays open because general member bodies and nesting acceptance remain incomplete.

## Module Function smoke on 2026-12-27

Added [host-functions.vb](../src/test/fixtures/host-functions.vb), an intentionally uneven supported Module mixing Private/Friend Subs with unmodified parameterless, comment-only Functions returning simple Integer/String types. It retains mixed keyword casing, a bracketed name, inline tabs, Unicode comments and opaque XML/interpolation-looking comment text. Keep this fixture unformatted. Follow the [source-changing smoke procedure](#source-changing-indentation-smoke-on-2026-12-23), using it for both disposable copies.

A fresh F5 launch opened the Development Host in the restored Bill Buddy workspace. Only this repository's fixtures and ignored disposable copies were used. Every formatting invocation explicitly selected **Format Document With... → VB.NET Formatter**.

| Sample | Observed editor options | Result |
| --- | --- | --- |
| `dist/host-functions-lf.vb` | Visual Basic, LF, UTF-8, tabs at width 4 | Saved output matched an independently written exact expected string. Module boundaries moved to column zero, Sub/Function boundaries and Module comments received one tab, and Function comments two. Second invocation left the editor clean; saved text remained exact. |
| `dist/host-functions-crlf.vb` | Visual Basic, CRLF, UTF-8, spaces at width 2 | Saved output matched the independent expectation with two/four spaces and every CRLF retained. Keyword casing, inline tabs, Unicode and comment contents remained exact. Second invocation left the editor clean; saved text remained exact. |
| Tracked `src/test/fixtures/host-smoke.vb` | Existing Visual Basic editor | Explicit provider invocation left the editor clean with no tracked-file diff. It remained selected at the end. |

The picker retained **VB.NET Language Support (default)** alongside our formatter. No formatter default or extension enablement setting changed; only the disposable CRLF editor's indentation option changed. Activation timing was not measured. The inspected portion of the parent Debug Console contained MCP Diagnostics analysis, refresh and export messages, with no formatter exception observed there; this is not a review of the entire console history. These comment-only Function samples are formatting inputs, not assertions of compiler-clean or warning-free code.

Validation: `npm run check` and `npm test` passed **945 tests**, including build. The new regression reads the actual fixture and checks LF/CRLF and all three existing indentation option samples for exact output/idempotence. Independent Node assertions verified both saved host outputs, including after repeated formatting. `git diff --check` and relative documentation links passed.

This establishes the two sampled Module Function combinations, mixed Sub/Function transitions and unsupported-input preservation. Function modifiers, parameters, complex return types, executable bodies and Class/Structure Functions remain unsupported. Exact edit arrays, cancellation, packaging and broader host/options matrices remain unverified. [Issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7) stays open because general member bodies and nesting acceptance remain incomplete.

## Class Function smoke on 2026-12-27

A fresh F5 Development Host verified mixed parameterless, comment-only Sub/Function siblings with simple explicit return types. Disposable files in ignored `dist/` contained uneven indentation, Unicode and opaque XML/interpolation-looking comments, mixed keyword casing and a bracketed return-type name. Every invocation explicitly selected **Format Document With... → VB.NET Formatter**.

| Sample | Observed editor options | Result |
| --- | --- | --- |
| `dist/slice82-class.vb` | Visual Basic, UTF-8, LF, tabs at width 4 | Public Class with Public/Friend/Private/Protected and unmodified Functions, mixed with Subs. Saved text matched an independently written exact expectation; a second invocation left the editor clean. Class boundaries used column zero, member boundaries/Class comments one tab and Function comments two. |
| `dist/slice82-module.vb` | Visual Basic, UTF-8, CRLF, spaces at width 2 | Friend Module with Public/Friend/Private and unmodified Functions, mixed with Subs. Saved text matched the independent expectation with two/four spaces and retained CRLFs. A second invocation left the editor clean. This also supplies the previously pending Module Function modifier sample. |
| Tracked `src/test/fixtures/host-smoke.vb` | Existing Visual Basic editor | Explicit invocation left the editor clean, with no tracked-file diff. |

Both saved disposable outputs remained exact after repeat invocations. VB.NET Language Support stayed marked as the default in the provider picker. No defaults or extension enablement changed; only the disposable Module editor used a per-editor spaces/width choice. The restored host workspace was Bill Buddy; no unrelated project files were edited. These comment-only Functions are formatting inputs, not compiler-clean or warning-free assertions.

Parent **Shift+F5** closed the development-host window. Subsequent parent snapshots still exposed the debug toolbar, and an attempted command-palette opening was not observed. Full debugger cleanup/parent responsiveness could not be confirmed; no launch-setting or shutdown fix is claimed. Activation timing and the Debug Console were not inspected for this sample.

Validation: `npm run check` and `npm test` passed **952 tests**, including build. Existing Function cases were extended to Class contexts, with one focused regression for Class parent transitions and Protected members. Independent assertions checked saved host text; MCP Diagnostics reported zero problems in the main workspace. Broader host/EOL/options combinations, exact edit arrays, cancellation and packaging remain unverified. General member bodies and nesting remain incomplete, so [issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7) stays open.

## Structure Function smoke on 2026-12-28

A fresh F5 Development Host opened the ignored disposable `dist/slice83-structure.vb` in Visual Basic mode with UTF-8, LF and tabs at width 4. The uneven Public Structure sample interleaved Subs with Public/Friend/Private and unmodified parameterless, comment-only Functions, including mixed keyword casing, a bracketed return-type name, Unicode and opaque XML/interpolation-looking comments. Explicit **Format Document With... → VB.NET Formatter** produced saved text matching an independently written exact expectation. Structure boundaries used column zero, member boundaries and Structure comments one tab, and Function comments two tabs. A second invocation left the editor clean, and saved text remained exact. VB.NET Language Support remained marked as the default in the picker; defaults and extension enablement were unchanged.

Validation: `npm run check` and `npm test` passed **952 tests**, including build. Existing Function tests now cover Structure contexts without adding test cases. The host sample is a formatting input, not a compiler-clean assertion: MCP Diagnostics returned seven VB language-service findings across the disposable sample (undefined Result and missing Function returns) and the intentionally incomplete `host-smoke.vb` fixture. No TypeScript diagnostics were returned in that snapshot.

Parent Shift+F5 closed the development host; a later window inventory contained only the parent, with no Stop debug control observed. This sample does not establish a fix for the previously reported close-first freeze.

This verifies only the sampled LF/tab configuration. CRLF/spaces host behavior for Structure Functions, activation timing, console review, unsupported-input host invocation for this slice, exact edit arrays, cancellation and packaging remain unverified. General member bodies and nesting remain incomplete; [issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7) stays open.

## Literal Return smoke on 2026-12-28

A fresh F5 Development Host formatted ignored `dist/slice84-return.vb` using explicit **Format Document With... → VB.NET Formatter**. The Visual Basic/UTF-8/CRLF sample used a per-editor Spaces: 2 setting and contained a Friend Module, comment-only Subs and Functions returning a number, an escaped-quote Unicode string, True and Nothing. Saved text matched an independently written exact expectation: member boundaries received two spaces and body comments/Returns four. Casing, inline spacing, literal contents, trailing REM comments and CRLFs remained exact. A second explicit invocation left the editor clean; saved output remained exact.

VB.NET Language Support stayed marked as the default. No formatter default or extension enablement changed. Parent Shift+F5 closed the development host; a subsequent inventory showed only the parent with no Stop debug control observed. This does not establish a fix for the earlier close-first freeze. MCP Diagnostics returned zero problems in its post-session snapshot. Activation timing and Debug Console contents were not inspected.

Validation: `npm run check` and `npm test` passed **955 tests**, including build. Three focused cases cover literal preservation, mixed-parent/body transitions and whole-document rollback for unsupported Returns/contexts. The host check covers only this Module/CRLF/two-space sample; Class/Structure Return dispatch, other literal kinds, broader host combinations, unsupported-input host invocation for this slice, exact edit arrays, cancellation and packaging remain unverified. [Issue #7](https://github.com/BasicNullification/VBNetFormatter/issues/7) remains open because general member bodies and nesting are incomplete.
