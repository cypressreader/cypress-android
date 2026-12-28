#!/bin/bash
# The 49-second store video, made from the real app running on the invented demo stories.
# bash tools/promo/make.sh <empty work folder outside the repo>   (about 5 minutes; needs ffmpeg and Playwright; port 8771 free)
# build.py = a clean copy of docs/demo.html with a clock that can run slow, plus an invented podcast and video channel;
# film.js = the clips (one name each); stage.html = the words, phones, order (ORD) and timing; render.js = its frames;
# clip.html = the "video" in the video scene. The book is tests/fixtures (public domain). The video itself is never committed.
set -e
export R=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p "$1/site/fonts"; cp "$R"/tools/promo/* "$1/"; cd "$1"
for d in demo fonts.css logo-tree.png logo.png; do ln -sfn "$R/docs/$d" site/$d; done
ln -sf "$R"/docs/fonts/* "$R"/www/fonts/* site/fonts/; ln -sfn . site/app; cp stage.html site/
python3 build.py "$R" >/dev/null; grep "^@font-face{font-family:'CyPress Display'" site/film.html > site/stage.css
ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=8000:cl=mono -t 2300 -c:a pcm_u8 quiet.wav
python3 -m http.server 8771 -d site >/dev/null 2>&1 & S=$!; trap "kill $S" EXIT; sleep 1
for set in "story mag stills" "fold play video" "pod book v0" "v1 v2 vstory"; do node film.js $set & P="$P $!"; done; wait $P; P=
for c in c-*; do ln -sfn ../$c site/$c; done; for f in still-*.png; do ln -sf ../$f site/$f; done
for k in 0 1 2 3; do node render.js fr $((k*365)) $((k==3?1458:k*365+365)) 1 1 & P="$P $!"; done; wait $P
ffmpeg -y -loglevel error -framerate 30 -i fr/%04d.jpg -c:v libx264 -crf 17 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart promo.mp4
echo "made $1/promo.mp4 from $(ls fr | wc -l) frames"
