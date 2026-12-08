#!/bin/sh
# Rebuild "Stynar inside Claude" (Mascot Screencast, 1080×1350, 30 fps): sh build.sh      (SKIP_VOICE=1 keeps the voice files)
set -e
LIB=${LIB:-/Users/amit-adda/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
sh "$HERE/tools/fonts.sh"                                                     # Inter, Newsreader, JetBrains Mono (OFL)
cd "$LIB"
if [ -z "$SKIP_VOICE" ]; then
  "$PY" core/tts/tts.py "$HERE/lines.json" "$HERE/voices"                     # 1. Kokoro voice (af_heart)
  "$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices"               # 2. whisper check (+ word times the picture hangs on)
fi
node core/render/events.mjs "$HERE" --size 1080x1350                          # 3. events.json: every sound comes from the picture's times
"$PY" core/audio/sampler.py --need "$HERE/sound.py"
"$PY" "$HERE/sound.py"                                                        # 4. score (two resolutions) + foley + voice → out/mix.wav
"$PY" "$HERE/tools/cues.py" && "$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_en.srt"   # 5. captions
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1350 --out "$HERE/out/video.mp4"   # 6. frames
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/stynar-screencast.mp4" 30 0     # 7. −14 LUFS
node core/render/still.mjs "$HERE" 50.5 --size 1080x1350 --q nosubs=1 --prefix poster_ --out "$HERE/out"
cp "$HERE/out/poster_50.5.jpg" "$HERE/poster.jpg"
