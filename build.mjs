import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copy, profile, routes } from './src/content.mjs';

const src = fileURLToPath(new URL('./src',import.meta.url));
const dist = fileURLToPath(new URL('./dist',import.meta.url));
await rm(dist, { recursive:true, force:true });
await cp(src, dist, { recursive:true });
const html = await readFile(join(src,'index.html'),'utf8');
for (const route of routes) {
  const directory = join(dist,route.slice(1));
  await mkdir(directory, { recursive: true });
  const locale = route.split('/')[1];
  const localized = html
    .replace('lang="ru"',`lang="${locale}"`)
    .replace(/(<meta name="description" content=")[^"]*/,(_, prefix) => prefix + profile[locale].intro)
    .replace(/<title>[^<]+<\/title>/,`<title>${profile[locale].name} — ${copy[locale].subtitle}</title>`);
  await writeFile(`${directory}/index.html`, localized);
}
console.log(`Built ${routes.length} localized pages in dist/`);
