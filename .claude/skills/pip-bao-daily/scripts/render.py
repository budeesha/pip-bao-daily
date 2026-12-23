"""Render the Pip & Bao podcast Short from WORKDIR/episode.json + WORKDIR/voice/*.wav.

Writes WORKDIR/final.mp4 (1080x1920, 30 fps, AAC) and WORKDIR/sheet.jpg (a frame every 2 s, for checking).
Shots: the speaker, drawn in code by characters.py with a voice-synced mouth; long fact lines cut to an animated
B-roll scene while the voice continues, with a listener reaction shot near the end; captions + fact card on top.
"""
import json, math, os, subprocess, sys
from multiprocessing import Pool
import numpy as np, cv2, soundfile as sf, cairocffi as cairo

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import broll

WD = os.environ.get("WORKDIR", ".")
EP = json.load(open(os.path.join(WD, "episode.json")))
LENS = json.load(open(os.path.join(WD, "voice", "lens.json")))
OW, OH, FPS, SR = 1080, 1920, 30, 24000
FONT = "DejaVu Sans"
SEED = sum(ord(ch) for ch in EP.get("date", "x"))
try:   # calendar icons and scenes default to the episode's own date
    import datetime as _dt
    _d = _dt.date.fromisoformat(EP["date"]); MON, DAY = _d.strftime("%b").upper(), str(_d.day)
except Exception:
    MON, DAY = "DEC", "1"
for _c in EP["cards"]:
    if (_c.get("scene") or {}).get("template") == "calendar":
        _c["scene"].setdefault("month", MON); _c["scene"].setdefault("day", DAY)

# ---------------- timeline ----------------
TL = []; t = 0.5; VOICES = []
for i, L in enumerate(EP["lines"]):
    if i and L.get("card", 0) != EP["lines"][i-1].get("card", 0): t += 0.35
    a, sr = sf.read(os.path.join(WD, "voice", f"{i:02d}.wav"))
    if a.ndim > 1: a = a.mean(1)
    hop = sr // FPS; n = int(math.ceil(len(a)/hop))
    env = np.array([np.sqrt(np.mean(a[k*hop:(k+1)*hop]**2) + 1e-9) for k in range(n)])
    env = np.clip(env/(np.percentile(env, 90) + 1e-6), 0, 1.2)
    m = np.zeros_like(env)
    for k in range(1, len(env)):
        tg = env[k] if env[k] > 0.12 else 0.0; m[k] = m[k-1] + (tg - m[k-1])*(0.65 if tg > m[k-1] else 0.35)
    TL.append(dict(i=i, st=t, en=t + len(a)/sr, who=L["who"], text=L["text"], card=L.get("card", 0), clip=L.get("clip"), mouth=m))
    VOICES.append((t, a)); t += len(a)/sr + 0.22
TOTAL = t + 1.0
NF = int(TOTAL*FPS)

def chunks(text):
    out, cur = [], []
    for w in text.split():
        cur.append(w)
        if len(cur) >= 4 or w[-1] in ".!?,": out.append(" ".join(cur)); cur = []
    if cur: out.append(" ".join(cur))
    return out
for L in TL:
    ch = chunks(L["text"]); tot = sum(len(x) + 3 for x in ch); acc = 0; L["chunks"] = []
    for x in ch: L["chunks"].append((L["st"] + (L["en"] - L["st"])*acc/tot, x)); acc += len(x) + 3

# ---------------- audio: voices + light music bed (key/tempo vary by date) ----------------
def build_audio():
    vo = np.zeros(int(TOTAL*SR) + SR)
    for st, a in VOICES:
        s = int(st*SR); vo[s:s+len(a)] += a
    rng = np.random.default_rng(SEED)
    semis = int(rng.integers(-3, 3)); bpm = float(rng.uniform(88, 104)); f = 2**(semis/12)
    def note(fr, dur, vol):
        n = int(dur*SR); tt = np.arange(n)/SR
        return (np.sin(2*np.pi*fr*tt) + 0.4*np.sin(4*np.pi*fr*tt) + 0.15*np.sin(6*np.pi*fr*tt))*np.exp(-tt*5)*vol*np.minimum(1, tt*400)
    progs = [[[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]],
             [[261.6, 329.6, 392.0], [196.0, 246.9, 293.7], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6]]]
    ch = progs[SEED % 2]; bass = [c[0]/2 for c in ch]
    mus = np.zeros_like(vo); pat = [0, 2, 1, 2, 0, 2, 1, 2]; b = 0; t0 = 0.0
    while t0 < TOTAL + 1:
        bar = (b // 8) % 4; s = int(t0*SR)
        seg = note(ch[bar][pat[b % 8]]*2*f, 0.9, 0.07)
        if b % 8 in (0, 4): seg = seg + note(bass[bar]*f, 0.9, 0.11)[:len(seg)]
        if b % 2: nn = int(0.05*SR); seg[:nn] += rng.standard_normal(nn)*0.01*np.exp(-np.arange(nn)/SR*80)
        e = min(len(mus), s + len(seg)); mus[s:e] += seg[:e-s]; b += 1; t0 += 30/bpm
    venv = np.convolve(np.abs(vo), np.ones(2400)/2400, mode="same")
    mix = vo*0.95 + mus*(1 - 0.6*np.clip(venv*20, 0, 1))*0.55
    mix = mix[:int(TOTAL*SR)]; mix[-SR:] *= np.linspace(1, 0, SR); mix /= np.abs(mix).max()/0.9
    sf.write(os.path.join(WD, "mix.wav"), mix, SR)

# ---------------- the hosts: drawn in code (characters.py), no clips ----------------
import characters
KINDS = {"pip": ["talk", "listen", "react", "surprised", "wave", "yawn"],
         "bao": ["talk", "listen", "sip", "surprised", "wave", "yawn", "react"]}
NAMES = [f"{h}_{k}" for h, ks in KINDS.items() for k in ks]
SHOT_LEN = 6.0           # a drawn host never runs out, but cutting every few seconds keeps the Short lively
def clip_len(name): return SHOT_LEN
def pick(host, kinds, k):
    for kind in kinds:
        if kind in KINDS[host]: return f"{host}_{kind}"
    return f"{host}_talk"
LISTEN = {"bao": ["sip", "listen", "surprised"], "pip": ["react", "listen"]}

# ---------------- shot plan ----------------
def plan():
    shots, reacts = [], 0
    hk = {"pip": 0, "bao": 0}; uses = {}
    for idx, L in enumerate(TL):
        st = 0.0 if idx == 0 else L["st"] - 0.12
        en = TL[idx+1]["st"] - 0.12 if idx + 1 < len(TL) else TOTAL
        host = L["who"]; other = "bao" if host == "pip" else "pip"
        name = pick(host, ([L["clip"]] if L["clip"] else []) + ["talk"], hk[host]); hk[host] += 1; k = hk[host]
        cl = clip_len(name); dur = en - st
        frs = ["medium", "close", "wide"]; fr = "wide" if idx == 0 else frs[idx % 3]
        scene = (EP["cards"][L["card"]].get("scene") if L["card"] < len(EP["cards"]) else None)
        is_fact = 1 <= L["card"] <= 5 and scene and host == "pip" and dur > 4.5
        if not is_fact and (dur <= cl*1.3 or (not scene and dur <= cl*1.6)):
            shots.append(dict(st=st, en=en, kind="spk", host=host, clip=name, fr=fr, line=idx)); continue
        a = st + min(3.0 if is_fact else 2.6, cl)
        shots.append(dict(st=st, en=a, kind="spk", host=host, clip=name, fr=fr, line=idx))
        rclip = pick(other, LISTEN[other][reacts % len(LISTEN[other]):] + LISTEN[other], reacts)
        want_react = rclip and L["card"] not in (0,) and dur > 7.0 and reacts < 3
        if scene:
            b = en - 1.6 if want_react else en
            shots.append(dict(st=a, en=b, kind="broll", scene=scene, line=idx))
            if want_react:
                shots.append(dict(st=b, en=en, kind="spk", host=other, clip=rclip, fr="medium", line=idx, react=True)); reacts += 1
        else:    # no scene: alternate the speaker's other clips with a listener reaction, never a loop
            cur, alt = a, 1
            while cur < en - 0.05:
                if want_react and alt == 1:
                    e2 = min(en, cur + 1.6); shots.append(dict(st=cur, en=e2, kind="spk", host=other, clip=rclip, fr="medium", line=idx, react=True)); reacts += 1
                else:
                    nm = pick(host, ["talk"], k + alt); e2 = min(en, cur + clip_len(nm))
                    shots.append(dict(st=cur, en=e2, kind="spk", host=host, clip=nm, fr=frs[(idx + alt) % 3], line=idx))
                cur = e2; alt += 1
    return shots
SHOTS = plan()
_first = {}
for s_ in SHOTS:                     # a scene that returns later in the same line keeps animating from where it was
    if s_["kind"] == "broll": _first.setdefault(id(s_["scene"]), s_["st"]); s_["u0"] = _first[id(s_["scene"])]

def state(T):
    shot = next((s for s in SHOTS if s["st"] <= T < s["en"]), SHOTS[-1])
    cur = next((L for L in TL if L["st"] <= T <= L["en"]), None)
    card, c0 = 0, 0.0
    for L in TL:
        if T >= L["st"] - 0.2 and L["card"] != card: card, c0 = L["card"], L["st"] - 0.2
    return shot, cur, card, c0

# ---------------- overlays ----------------
def hexc(h, a=1):
    h = h.lstrip("#"); return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4)) + (a,)
def rrect(c, x, y, w, h, r):
    r = min(r, w/2, h/2); c.new_sub_path()
    c.arc(x+w-r, y+r, r, -math.pi/2, 0); c.arc(x+w-r, y+h-r, r, 0, math.pi/2)
    c.arc(x+r, y+h-r, r, math.pi/2, math.pi); c.arc(x+r, y+r, r, math.pi, 1.5*math.pi); c.close_path()
def text_w(c, s, size): c.select_font_face(FONT, 0, 1); c.set_font_size(size); return c.text_extents(s)[4]
SHOW = EP.get("show_name", "PIP & BAO LIVE")
def card_icon(cd):
    sc = cd.get("scene") or {}
    t = sc.get("template")
    if cd.get("icon") and cd["icon"] != "calendar": return cd["icon"], sc
    if t == "calendar": return "calendar", sc
    if cd.get("icon") == "calendar" or not sc: return cd.get("icon", "calendar"), {"month": MON, "day": DAY}
    if t == "travel_arc": return sc.get("icon_from", "radio"), sc
    return sc.get("icon", "star"), sc

def overlays(T, card, c0, show_card=True):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, OW, OH); c = cairo.Context(s)
    c.select_font_face(FONT, 0, 1); c.set_font_size(38); w = c.text_extents(SHOW)[4]
    rrect(c, 540 - w/2 - 70, 70, w + 120, 84, 42); c.set_source_rgba(0, 0, 0, 0.45); c.fill()
    c.arc(540 - w/2 - 30, 112, 12, 0, 2*math.pi); c.set_source_rgba(1, 0.25, 0.3, 0.6 + 0.4*(int(T*2) % 2)); c.fill()
    c.move_to(540 - w/2 + 0, 126); c.set_source_rgba(1, 1, 1); c.show_text(SHOW)
    if show_card and card < len(EP["cards"]):
        d = EP["cards"][card]; ap = min(1, max(0, (T - c0)/0.4)); sc_ = 0.85 + 0.15*(1 - (1 - ap)**3)
        col = d.get("color", "#FF7043")
        c.save(); c.translate(540, 330); c.scale(sc_, sc_); c.translate(-540, -330); c.push_group()
        rrect(c, 70, 190, 940, 290, 44); c.set_source_rgba(0, 0, 0, 0.25); c.fill()
        rrect(c, 60, 180, 940, 290, 44); c.set_source_rgba(1, 0.99, 0.97, 0.97); c.fill()
        rrect(c, 60, 180, 290, 290, 44); c.set_source_rgba(*hexc(col, 0.15)); c.fill()
        ic, p = card_icon(d); broll.draw_icon(c, ic, 205, 325, 0.5, T, col, p)
        tx = 385; c.select_font_face(FONT, 0, 1)
        if d.get("n"):
            c.arc(tx + 30, 240, 30, 0, 2*math.pi); c.set_source_rgba(*hexc(col)); c.fill()
            c.set_font_size(38); e = c.text_extents(d["n"]); c.move_to(tx + 30 - e[4]/2, 254); c.set_source_rgba(1, 1, 1); c.show_text(d["n"])
            c.set_font_size(50); c.move_to(tx + 78, 258); c.set_source_rgba(*hexc(col)); c.show_text(d.get("year", ""))
        else:
            c.set_font_size(50); c.move_to(tx, 258); c.set_source_rgba(*hexc(col)); c.show_text(d.get("year", ""))
        lines, cur = [], ""
        for w_ in d.get("title", "").split():
            tr = (cur + " " + w_).strip()
            if text_w(c, tr, 46) > 580 and cur: lines.append(cur); cur = w_
            else: cur = tr
        lines.append(cur); y = 330 if len(lines) > 1 else 350
        for ln in lines[:3]:
            c.set_font_size(46); c.move_to(tx, y); c.set_source_rgba(*hexc("#263238")); c.show_text(ln); y += 56
        c.pop_group_to_source(); c.paint_with_alpha(ap); c.restore()
    cur = None
    for j, L in enumerate(TL):     # a caption stays a moment after its line, but never into the next speaker's shot
        end = min(L["en"] + 0.25, TL[j+1]["st"] - 0.12) if j + 1 < len(TL) else L["en"] + 0.25
        if L["st"] - 0.05 <= T <= end: cur = L
    if cur:
        txt = cur["chunks"][0][1]
        for ts, x in cur["chunks"]:
            if T >= ts: txt = x
        name = cur["who"].upper(); col = "#FFB703" if cur["who"] == "pip" else "#4CC9F0"
        size = 76
        while text_w(c, txt, size) > 960: size -= 4
        c.set_font_size(size); e = c.text_extents(txt)
        c.move_to(540 - e[4]/2, 1600); c.text_path(txt); c.set_line_width(14); c.set_line_join(1); c.set_source_rgba(0, 0, 0, 0.85); c.stroke_preserve()
        c.set_source_rgba(1, 1, 1); c.fill()
        c.set_font_size(34); e2 = c.text_extents(name)
        rrect(c, 540 - e2[4]/2 - 22, 1480, e2[4] + 44, 54, 27); c.set_source_rgba(*hexc(col)); c.fill()
        c.move_to(540 - e2[4]/2, 1519); c.set_source_rgba(0.1, 0.1, 0.1); c.show_text(name)
    s.flush()
    return np.ndarray((OH, OW, 4), np.uint8, buffer=s.get_data()).copy()

def over3(dst, src):
    a = src[..., 3:4].astype(np.uint16)
    dst[:] = (src[..., :3].astype(np.uint16) + dst.astype(np.uint16)*(255 - a)//255).astype(np.uint8)

# ---------------- frames ----------------
ZOOM = {"wide": (1.0, 540, 960), "medium": (1.05, 540, 990), "close": (1.10, 540, 1010)}
def cam(shot, T):
    z0, cx, cy = ZOOM[shot.get("fr", "medium")]; u = T - shot["st"]; ph = shot["st"]*1.7
    z = z0*(1 + min(0.05, 0.015*u))
    cx += 5*math.sin(0.5*T + ph); cy += 4*math.sin(0.4*T + 1.3 + ph); rot = 0.2*math.sin(0.35*T + ph)
    M = cv2.getRotationMatrix2D((cx, cy), rot, z); M[0, 2] += OW/2 - cx; M[1, 2] += OH/2 - cy
    return M

def frame(f):
    T = f/FPS
    shot, cur, card, c0 = state(T)
    if shot["kind"] == "broll":
        u = T - shot.get("u0", shot["st"])
        img = broll.draw(shot["scene"], u, T)
        M = cv2.getRotationMatrix2D((OW/2, OH/2), 0, 1.0 + 0.012*u)
        out = cv2.warpAffine(img, M, (OW, OH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        over3(out, overlays(T, card, c0, show_card=False))
    else:
        m = 0.0
        if cur is not None and cur["who"] == shot["host"] and not shot.get("react"):
            k = int((T - cur["st"])*FPS); m = float(cur["mouth"][k]) if 0 <= k < len(cur["mouth"]) else 0.0
        img = characters.draw(shot["host"], shot["clip"].split("_", 1)[1], T - shot["st"], T, min(1.1, m))
        out = cv2.warpAffine(img, cam(shot, T), (OW, OH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        over3(out, overlays(T, card, c0))
    k = min(1, T/0.4, (TOTAL - T)/0.8)
    if k < 1: out = (out*max(0, k)).astype(np.uint8)
    return out

def render_part(args):
    k, a, b = args
    path = os.path.join(WD, f"part{k}.mp4"); tmp = path[:-4] + ".tmp.mp4"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{OW}x{OH}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for f in range(a, b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait()
    if p.returncode: raise SystemExit(f"encode failed on part {k}")
    os.replace(tmp, path); return path

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "plan":
        for s in SHOTS: print(round(s["st"], 2), round(s["en"], 2), s["kind"], s.get("host", ""), s.get("clip", s.get("scene", {}).get("template", "")))
        print("total", round(TOTAL, 1), "s"); sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] == "stills":     # quick look before the full render
        for x in sys.argv[2:]: cv2.imwrite(os.path.join(WD, f"still_{float(x):05.1f}.jpg"), frame(int(float(x)*FPS)))
        sys.exit()
    build_audio()
    nproc = max(1, min(4, os.cpu_count() or 2)); cuts = [NF*i//nproc for i in range(nproc + 1)]
    with Pool(nproc) as pool:
        parts = pool.map(render_part, [(i, cuts[i], cuts[i+1]) for i in range(nproc)])
    lst = os.path.join(WD, "parts.txt"); open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", os.path.join(WD, "video.mp4")], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(WD, "video.mp4"), "-i", os.path.join(WD, "mix.wav"), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", os.path.join(WD, "final.mp4")], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(WD, "final.mp4"), "-vf", "fps=0.5,scale=180:-1,tile=11x4", "-frames:v", "1",
                    os.path.join(WD, "sheet.jpg")], check=True)
    for p in parts: os.remove(p)
    print("done", os.path.join(WD, "final.mp4"), round(TOTAL, 1), "s")
