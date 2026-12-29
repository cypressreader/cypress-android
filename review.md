# A second look at the app change

Read Dec 29, 3:25 PM Pacific, against `origin/main` (2,640 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Each cache hit schedules another timer that runs group(list) again. If group() returns the cached value on this path, the timer does nothing. If it recomputes, it does heavy work after every call.  
  `setTimeout(()=>(window.requestIdleCallback||(f=>f()))(()=>{try{if(!group.k)group(list)}catch(e){}},{timeout:3000}),1200);return o}}`
