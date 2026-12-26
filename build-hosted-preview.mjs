import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises';

// Public, static-only version. Never read .env, private notes, or API credentials.
const root = new URL('./', import.meta.url);
const read = (name) => readFile(new URL(name, root), 'utf8');
const dir = new URL('docs/', root);
await mkdir(dir, { recursive: true });
let html = await read('HabitForge.html');
function replace(before, after) {
  if (!html.includes(before)) throw new Error('Preview source changed: ' + before);
  html = html.replace(before, after);
}
replace('Find out what to revisit with a 90-second voice check.', 'Watch a real, recorded Sarvam Prism memory scan. Live AI calls are disabled in this public preview.');
replace('Start memory scan</button>', 'Watch Prism demo</button>');
replace('<div class="scanGrid">', `<section class="panel" style="padding:clamp(16px,3vw,28px);margin:0 0 24px"><h2>15-second Sarvam Prism demo</h2><p class="description" style="margin:10px 0 16px">Recorded with sample answers sent to the live Prism API. This is evidence of the live integration, not a live scan of your own answers. The quests, XP and progress work locally.</p><video controls playsinline preload="metadata" aria-label="Recorded live Sarvam Prism scan" src="./HabitForge-Prism-15s.mp4" style="display:block;width:100%;max-height:70vh;background:#0b0c19;border-radius:12px"></video><p style="margin:12px 0 0"><a class="subtle" href="./HabitForge-Prism-15s.mp4">Open recording directly</a> · <a class="subtle" href="https://github.com/Harishgg7/HabitForge">Source repository</a></p></section><div class="scanGrid">`);
replace("$('demoTools').replaceChildren(el('span','','Start-HabitForge.cmd enables live AI'));", "$('demoTools').replaceChildren(el('span','','Recorded AI demo · No live API calls')); ");
replace('Open Start-HabitForge.cmd to enable Sarvam voice and recall scoring. The skill trail is playable offline.', 'Personal AI scoring is disabled in this preview. Watch the recorded scan above to see the live integration.');
replace('Open Start-HabitForge.cmd to turn a spoken goal into five practice sessions.', 'Voice planning requires the locally configured Sarvam backend. This hosted preview does not send voice or answers to an API.');
await writeFile(new URL('index.html', dir), html);
await copyFile(new URL('HabitForge-Prism-15s.mp4', root), new URL('HabitForge-Prism-15s.mp4', dir));
await writeFile(new URL('.nojekyll', dir), '');
