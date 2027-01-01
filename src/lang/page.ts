/** The page of the student, with a script at the end that checks it and reports to this window. */
export const sealed = (page: string, checks: string[], key: string) => `${page}
<script>
window.addEventListener('load', async () => {
  const results = [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 20 && !innerWidth; i++) await wait(25); // the frame may still have no size
  await wait(50);
  ${checks.map((c) => `try { results.push(Boolean(await (async () => (${c}))())); } catch { results.push(false); }`).join('\n  ')}
  parent.postMessage({ key: ${JSON.stringify(key)}, results }, '*');
});
<\/script>`
