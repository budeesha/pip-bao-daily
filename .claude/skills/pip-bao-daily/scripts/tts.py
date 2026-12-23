"""Speak every line of episode.json with Kokoro (free, offline). Writes voice/NN.wav + voice/lens.json."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

WD = os.environ.get("WORKDIR", ".")
ASSETS = os.environ.get("ASSETS", os.path.expanduser("~/.cache/pip-bao"))
EP = json.load(open(os.path.join(WD, "episode.json")))
VOICE = {"pip": ("am_puck", 1.08), "bao": ("am_michael", 0.92)}      # Pip: bright and quick; Bao: slow and sleepy
VOICE.update({k: tuple(v) for k, v in EP.get("voices", {}).items()})

k = Kokoro(os.path.join(ASSETS, "kokoro-v1.0.int8.onnx"), os.path.join(ASSETS, "voices-v1.0.bin"))
os.makedirs(os.path.join(WD, "voice"), exist_ok=True)
lens = []
for i, L in enumerate(EP["lines"]):
    v, sp = VOICE[L["who"]]
    a, sr = k.create(L.get("say", L["text"]), voice=v, speed=sp, lang="en-us")
    nz = np.where(np.abs(a) > 0.01)[0]
    a = a[max(0, nz[0] - 200): nz[-1] + 1200]          # trim silence so the cuts stay tight
    sf.write(os.path.join(WD, "voice", f"{i:02d}.wav"), a, sr)
    lens.append(len(a)/sr)
    print(i, L["who"], round(lens[-1], 2), flush=True)
json.dump(lens, open(os.path.join(WD, "voice", "lens.json"), "w"))
print("tts ok", round(sum(lens), 1), "s of speech")
