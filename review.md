# A second look at the app change

Read Dec 6, 8:16 PM Pacific, against `origin/main` (22,494 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The condition is inverted: it postpones the save when the user is at rest and writes it while scrolling, the opposite of the intended behavior, unless userRest means 'is scrolling'.  
  `saveAt(ms){clearTimeout(HST);HST=setTimeout(function f(){if(userRest()&&!document.hidden){HST=setTimeout(f,1000);return}HST=0;SAVE0()},ms)}`
- **Likely wrong:** 'Webcomic Name' is an obvious placeholder, not a real site, in a list readers see.  
  `'The Oatmeal','Saturday Morning Breakfast Cereal','Cyanide & Happiness','PBF Comics','Webcomic Name']}`
- **Likely wrong:** The loop breaks on the first card below the viewport, but cards in a multi-column or reordered grid are not sorted by top, so later visible cards are skipped.  
  `if(r.top>vh)break;`
