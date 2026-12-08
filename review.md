# A second look at the app change

Read Dec 8, 2:09 PM Pacific, against `origin/main` (6,297 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The Mastodon pattern accepts any host with an /@user/digits path, so ordinary news URLs of that shape are treated as social posts and are never fetched.  
  `/^https?:\/\/[^/?#]+\/@[\w.]+(@[\w.-]+)?\/\d{6,}\/?$/i.test(u||'')`
