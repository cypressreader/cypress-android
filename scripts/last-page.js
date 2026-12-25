/* Prints the last release's page (www/index.html at the highest v<number> tag). Used for the spare page in each phone build and by tests/spare.js. */
const {execFileSync}=require('child_process'),git=(...a)=>execFileSync('git',a,{cwd:__dirname+'/..',encoding:'utf8',maxBuffer:1<<27,stdio:['ignore','pipe','inherit']});
const t=git('ls-remote','--tags','origin').split('\n').map(l=>(/refs\/tags\/(v\d+)$/.exec(l)||[])[1]).filter(Boolean).sort((a,b)=>b.slice(1)-a.slice(1))[0];
if(!t){console.error('no release found');process.exit(1)}
git('fetch','-q','--depth','1','origin','refs/tags/'+t);process.stdout.write(git('show','FETCH_HEAD:www/index.html'));
