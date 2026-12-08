#!/usr/bin/env bash
# 下载 faster-whisper-small（CTranslate2）到 asr-models/faster-whisper-small。
# 国内服务器访问 huggingface.co 不稳定时，使用 hf-mirror.com。
set -euo pipefail

DIR="${1:-asr-models/faster-whisper-small}"
BASE="${HF_ENDPOINT:-https://hf-mirror.com}/Systran/faster-whisper-small/resolve/main"
FILES=(config.json tokenizer.json vocabulary.txt model.bin)

mkdir -p "$DIR"
for f in "${FILES[@]}"; do
  if [ -f "$DIR/$f" ]; then
    echo "skip $f (exists)"
    continue
  fi
  echo "download $f"
  curl -fL --retry 3 --retry-delay 2 -o "$DIR/$f" "$BASE/$f"
done

ls -lh "$DIR"
echo "OK: mount $DIR to /models in docker compose"
