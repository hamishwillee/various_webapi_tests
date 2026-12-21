# This tests CSP hash reporting

Tests the CSP `'report-sha256'` keyword, which asks the browser to send a `csp-hash` report for each script the document loads.

Run from the `ReportingAPI/` folder:

```sh
npm run start:csp-hash
```

Open: https://localhost:8443

The page is served with this policy:

```http
Reporting-Endpoints: csp-endpoint="/report-handler"
Content-Security-Policy: script-src 'self' https://localhost:9443 'report-sha256'; report-to csp-endpoint
```

It loads:

- `observer.js` and `main.js` (same-origin): reports with a hash.
- `https://localhost:9443/cross.js?mode=no-cors` (cross-origin, no CORS): a report with an empty hash.
- `https://localhost:9443/cross.js?mode=cors` with `crossorigin="anonymous"` (cross-origin, CORS): a report with a hash.
- An inline script, which the policy blocks: a `csp-violation` report, sent to the same endpoint.

The page shows the hashes it expects (calculated with `crypto.subtle`), and the reports a `ReportingObserver` sees.
`csp-hash` reports are not visible to `ReportingObserver`, so only the `csp-violation` should appear there.

The hash reports arrive at the report server, which may take a while, or need the tab to be closed.
You can also calculate a hash yourself:

```sh
openssl dgst -sha256 -binary origin8443/main.js | base64
```

## What to check

- `body.documentURL` is present
- Body keys are camelCase (`subresourceURL`, not `subresource_url`)
- The payload is a JSON array
- `hash` is `sha256-` followed by Base64, and matches the expected hash
- The no-CORS cross-origin script has `hash: ""`
- The `csp-violation` report goes to the same endpoint
