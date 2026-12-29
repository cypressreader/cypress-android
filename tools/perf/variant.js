/* node tools/perf/variant.js file name[+name] : the page with one piece switched off, to time what it costs (Speed check rows such as HEAD:nosweep). Prints the page. */
const fs=require('fs'),[,,f,n]=process.argv;let s=fs.readFileSync(f,'utf8');
const V={same:[],
 nosweep:[['&&!curA.audio)lastSweep(b);','&&!curA.audio);']],
 nospk:[["||n.parentElement.closest('.spk')",'']],
 nofallback:[["if(curA&&curA.img&&imgKey(im.getAttribute('src'))===imgKey(curA.img)&&$('#rd .cols .hero')||","if(0&&"]],
 nowordfit:[["function wordFit(L){","function wordFit(L){return;"]],
 nodrop:[["try{const d=c.querySelector('.body p.dropcap .dcap'),t=","try{const d=null,t="]],
 noparse:[["function extract(html,base){html=picBlank(html);","function extract(html,base){"],["function fromHTML(html,base){html=picBlank(html);","function fromHTML(html,base){"],["if(d&&d.querySelectorAll)leadIn(d);",""],["cutAppeal(f);lastSweep(f)}","cutAppeal(f)}"]]};
for(const k of n.split('+')){if(!V[k])throw Error('no variant '+k);for(const [a,b] of V[k]){if(s.split(a).length!==2)throw Error(k+' found '+(s.split(a).length-1)+' times');s=s.replace(a,()=>b)}}
process.stdout.write(s);
