#!/bin/bash
# Re-encode big property videos (>8 MB) to 720p H.264 with fast-start so they begin playing quickly.
# Keeps the original unless the new file is at least 20% smaller.   Usage: bash scripts/compress-videos.sh
cd "$(dirname "$0")/../client/public/uploads" || exit 1
find . -iname '*.mp4' -size +8M | while read -r f; do
  tmp="${f%.mp4}.tmp.mp4"
  ffmpeg -nostdin -loglevel error -y -i "$f" -vf "scale='min(1280,iw)':-2" -c:v libx264 -crf 27 -preset veryfast -movflags +faststart -c:a aac -b:a 96k "$tmp" || { rm -f "$tmp"; continue; }
  a=$(stat -c %s "$f"); b=$(stat -c %s "$tmp")
  if [ "$b" -lt $((a*80/100)) ]; then mv "$tmp" "$f"; echo "$f: $((a/1000000))MB -> $((b/1000000))MB"; else rm -f "$tmp"; echo "$f: kept"; fi
done
