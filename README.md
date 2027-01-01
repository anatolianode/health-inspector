# AnatoliaNode Health Inspector v0.1.1

Independent IceRoot community prototype: a self-contained, offline browser reader for **Heartwood Doctor plain-text reports**. It complements, rather than replaces, the official diagnostic CLI or AnatoliaNode's monitoring tools.

## Start

Open `index.html` in a regular desktop browser; no server, package installation, API key, wallet or login is needed. Choose **Try sample** for a clearly labeled synthetic report. Paste a complete, reviewed text report or select its local text file. Compare two reports from the same node, instance, profile, and scope. Use the English/Turkish switch as needed.

The official Doctor reference: https://docs.iceroot.com/validators/doctor/

The documented command for the testnet (run by the existing node Linux user, with its normal instance selection if needed) is:

```sh
heartwood doctor --network testnet --hide-identity
```

This CLI command is documented as read-only but is not needed to use the demo. Do not run as root or change firewall, peer disclosure, config, validator keys, or running services just to change the report. Review output locally; never paste a seed phrase or key. Follow official documentation to independently validate a finding.

## Scope and safeguards

- Parses documented header, individual finding lines, and the complete five-status summary; rejects invalid/truncated/mismatched reports. Hyphenated check IDs and duplicated check IDs supported.
- Highlights FAIL, WARN, UNKNOWN, PASS and SKIPPED separately. UNKNOWN is not PASS, and skipped checks do not establish health. No score or performance claim.
- Filters by status, area, or text. Shows before/after counts by check ID, not changes in evidence details. Does not infer whether a missing check is resolved.
- **Clear all** empties both report fields, search, file selection, and displayed results. It does not erase downloaded summaries, your clipboard, or browser/OS history.
- Report content remains in page memory; no browser storage, upload, telemetry, API call, external asset or automated modification. Explicit official-docs link opens that site only on user click. Your browser/OS extensions or cloud clipboard are outside the tool's control.
- Export uses recognized check IDs and status counts from a fixed allowlist; unknown IDs are counted but omitted. No findings' free text or report header is exported. Review the export before sharing, since counts/statuses can still reveal operational information.
- Local inputs are rendered as untrusted text, never executable HTML. No repair commands are automatically executed.
- JSON reports, partially copied reports, wrapped lines, automatic health checks, and live monitoring are out of scope for v0.1.1. This tool is not a security audit or a guarantee of validator health.

## Developer tests

No installation needed to use the standalone HTML. To rebuild source and run deterministic parser and simulated DOM-contract tests (Node.js 18+ and Python 3):

```sh
python3 build.py
node --test tests/*.test.js
```

**Previous v0.1.0 verification (December 30, 2026):** 41/41 deterministic tests passed (29 parser/core, 12 simulated DOM-contract/static checks), plus 12/12 real Chromium browser scenarios. The browser suite in `tests/browser_test.py` tested offline operation, filtering, language switching, untrusted input, snapshot comparison, safe export, file import, a mobile-width viewport, and no outgoing requests or page errors. A reviewed actual Doctor report was also checked locally; it is not included in this repository. No live validator was accessed, queried or modified by these tests.

[GitHub Actions test results](https://github.com/anatolianode/health-inspector/actions/runs/52832356441). To reproduce the real-browser suite, install Python Playwright and its Chromium browser, then run `python tests/browser_test.py`. Set `CHROMIUM_PATH` only if using a separately installed Chromium executable. v0.1.1 adds a regression test for clearing both reports and CI coverage for Chromium and WebKit. Run `BROWSER_ENGINE=webkit python tests/browser_test.py` after installing the Playwright WebKit browser. Chromium uses browser offline emulation. WebKit blocks all HTTP(S) requests instead, because offline emulation can interfere with WebKit's local file navigation/import; both suites assert zero outbound HTTP(S) requests. WebKit on Linux is not a test of real iPhone Safari; that device test remains pending.

**v0.1.1 verified (December 31, 2026 in Canada / January 1, 2027 UTC):** 41/41 deterministic tests and all 12 browser scenarios in each of Chromium and WebKit passed (65 distinct checks across the two suites). Both browser suites completed without outbound HTTP(S) requests, page errors, or dialogs. [CI results](https://github.com/anatolianode/health-inspector/actions/runs/53067606102). The Linux WebKit test is not real iPhone Safari verification.

## License

Licensed under the MIT License. See [LICENSE](LICENSE).
