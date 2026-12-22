# A second look at the app change

Read Dec 22, 1:40 PM Pacific, against `origin/main` (3,297 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** a.effect can be null for some animations (e.g. detached or effect-less ones), so a.effect.getTiming() would throw and the catch would silently abort the opening animation setup.  
  `const A=d.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===1);A.forEach(a=>a.pause());`
- **Likely wrong:** In the closing animation the middle keyframe has no translate, so the sheet's translate is interpolated oddly between dy and D, and the first keyframe's offset collides with a 0 offset when small, giving a wrong close motion.  
  `{opacity:1,offset:small?0:.7},{translate:'0 '+D+'px',opacity:0}],o);`
