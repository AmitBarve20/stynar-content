#!/bin/sh
# Rebuild "Stynar inside Claude" (Sketchnote, 1080×1350, 24 fps) from scratch: sh build.sh
# Only changed pictures? SKIP_AUDIO=1 sh build.sh
set -e
LIB=${LIB:-/Users/amit-adda/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
sh "$HERE/tools/fonts.sh"                                                     # Kalam Bold + Patrick Hand (OFL)
cd "$LIB"
if [ -z "$SKIP_AUDIO" ]; then
  "$PY" core/audio/sampler.py --need "$HERE/music/score.py"
  "$PY" core/tts/tts.py "$HERE/lines.json" "$HERE/voices"                     # 1. Kokoro voice (af_heart)
  "$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices"               # 2. whisper check
  "$PY" "$HERE/music/score.py"                                                # 3. marimba / pizzicato / kalimba score
fi
node core/render/events.mjs "$HERE" --size 1080x1350                          # 4. one event per stroke → events.json
"$PY" "$HERE/mix.py"                                                          # 5. voice + pen foley + score → out/mix.wav
"$PY" "$HERE/tools/cues.py" && "$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_en.srt"   # 6. captions
node core/render/readcheck.mjs "$HERE" --size 1080x1350 > "$HERE/out/readcheck.txt" || true          # 7. reading check (report)
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1350 --out "$HERE/out/video.mp4"   # 8. frames
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/stynar-claude.mp4" 24 0          # 9. −14 LUFS
node core/render/still.mjs "$HERE" 46.8 --size 1080x1350 --q nosub=1 --prefix poster_ --out "$HERE/out"
cp "$HERE/out/poster_46.8.jpg" "$HERE/poster.jpg"
