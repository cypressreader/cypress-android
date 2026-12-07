# A second look at the app change

Read Dec 6, 5:23 PM Pacific, against `origin/main` (8,718 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** A time that is not in rising order makes the function return undefined, discarding every chapter found so far instead of skipping the line, so notes with any stray timestamp lose all chapters.  
  `const t=(+m[1]||0)*3600+ +m[2]*60+ +m[3];if(out.length&&t<=out[out.length-1][0])return;`
- **Likely wrong:** If the story was merged into an existing group (best>=0 from another source) or no new entry was pushed, out.length-1 can point at the wrong group, and the grouping index can map to an unrelated story.  
  `if(dg&&!dgi.has(dg))dgi.set(dg,best>=0?best:out.length-1);`
