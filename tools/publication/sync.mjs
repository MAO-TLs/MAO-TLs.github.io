// Run with explicit checkout paths. Never fetch, commit, publish or change the game data.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {join} from 'node:path';
const files = process.argv.slice(2).filter(s=>s!=='--write');
if (!files.length) throw Error('Pass the root of each game checkout to check (optionally --write).');
const style = Buffer.concat([
  readFileSync(new URL('publication-v2.css', import.meta.url)),
  readFileSync(new URL('../../public/compact-nav.css', import.meta.url)),
]);
for (const root of files) {
  const paths = existsSync(join(root, 'public/mumbaimasa/index.html'))
    ? ['public/black-sheep-town', 'public/mumbaimasa']
    : [existsSync(join(root, 'app/layout.tsx')) ? 'app'
      : existsSync(join(root, 'src/features/mao-site/MaoSiteNav.tsx')) ? 'src/features/mao-site'
      : existsSync(join(root, 'public/index.html')) ? 'public' : '.'];
  for (const dir of paths) {
    const dest = join(root,dir,'publication-v2.css');
    if (!existsSync(dest)) throw Error('Not an enrolled publication: '+dest);
    if (readFileSync(dest).equals(style)) continue;
    if(process.argv.includes('--write')) writeFileSync(dest,style);
    else { console.error('Layout drift: '+dest); process.exitCode=1; }
  }
}
