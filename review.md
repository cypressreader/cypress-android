# A second look at the app change

Read Dec 12, 2:27 PM Pacific, against `origin/main` (20,689 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When a split key is not loaded (e.g. the stored value is corrupt or the new-format key is missing), libText later writes the empty default (null) over the real data, risking loss of saved stories.  
  `if(v===null||!(sp||S[k]===undefined))continue;try{const x=JSON.parse(v);if(x!==null){S[k]=x;LIBJ[k]=v}}catch(e){}}}`
