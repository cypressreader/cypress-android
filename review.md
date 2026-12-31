# A second look at the app change

Read Dec 31, 11:50 AM Pacific, against `origin/main` (121,303 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The flat-theme rules rely on a class 'sqp' set only for themes starting with 'press', but Black & White 'eink' sets 'sq'; the 'html[data-ed].sq' rules with 'press' (sqp) variables mean --ct in the .sq block is never defined, so var(--ct) falls back to invalid for eink and the cyt color is missing.  
  `html[data-ed]:is(.sq,.sqp) body #grid#grid#grid#grid#grid#grid#grid#grid.paper .edb{background:none!important`
- **Likely wrong:** --dh, --ds and --dt are only set by dynIssue at runtime; before that runs, every hsl(var(--dh) ...) value in the Dynamic theme is invalid and the page loses its colors; also --dq uses calc on a percentage, which is fine, but --dt is never given a fallback.  
  `html[data-ed][data-theme=dynamic]{--dq:calc(var(--ds)*.45);`
- **Likely wrong:** ftAt can equal CH.length when CH is short or dr+1 exceeds the last index, so the Long Look is never pushed because i===ftAt never matches inside the loop.  
  `ftAt=dr>0&&dr<CH.length-1&&dr!==wlAt?dr+(well.length&&dr<=wlAt?1:0):well.length?(CH.length>3?3:Math.min(1,CH.length-1)):Math.min(2,CH.length-1)`
