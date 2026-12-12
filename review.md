# A second look at the app change

Read Dec 11, 4:33 PM Pacific, against `origin/main` (5,070 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The fourth argument used to be the boolean !!bt, and now it is an object or 0. Code that still reads it as a boolean sees the edition flag as truthy for every edition object, but when bt is set and no cover image is found the value is null, which makes the edition flag falsy and drops edition behavi  
  `epubMake(stories,mode,title,bt?{cv:(()=>{`
- **Likely wrong:** Stories are matched on s.l, but elsewhere stories are identified by a different property (url/link); if s.l is undefined the cover story is silently wrong. Also stories[0] can be undefined for an empty list, so cs.title later throws.  
  `cs=(cv&&cv.l&&stories.find(s=>s.l===cv.l))||(cv&&cv.u?stories[0]:stories.find(s=>s.imgUrl))||stories[0];`
- **Likely wrong:** If wrap returns an empty array (empty title), ls[ls.length-1] is undefined and the regex test and later ls.length-based layout misbehave.  
  `ls=wrap(cs.title,'400 ${fs}px ${DF}',W-160,2);if(!/…$/.test(ls[ls.length-1]))break}`
- **Likely wrong:** The section navPoint takes playOrder from po++ before its children's pt(c) calls run, so the children get later numbers but the parent contains them; also po may not be in scope or initialized in this branch, producing wrong or NaN playOrder.  
  `ncxPts+='<navPoint id="g${gid}" playOrder="${gid}">`
