/* node scripts/edition/paintings.js <folder>: the folder for the `paintings` branch: what the branch already holds, plus the live issue's paintings,
   minus any not in an issue for two weeks. dates.json says when each was last live. See .github/workflows/paintings.yml. */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),R=path.resolve(__dirname,'../..'),ART=R+'/docs/app/we-art',OUT=process.argv[2];
if(!OUT){console.log('which folder?');process.exit(1)}
fs.mkdirSync(OUT,{recursive:true});
if(execFileSync('git',['ls-remote','--heads','origin','paintings'],{cwd:R,encoding:'utf8'}).trim()){/* a failure here stops the run: publishing without the old ones would lose them */
 execFileSync('git',['fetch','-q','--depth','1','origin','paintings'],{cwd:R});execFileSync('sh',['-c','git archive FETCH_HEAD | tar x -C "$1"','sh',path.resolve(OUT)],{cwd:R})}
const D=OUT+'/dates.json',when=fs.existsSync(D)?JSON.parse(fs.readFileSync(D,'utf8')):{},now=Date.now();
for(const f of fs.readdirSync(ART)){fs.copyFileSync(ART+'/'+f,OUT+'/'+f);when[f]=now}
let gone=0;for(const f of fs.readdirSync(OUT)){if(f==='dates.json'||f==='.git')continue;if(!when[f])when[f]=now;if(now-when[f]>14*864e5){fs.unlinkSync(OUT+'/'+f);gone++}}
for(const f in when)if(!fs.existsSync(OUT+'/'+f))delete when[f];
fs.writeFileSync(D,JSON.stringify(when));console.log(Object.keys(when).length+' paintings kept, '+gone+' let go');
