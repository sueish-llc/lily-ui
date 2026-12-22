// Runs after `changeset version`. The packages render the class names of the CSS
// released with them, so an older @lily-ui/css must not satisfy their peer range.
import { readFileSync, writeFileSync } from 'node:fs';

const manifest = (name) => new URL(`../packages/${name}/package.json`, import.meta.url);
const { version } = JSON.parse(readFileSync(manifest('css'), 'utf8'));

for (const name of ['react', 'vue', 'web-components']) {
  const before = readFileSync(manifest(name), 'utf8');
  const after = before.replace(/("@lily-ui\/css": "workspace:>=)[^ ]+/, `$1${version}`);
  if (!after.includes(`"workspace:>=${version} `)) {
    throw new Error(`packages/${name}/package.json has no peer range for @lily-ui/css`);
  }
  writeFileSync(manifest(name), after);
}
