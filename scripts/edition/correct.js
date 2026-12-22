/* A CORRECTION IS SAID OUT LOUD (22 Dec 2026). When a summary, a credit or a quotation is fixed after the edition went out, one plain
 * line goes on the 'How this edition was picked' page: what was wrong, and what is right.
 *   node scripts/edition/correct.js "The quotation on the last page was not Lincoln's." [--edition file] --write
 * compose.js carries the line into the next edition for a day and a half. */
const fs=require('fs'),path=require('path'),ED=require('./twin');
const i=process.argv.indexOf('--edition'),FILE=i>0?process.argv[i+1]:path.resolve(__dirname,'../../docs/app/world-edition.json');
const text=String(process.argv[2]||'').replace(/\s+/g,' ').trim();
if(text.length<12||/^--/.test(text)){console.log('say what was corrected, in one plain sentence');process.exit(1)}
const f=JSON.parse(fs.readFileSync(FILE,'utf8'));
f.corrections=[...(f.corrections||[]),{at:new Date().toISOString(),text}].slice(-6);f.rev=new Date().toISOString();
if(process.argv.includes('--write')){ED.write(FILE,f);console.log('written: '+text)}else console.log('(nothing written - add --write) '+text);
