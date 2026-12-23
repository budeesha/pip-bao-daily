#!/usr/bin/env bash
# One-time setup per fresh workspace: Python packages + the free Kokoro voice model.
set -e
ASSETS="${ASSETS:-$HOME/.cache/pip-bao}"
mkdir -p "$ASSETS"
pip install -q --break-system-packages kokoro-onnx soundfile cairocffi opencv-python-headless numpy 2>&1 | grep -v -i warn || true
cd "$ASSETS"
[ -s kokoro-v1.0.int8.onnx ] || curl -sSL -o kokoro-v1.0.int8.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx
[ -s voices-v1.0.bin ]       || curl -sSL -o voices-v1.0.bin       https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
which ffmpeg >/dev/null
fc-list | grep -q "DejaVu Sans" || echo "WARNING: DejaVu Sans font missing (captions will use a fallback)"
python3 -c "import kokoro_onnx, cairocffi, cv2, soundfile; print('setup ok')"
