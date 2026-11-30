// First publish: creates the public GitHub repository Mice2600/aivis, pushes the code, puts the site on the
// gh-pages branch, turns on GitHub Pages and waits until https://mice2600.github.io/aivis/ answers.
// Needs a signed-in GitHub CLI first:  gh auth login
// Usage: node tools/publish.mjs
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { site } from '../src/site.mjs';

const root = path.resolve(import.meta.dirname, '..');
const repo = 'Mice2600/aivis';
const sh = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }).trim();
const tryRun = (cmd, args) => { try { return sh(cmd, args); } catch { return null; } };

if (tryRun('gh', ['auth', 'status']) === null) { console.error('Not signed in to GitHub. Run:  gh auth login   then run this again.'); process.exit(1); }
execFileSync('gh', ['auth', 'setup-git'], { cwd: root, stdio: 'inherit' });

if (tryRun('gh', ['repo', 'view', repo, '--json', 'name']) === null) {
  console.log('creating public repository', repo);
  sh('gh', ['repo', 'create', repo, '--public', '--description', 'AIVIS: advertising site and presentation']);
}
const url = `https://github.com/${repo}.git`;
if (tryRun('git', ['remote', 'get-url', 'origin']) === null) sh('git', ['remote', 'add', 'origin', url]);
execFileSync('git', ['push', '-u', 'origin', 'main'], { cwd: root, stdio: 'inherit' });
execFileSync('node', ['tools/deploy.mjs'], { cwd: root, stdio: 'inherit' });

// GitHub Pages from the gh-pages branch
if (tryRun('gh', ['api', `repos/${repo}/pages`]) === null) {
  sh('gh', ['api', '-X', 'POST', `repos/${repo}/pages`, '-f', 'source[branch]=gh-pages', '-f', 'source[path]=/']);
  console.log('GitHub Pages turned on');
}

// wait until the live site answers (the first build takes a minute or two)
for (let i = 0; i < 40; i++) {
  const r = await fetch(site.url, { cache: 'no-store' }).catch(() => null);
  if (r && r.ok && (await r.text()).includes('AIVIS')) { console.log('LIVE:', site.url); process.exit(0); }
  await new Promise((ok) => setTimeout(ok, 15000));
}
console.log('Pushed, but the site does not answer yet. Check again in a few minutes:', site.url);
