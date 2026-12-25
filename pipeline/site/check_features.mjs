// Is everything in features.json still on the homepage?   node pipeline/site/check_features.mjs    A feature that is GONE may not be named today.
import fs from 'fs'; import { execFileSync } from 'child_process';
const F = JSON.parse(fs.readFileSync(new URL('./features.json', import.meta.url))).features, n = s => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;|&rsquo;|’/g, "'").replace(/\s+/g, ' ').toLowerCase();
const H = n(execFileSync('curl', ['-sfL', '--retry', '3', 'https://itsmynotebook.com/'], { encoding: 'utf8', maxBuffer: 1e8 })), gone = F.filter(f => f.proof && !H.includes(n(f.proof)));
console.log(gone.length ? 'GONE from the homepage, do not name: ' + gone.map(f => f.id).join(', ') : `FEATURES OK (${F.length})`); process.exit(gone.length ? 1 : 0);
