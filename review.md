# A second look at the app change

Read Dec 12, 2:22 PM Pacific, against `origin/main` (19,158 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The masthead label now says 'new' while the title still says 'Unread stories' and the number is the unread count, so the visible word is wrong.  
  `<small>new</small></span>'}</header>${/^\d+`
- **Likely wrong:** The focusout handler dismisses the toast and re-queues the next one while the original timer's `next()` may also run, so queued toasts can be shown twice or skipped.  
  `clearTimeout(t._h);t._h=setTimeout(()=>{t.className='';const n=toast.q&&toast.q.shift();if(n)setTimeout(()=>toast(...n),240)},2000)`
