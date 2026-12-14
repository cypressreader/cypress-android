# A second look at the app change

Read Dec 13, 5:47 PM Pacific, against `origin/main` (50,475 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** A piece cancelled deliberately (ok not 1, never started, e.g. user skip or rate change) counts as an engine failure and can stop reading with an error message.  
  `if(ok!==1&&!t0){TTS.bad=(TTS.bad||0)+1;if(TTS.bad>=2||last){try{ttsStop()}catch(e){}`
