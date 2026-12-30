# AnatoliaNode Health Inspector v0.1.0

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
- Report content remains in page memory; no browser storage, upload, telemetry, API call, external asset or automated modification. Explicit official-docs link opens that site only on user click. Your browser/OS extensions or cloud clipboard are outside the tool's control.
- Export uses recognized check IDs and status counts from a fixed allowlist; unknown IDs are counted but omitted. No findings' free text or report header is exported. Review the export before sharing, since counts/statuses can still reveal operational information.
- Local inputs are rendered as untrusted text, never executable HTML. No repair commands are automatically executed.
- JSON reports, partially copied reports, wrapped lines, automatic health checks, and live monitoring are out of scope for v0.1.0. This tool is not a security audit or a guarantee of validator health.

## Developer tests

No installation needed to use the standalone HTML. To rebuild source and run deterministic parser and simulated DOM-contract tests (Node.js 18+ and Python 3):

```sh
python3 build.py
node --test tests/*.test.js
```

Results in this development workspace: **41/41 tests passed (29 parser/core, 12 simulated DOM-contract/static checks)**. These used synthetic inputs based on the documented text grammar, not actual validator output. No live validator was accessed, queried or modified.

An optional real-browser Playwright suite is provided in `tests/browser_test.py`. It requires Python Playwright and Chromium; set CHROMIUM_PATH to an installed Chromium executable if necessary. It could not run in this environment because the Chromium launcher pointed to a missing binary. Real browser rendering, offline runtime networking and mobile compatibility remain unverified pending that suite and a real reviewed sample. The DOM contract tests do not substitute for browser rendering.

Before public release: test a reviewed actual Doctor report from the installed Heartwood release and complete the real-browser suite. Confirm licensing before publishing source.
