// Lists icon keys. node icons.mjs [word]  -> logos and Azure icons whose name contains the word.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AZMAP, azFiles, azName } from './lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const q = (process.argv[2] || '').toLowerCase();
const logos = fs.readdirSync(path.join(HERE, '..', 'assets', 'icons', 'logos')).map(f => f.replace(/\.svg$/, '')).filter(k => k.includes(q));
const short = Object.entries(AZMAP).filter(([k, v]) => k.includes(q) || v[1].toLowerCase().includes(q)).map(([k, v]) => `${k} (${v[1]})`);
const az = [...new Set(azFiles.map(azName))].filter(n => n.toLowerCase().includes(q)).map(n => 'az:' + n);
console.log('logos:', logos.join(', ') || '-');
console.log('azure short keys:', short.join(', ') || '-');
console.log('any azure icon:', az.slice(0, 80).join(', ') || '-', az.length > 80 ? `... ${az.length - 80} more` : '');
