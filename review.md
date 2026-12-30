# A second look at the app change

Read Dec 30, 3:32 PM Pacific, against `origin/main` (183,644 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The selector `#grid#grid .srsi .nhs .go` is not a mistake in itself, but `.nhs` in the first rule is mis-scoped: `:is(.go,.tx2):where(.go)` has no `.nhs` prefix in the first alternative, so it applies `flex:none;min-height:44px` to every `.go` button app-wide.  
  `#grid#grid .srsi .nhs .go{background:none!important`
- **Likely wrong:** This note is hidden and nothing in the shown change unhides it when translation is available, so readers may never see the machine-translation disclaimer that was previously always visible.  
  `<p class="sft" id="fstrn" hidden>Headlines and stories are translated on your phone.`
