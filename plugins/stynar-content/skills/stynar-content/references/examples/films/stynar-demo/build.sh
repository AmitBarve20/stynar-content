#!/bin/sh
# Rebuild "Without a Dashboard" (Stynar, 1080×1350, 24 fps) from scratch: sh build.sh
# Skip the voice and score steps if you only changed pictures: SKIP_AUDIO=1 sh build.sh
set -e
LIB=${LIB:-/Users/amit-adda/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
sh "$HERE/tools/fonts.sh"                                                     # OFL fonts → fonts/
cd "$LIB"
if [ -z "$SKIP_AUDIO" ]; then
  "$PY" core/audio/sampler.py --need "$HERE/music/score.py"                   # sample libraries the score needs
  "$PY" core/tts/tts.py "$HERE/lines.json" "$HERE/voices"                     # 1. Kokoro voice (af_heart)
  "$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices"               # 2. whisper check: every line OK
  "$PY" "$HERE/music/score.py"                                                # 3. original cool-jazz score
fi
node core/render/events.mjs "$HERE" --size 1080x1350                          # 4. picture events → events.json
"$PY" "$HERE/mix.py"                                                          # 5. foley + voice + ducking + silence → out/mix.wav
node "$HERE/tools/cues.mjs" > "$HERE/out/cues.json"                           # 6. captions (burned in; .srt alongside)
"$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_en.srt"
node core/render/readcheck.mjs "$HERE" --size 1080x1350                       # 7. every on-screen text readable
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1350 --out "$HERE/out/video.mp4"   # 8. frames
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/stynar-demo.mp4" 24 3           # 9. −14 LUFS, light grain
node core/render/still.mjs "$HERE" 50 --size 1080x1350 --q nosubs=1 --prefix poster_ --out "$HERE/out"
cp "$HERE/out/poster_50.jpg" "$HERE/poster.jpg"
