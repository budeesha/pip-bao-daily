"""Soundtrack and timing for one episode.
python3 3d/sound/make_sound.py   (WORKDIR has episode.json and voice/ from tts.py; ASSETS has FluidR3_GM.sf2)
Writes WORKDIR/mix.wav and 3d/public/pip/timing.js. The 3D scene follows the times in timing.js.
--draft LENS.json : only the timing, with made-up mouth shapes, to look at pictures without the voices."""
import datetime, json, math, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); WD = os.environ.get('WORKDIR', '.'); ASSETS = os.environ.get('ASSETS', os.path.expanduser('~/.cache/pip-bao'))
EP = json.load(open(os.path.join(WD, 'episode.json'), encoding='utf8')); SR, FPS = 44100, 30
DRAFT = json.load(open(sys.argv[2])) if len(sys.argv) > 2 and sys.argv[1] == '--draft' else None
day = datetime.date.fromisoformat(EP['date'])

def load(i):
    if DRAFT: return np.zeros(int(DRAFT[i] * SR))
    import soundfile as sf
    from scipy.signal import resample_poly
    a, sr = sf.read(os.path.join(WD, 'voice', f'{i:02d}.wav')); a = a.mean(1) if a.ndim > 1 else a
    a = resample_poly(a, SR // 100, sr // 100); return a / np.sqrt(np.mean(a[np.abs(a) > 0.05 * np.abs(a).max()] ** 2)) * 0.16
def mouth(a, i):
    n = math.ceil(len(a) / SR * FPS)
    if DRAFT: return [round(max(0.0, 0.5 + 0.5 * math.sin(k * 1.1 + i) * math.cos(k * 0.37)), 2) for k in range(n)]
    r = np.array([np.sqrt(np.mean(a[int(k * SR / FPS): int((k + 1) * SR / FPS) + 1] ** 2)) for k in range(n)])
    r = np.clip(r / (np.percentile(r[r > 0.01], 85) + 1e-9), 0, 1) ** 0.8; out, y = [], 0.0
    for x in r: y = x if x > y else max(x, y * 0.55); out.append(round(float(y), 2))
    return out
def chunks(text, at, end):
    parts, cur = [], []
    for w in text.split():
        cur.append(w)
        if len(cur) >= 4 or w[-1] in '.!?,': parts.append(' '.join(cur)); cur = []
    if cur: parts.append(' '.join(cur))
    total, done, out = sum(len(p) + 3 for p in parts), 0, []
    for p in parts: out.append([round(at + (end - at) * done / total, 3), p]); done += len(p) + 3
    return out

t, lines, clips = 0.5, [], []
for i, l in enumerate(EP['lines']):
    if i: t += 0.6 if l.get('card', 0) != EP['lines'][i - 1].get('card', 0) else 0.0
    a = load(i); end = t + len(a) / SR; clips.append((t, a))
    lines.append({'who': l['who'], 'card': l.get('card', 0), 'clip': l.get('clip'), 'at': round(t, 3), 'end': round(end, 3), 'chunks': chunks(l['text'], t, end), 'mouth': mouth(a, i)}); t = end + 0.22
DUR = math.ceil((t + 1.5) * FPS) / FPS
month = day.strftime('%B').upper()
show = {'dur': DUR, 'date': EP['date'], 'month': month[:3], 'day': str(day.day), 'show': EP.get('show_name', 'PIP & BAO LIVE'), 'title': EP.get('hook') or ['5 THINGS ABOUT', f'{month} {day.day}'], 'hook': bool(EP.get('hook')), 'lines': lines, 'cards': EP['cards']}
open(os.path.join(HERE, '..', 'public', 'pip', 'timing.js'), 'w', encoding='utf8').write('// Made by sound/make_sound.py. Do not edit.\nwindow.PIP_SHOW = ' + json.dumps(show) + ';\n')
print('LENGTH', round(DUR, 2), 's')
if DRAFT: sys.exit()

import soundfile as sf
from scipy.signal import butter, sosfilt
N = round(DUR * SR); voice, fx, rng = np.zeros(N), np.zeros(N), np.random.default_rng(5)
for at, a in clips: j = round(at * SR); voice[j:j + len(a)] += a
def add(at, a, vol):
    j = round(at * SR)
    if 0 <= j < N: a = a[:N - j]; fx[j:j + len(a)] += vol * a
def secs(d): return np.arange(int(d * SR)) / SR
def tone(f, d, decay, parts): u = secs(d); return sum(v * np.sin(2 * np.pi * f * m * u) * np.exp(-u * decay * (0.6 + 0.4 * m)) for m, v in parts) * np.minimum(1, u / 0.003)
def plop(f): u = secs(0.16); return np.sin(2 * np.pi * np.cumsum(f * (0.7 + 0.9 * u / 0.16)) / SR) * np.exp(-u * 26) * np.minimum(1, u / 0.002)
def bell(f): return tone(f, 1.6, 3.2, ((1, 1), (2.76, 0.35), (5.4, 0.12)))
def note(m, d=0.6): return tone(440 * 2 ** ((m - 69) / 12), d, 9, ((1, 1), (4, 0.25)))
def hiss(d, lo, hi): u = secs(d); return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), rng.standard_normal(len(u))) * np.sin(np.pi * u / d)
add(0.28, plop(420), 0.3)                                             # Pip jumps up
for k, m in enumerate((72, 76, 79, 84)): add(0.34 + k * 0.07, note(m), 0.08)
for i, l in enumerate(lines):
    if i and l['card'] != lines[i - 1]['card']:                       # a new fact: whoosh, then its thing pops onto the desk
        add(l['at'] - 0.78, hiss(0.8, 400, 3000), 0.15); add(l['at'] + 0.27, plop(620 + 40 * l['card']), 0.22)
    if l['clip'] == 'surprised': add(l['at'] - 0.02, bell(1318.5), 0.05)
for k, m in enumerate((72, 76, 79, 84)): add(lines[-1]['end'] + 0.3 + k * 0.09, note(m, 0.9), 0.09)

seed = day.toordinal()
json.dump({'dur': DUR}, open(os.path.join(WD, 'plan_total.json'), 'w'))
json.dump({'style': {'seed': seed % 1000, 'music_mood': ['bright', 'pluck', 'marimba', 'bright'][seed % 4], 'progression': ['pop', 'jazzy'][seed % 2], 'music_transpose': seed % 5 - 2, 'bpm': 92 + seed % 12, 'band_from_bar': 1, 'melody_from_bar': 3}}, open(os.path.join(WD, 'content.json'), 'w'))
subprocess.run([sys.executable, os.path.join(HERE, 'music.py')], check=True, env={**os.environ, 'WORKDIR': WD, 'ASSETS': ASSETS})
music = sf.read(os.path.join(WD, 'bgm.wav'))[0][:N]; music = np.pad(music, ((0, N - len(music)), (0, 0))); music *= 0.16 / np.sqrt(np.mean(music ** 2))
talking = np.clip(np.convolve((np.abs(voice) > 0.015).astype(float), np.ones(SR // 5) / (SR // 5), 'same') * 2.5, 0, 1)
mix = voice[:, None] + fx[:, None] * (1 - 0.25 * talking)[:, None] + music * 0.36 * (1 - 0.55 * talking)[:, None]
mix *= np.minimum(1, (DUR - np.arange(N) / SR) / 0.35)[:, None]
sf.write(os.path.join(WD, 'raw.wav'), mix / max(1, np.abs(mix).max() * 1.02), SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(WD, 'raw.wav'), '-af', f'loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:{DUR}', '-ar', '48000', os.path.join(WD, 'mix.wav')], check=True)
print('sound ok')
