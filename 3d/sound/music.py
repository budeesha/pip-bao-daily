"""Background music, composed from the episode's style settings (from the explainer-shorts skill)."""
import numpy as np, tinysoundfont, json, soundfile as sf, random, os
WD = os.environ.get('WORKDIR', '.'); ASSETS = os.environ.get('ASSETS', os.path.expanduser('~/.cache/explainer-shorts'))
STY = json.load(open(os.path.join(WD, 'content.json'))).get('style', {})
random.seed(STY.get('seed', 7)); TR = int(STY.get('music_transpose', 0))
SR = 44100
BAND, TUNE = int(STY.get('band_from_bar', 2)), int(STY.get('melody_from_bar', 4))  # when the band and the tune come in
DUR = float(json.load(open(os.path.join(WD, 'plan_total.json')))['dur'])
BPM = int(STY.get('bpm', 76)); B = 60/BPM; BAR = 4*B
syn = tinysoundfont.Synth(samplerate=SR, gain=-3)
sid = syn.sfload(os.path.join(ASSETS, 'FluidR3_GM.sf2'))
PIANO, PAD, BASS, DR, BELL = 0, 1, 2, 9, 3
# style.music_mood picks the band (General MIDI programs: lead, pad, bass, sparkle)
MOODS = {'piano': (0, 49, 32, 11),     # grand piano, slow strings, acoustic bass, vibraphone
         'lofi': (4, 89, 33, 11),      # electric piano, warm pad, finger bass, vibraphone
         'pluck': (24, 49, 32, 12),    # nylon guitar, strings, acoustic bass, marimba
         'bright': (0, 48, 33, 9),     # piano, string ensemble, finger bass, glockenspiel
         'marimba': (12, 89, 35, 13)}  # marimba, warm pad, fretless bass, xylophone
_m = MOODS.get(STY.get('music_mood', 'piano'), MOODS['piano'])
syn.program_select(PIANO, sid, 0, _m[0])
syn.program_select(PAD, sid, 0, _m[1])
syn.program_select(BASS, sid, 0, _m[2])
syn.program_select(BELL, sid, 0, _m[3])
syn.program_select(DR, sid, 128, 0, is_drums=True)
for ch, vol in ((PIANO, 100), (PAD, 62), (BASS, 88), (BELL, 52), (DR, 70)):
    syn.control_change(ch, 7, vol)

ev = []  # (time, kind, ch, key, vel)
def note(t, ch, k, v, d):
    t += random.uniform(-0.012, 0.012)
    k = k + (TR if ch != DR else 0)
    ev.append((max(0, t), 1, ch, k, max(1, min(127, v)))); ev.append((t+d, 0, ch, k, 0))

# I - V/7 - vi - IV  (Cmaj7, G/B, Am7, Fmaj7) with a Dm7-G turnaround now and then
PROGS = {
    'pop':   [dict(root=48, chord=[60, 64, 67, 71]), dict(root=47, chord=[59, 62, 67, 74]),   # Cmaj7 G/B
              dict(root=45, chord=[57, 60, 64, 67]), dict(root=41, chord=[57, 60, 64, 69])],  # Am7 Fmaj7
    'chill': [dict(root=45, chord=[57, 60, 64, 67]), dict(root=41, chord=[57, 60, 64, 69]),   # Am7 Fmaj7
              dict(root=48, chord=[60, 64, 67, 71]), dict(root=43, chord=[59, 62, 67, 74])],  # Cmaj7 G
    'jazzy': [dict(root=50, chord=[60, 62, 65, 69]), dict(root=43, chord=[59, 62, 65, 69]),   # Dm9 G9
              dict(root=48, chord=[60, 64, 67, 71]), dict(root=45, chord=[60, 64, 67, 69])],  # Cmaj7 Am7
}
PROG = PROGS.get(STY.get('progression', 'pop'), PROGS['pop'])
MEL = [  # (beat offset, key, dur beats) per bar, 4-bar phrase
    [(0, 76, 1.5), (1.5, 74, 0.5), (2, 72, 2)],
    [(0, 74, 1.5), (1.5, 71, 0.5), (2, 67, 2)],
    [(0, 72, 1), (1, 76, 1), (2, 79, 1.5), (3.5, 76, 0.5)],
    [(0, 77, 1.5), (1.5, 76, 0.5), (2, 72, 2)],
]
MEL2 = [
    [(0, 79, 1), (1, 76, 1), (2, 74, 1), (3, 72, 1)],
    [(0, 74, 2), (2, 71, 1), (3, 74, 1)],
    [(0, 76, 1.5), (1.5, 72, 0.5), (2, 69, 2)],
    [(0, 72, 1), (1, 74, 1), (2, 72, 2)],
]
nbars = int(DUR/BAR) + 1
for b in range(nbars):
    t0 = b*BAR
    if t0 > DUR - 0.5: break
    last = t0 + BAR > DUR - 2.2
    ch = PROG[b % 4]
    sec = 'intro' if b < BAND else ('outro' if last else 'main')
    # piano left hand: root + fifth
    note(t0, PIANO, ch['root'], 52, BAR*0.95); note(t0, PIANO, ch['root']+7, 44, BAR*0.95)
    # piano right hand: gentle broken chord in 8ths
    pat = [0, 1, 2, 3, 2, 1, 2, 3] if b % 2 == 0 else [0, 2, 1, 3, 2, 3, 1, 2]
    if not last:
        for k, idx in enumerate(pat):
            sw = 0.04 if k % 2 else 0
            note(t0 + k*B/2 + sw, PIANO, ch['chord'][idx], 40 + (6 if k % 4 == 0 else 0) + random.randint(-4, 4), B*0.9)
    else:
        for i, k in enumerate(ch['chord'] + [ch['chord'][0]+12]):
            note(t0 + i*0.09, PIANO, k, 50, 3.5)
    # melody (piano, upper) from bar 4
    if sec == 'main' and b >= TUNE:
        phrase = MEL if (b // 4) % 2 == 0 else MEL2
        for off, k, d in phrase[b % 4]:
            note(t0 + off*B, PIANO, k, 58 + random.randint(-4, 4), d*B*0.95)
    # vibes sparkle on first beat every other bar
    if sec == 'main' and b % 2 == 1:
        note(t0 + 3.5*B, BELL, ch['chord'][3]+12, 45, B*1.5)
    # string pad
    if b >= BAND:
        for k in ch['chord'][:3]:
            note(t0, PAD, k-12 if k > 64 else k, 46 if sec == 'main' else 38, BAR*(1.0 if not last else 1.6))
    # bass + drums
    if sec == 'main' and b >= BAND:
        note(t0, BASS, ch['root']-12, 70, B*1.4); note(t0 + 2.5*B, BASS, ch['root']-12+7, 58, B*1.0)
        note(t0 + 3.5*B, BASS, ch['root']-12, 52, B*0.45)
        for beat in range(8):
            tt = t0 + beat*B/2 + (0.05 if beat % 2 else 0)
            note(tt, DR, 42, 26 + (8 if beat % 2 == 0 else 0) + random.randint(-4, 4), 0.1)   # closed hat
        note(t0, DR, 36, 62, 0.2); note(t0 + 2.5*B, DR, 36, 50, 0.2)                       # kick
        note(t0 + B, DR, 37, 40, 0.2); note(t0 + 3*B, DR, 37, 44, 0.2)                     # side stick
        if b % 4 == 3:
            note(t0 + 3.5*B, DR, 37, 30, 0.1)

ev.sort(key=lambda e: (e[0], e[1]))
N = int(DUR*SR) + SR*2
out = np.zeros((N, 2), np.float32); pos = 0
for t, kind, ch, k, v in ev:
    j = min(N, int(t*SR))
    if j > pos:
        out[pos:j] = np.frombuffer(syn.generate(j-pos), dtype=np.float32).reshape(-1, 2); pos = j
    if kind: syn.noteon(ch, k, v)
    else: syn.noteoff(ch, k)
if pos < N: out[pos:] = np.frombuffer(syn.generate(N-pos), dtype=np.float32).reshape(-1, 2)

# soft room reverb (FFT convolution with decaying noise)
rng = np.random.default_rng(3); L = int(1.6*SR); tt = np.arange(L)/SR
for c in range(2):
    ir = rng.standard_normal(L)*np.exp(-tt*3.2); ir[:int(0.012*SR)] = 0; ir /= np.sqrt((ir**2).sum())
    n2 = 1 << int(np.ceil(np.log2(N+L)))
    wet = np.fft.irfft(np.fft.rfft(out[:, c], n2)*np.fft.rfft(ir, n2), n2)[:N]
    out[:, c] = out[:, c]*0.82 + wet*0.30
# gentle high-shelf cut for warmth (one-pole lowpass blend)
a = 0.35
for c in range(2):
    x = out[:, c]; y = np.empty_like(x); acc = 0.0
    from scipy.signal import lfilter
    y = lfilter([1-a], [1, -a], x)
    out[:, c] = 0.55*x + 0.45*y
out = out[:int(DUR*SR)]
n = len(out); tt = np.arange(n)/SR
out *= (np.minimum(1, tt/0.8)*np.minimum(1, (DUR-tt)/2.5))[:, None]
out /= np.max(np.abs(out)) + 1e-9
sf.write(os.path.join(WD, 'bgm.wav'), out*0.9, SR)
print('bgm ok', DUR, len(ev))
