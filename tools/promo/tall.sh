#!/bin/bash
# The 15-second vertical cut for Shorts, Reels and TikTok: bash tools/promo/tall.sh <the work folder make.sh used>   (about 3 minutes)
# Films sharper clips, then renders tall.html. Its script is voice.py --tall, its sound mix.py --tall.
set -e
export R=$(cd "$(dirname "$0")/../.." && pwd); T="$1/tall"; mkdir -p "$T"; cp "$R"/tools/promo/{film,f,render}.js "$R"/tools/promo/clip.html "$1/quiet.wav" "$T/"; cp -a "$1/site" "$T/"; cd "$T"
rm -f site/c-* site/still-*; cp "$R/tools/promo/tall.html" site/; cp ../still-cover.png ../still-outer.png site/
python3 -m http.server 8771 -d site >/dev/null 2>&1 & S=$!; trap "kill $S" EXIT; sleep 1
for set in story fold "book pod"; do SHARP=1.5 node film.js $set & P="$P $!"; done; wait $P; SHARP=1.5 node film.js video; P=
for c in c-*; do ln -sfn ../$c site/$c; done; export PAGE=tall.html W=1080 H=1920
for k in 0 1 2 3; do node render.js fr $((k*113)) $((k==3?450:k*113+113)) 1 1 & P="$P $!"; done; wait $P
ffmpeg -y -loglevel error -framerate 30 -i fr/%04d.jpg -c:v libx264 -crf 17 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart tall.mp4
echo "made $T/tall.mp4"
