// Logs reports that the page can observe.
// csp-hash reports should never appear here: the spec says they aren't visible to ReportingObserver.
const observer = new ReportingObserver(
  (reports) => {
    const display = document.getElementById('observed');
    if (display.textContent === 'None yet') display.textContent = '';
    for (const report of reports) {
      console.log(report.type, report);
      display.append(JSON.stringify(report.toJSON(), null, 2) + '\n');
    }
  },
  { types: ['csp-hash', 'csp-violation'], buffered: true },
);
observer.observe();

// Logs securitypolicyviolation events.
// Hash reporting shouldn't fire any: the event is only fired for violations (here, the inline script).
document.addEventListener('securitypolicyviolation', (event) => {
  const display = document.getElementById('events');
  if (display.textContent === 'None yet') display.textContent = '';
  const { blockedURI, effectiveDirective, disposition } = event;
  console.log('securitypolicyviolation', event);
  display.append(JSON.stringify({ blockedURI, effectiveDirective, disposition }, null, 2) + '\n');
});

// Calculates the SHA-256 hash of a script, in the same form as the report's hash field.
async function sha256(url, init) {
  const response = await fetch(url, init);
  const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
  return 'sha256-' + btoa(String.fromCharCode(...new Uint8Array(digest)));
}

addEventListener('DOMContentLoaded', async () => {
  const expected = document.getElementById('expected');
  const lines = [
    `observer.js: ${await sha256('observer.js')}`,
    `main.js: ${await sha256('main.js')}`,
    `cross.js (cors): ${await sha256('https://localhost:9443/cross.js', { mode: 'cors' })}`,
    'cross.js (no-cors): "" (the browser can\'t read the body, so the report hash is empty)',
  ];
  expected.textContent = lines.join('\n');
});
