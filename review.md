# A second look at the app change

Read Dec 8, 2:10 PM Pacific, against `origin/main` (6,297 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The Mastodon pattern matches any site with an /@name/123456 URL, so ordinary articles on other sites (for example Medium) would be treated as social posts and never fetched.  
  `/^https?:\/\/[^/?#]+\/@[\w.]+(@[\w.-]+)?\/\d{6,}\/?$/i.test(u||'')`
- **Likely wrong:** The early return has no value here, while the surrounding code returns 'ok' on the next line; the social-feed case now returns undefined instead of a status, so callers may mishandle it.  
  `if(list.length<3||list.every(a=>socPost(a.link)))return`
