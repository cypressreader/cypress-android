# A second look at the app change

Read Dec 25, 1:46 AM Pacific, against `origin/main` (17,472 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The dialog is given `alt:'Until I unmute it'`, and `wkk` is true only when the result is exactly `true`. If the dialog returns a string for the alt button, or a truthy non-true value for the OK button, the choice is read the wrong way round. Cancel is also now treated as falsy and aborts, so the two  
  `if(!wk)return;const wkk=wk===true;S.mute.push(w);if(wkk)S.muteT[w]=Date.now()+6048e5;else`
- **Likely wrong:** The owner shown to readers is factually wrong: Vox Media is not owned by Lupa Systems. This is wrong ownership text in the media-info list.  
  `['vox.com','Lupa Systems (James Murdoch)','Mixed','United`
- **Likely wrong:** The Verge is owned by Vox Media, not Penske Media, so the ownership text a reader sees is wrong.  
  `['theverge.com','Penske`
- **Likely wrong:** Engadget is owned by Yahoo, not Static Media, so the reader sees a wrong owner.  
  `['engadget.com','Static Media','Ads','United`
- **Likely wrong:** HuffPost is not controlled by Byron Allen; this is a wrong ownership claim shown to readers.  
  `Inc. (controlled by Byron Allen)','Ads','United`
