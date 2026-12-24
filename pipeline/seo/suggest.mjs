// What people type into YouTube search (free, no key): node pipeline/seo/suggest.mjs "gratitude journal" "christmas diary"   Order = YouTube's own order, not a volume number.
const seeds = process.argv.slice(2); let ok = 0;
import { execFileSync } from 'node:child_process';
for (const q of seeds) {
  try {
    const t = execFileSync('curl', ['-sf', '-m', '12', '-G', 'https://suggestqueries.google.com/complete/search', '--data-urlencode', 'client=firefox', '--data-urlencode', 'ds=yt', '--data-urlencode', 'hl=en', '--data-urlencode', 'q=' + q], { encoding: 'latin1' });
    console.log(`${q}: ${JSON.parse(t)[1].join(' | ')}`); ok++;
  } catch { console.log(`${q}: no answer, use KEYWORDS.md`); }
}
process.exit(ok ? 0 : 1);
