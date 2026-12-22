# A second look at the app change

Read Dec 22, 12:09 AM Pacific, against `origin/main` (17,589 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When both fr and up are null the function returns null, and when fr is null the unchecked 'up' copy is returned without any contOf continuation check, so a wrong page can replace the story.  
  `if(!fr)return up;const more=up&&contOf(up,fr);if(more&&w(more)>w(fr)*1.2)return more;`
