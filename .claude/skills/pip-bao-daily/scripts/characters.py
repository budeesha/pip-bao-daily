"""Pip (plush penguin) and Bao (plush panda), drawn in code: no video clips, no AI.

draw(host, kind, t, T, m) -> 1080x1920 BGR frame of one host in the podcast studio.
  host  "pip" | "bao"
  kind  talk | listen | react | surprised | wave | yawn | sip   (any other kind falls back to talk)
  t     seconds since the shot started (drives one-off moves such as a sip or a yawn)
  T     seconds since the video started (drives blinking, breathing, lights)
  m     mouth opening 0..1.2 from the voice (0 when this host is not speaking)

The plush look comes from soft radial shading on every part, dashed seams, glossy button eyes, a fabric-fuzz noise
texture, slightly softened edges and a soft shadow on the wall behind the host.
"""
import math
import numpy as np, cv2, cairocffi as cairo

W, H = 1080, 1920
CX, CY = 540, 1125          # the character's origin (body centre) in the frame
SCALE = 1.18                # character size
DESK_Y = 1330               # top edge of the desk; everything below is desk

def hexc(h, a=1):
    h = h.lstrip("#"); return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4)) + (a,)
def ease(x): x = min(1, max(0, x)); return x*x*(3 - 2*x)
def ell(c, x, y, rx, ry, rot=0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); c.new_sub_path(); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
def rrect(c, x, y, w, h, r):
    r = min(r, w/2, h/2); c.new_sub_path()
    c.arc(x+w-r, y+r, r, -math.pi/2, 0); c.arc(x+w-r, y+h-r, r, 0, math.pi/2)
    c.arc(x+r, y+h-r, r, math.pi/2, math.pi); c.arc(x+r, y+r, r, math.pi, 1.5*math.pi); c.close_path()

def plush(c, shape, col, cx, cy, r, light=0.28, dark=0.30, seam=None):
    """Fill a shape with a soft, stuffed-toy shading: lit from the upper left, darker towards the edges."""
    shape(); c.set_source_rgba(*hexc(col)); c.fill_preserve()
    c.save(); c.clip_preserve()
    g = cairo.RadialGradient(cx - 0.35*r, cy - 0.40*r, 0, cx, cy, 1.25*r)
    g.add_color_stop_rgba(0, 1, 1, 1, light); g.add_color_stop_rgba(0.45, 1, 1, 1, 0)
    g.add_color_stop_rgba(0.75, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0.05, 0.02, 0.08, dark)
    c.set_source(g); c.paint(); c.restore(); c.new_path()
    if seam:
        shape(); c.set_dash([10, 9]); c.set_line_width(3); c.set_source_rgba(0, 0, 0, seam); c.stroke(); c.set_dash([])

def button_eye(c, x, y, r, lid=0.0, look=(0, 0), lidcol="#1B1F2E", wide=1.0):
    """A glossy safety-eye; `lid` 0 = open, 1 = closed (drawn as a fabric eyelid in lidcol)."""
    r = r*wide
    if lid > 0.92:      # closed: a happy curved seam
        c.move_to(x - r, y); c.curve_to(x - r*0.5, y + r*0.7, x + r*0.5, y + r*0.7, x + r, y)
        c.set_source_rgba(0.08, 0.06, 0.1, 1); c.set_line_width(7); c.set_line_cap(1); c.stroke(); return
    x += look[0]*r*0.25; y += look[1]*r*0.25
    g = cairo.RadialGradient(x - r*0.3, y - r*0.35, r*0.1, x, y, r)
    g.add_color_stop_rgb(0, 0.28, 0.24, 0.30); g.add_color_stop_rgb(0.6, 0.06, 0.05, 0.08); g.add_color_stop_rgb(1, 0.02, 0.02, 0.03)
    c.arc(x, y, r, 0, 2*math.pi); c.set_source(g); c.fill()
    c.arc(x - r*0.32, y - r*0.36, r*0.30, 0, 2*math.pi); c.set_source_rgba(1, 1, 1, 0.95); c.fill()
    c.arc(x + r*0.30, y + r*0.30, r*0.12, 0, 2*math.pi); c.set_source_rgba(1, 1, 1, 0.7); c.fill()
    if lid > 0.02:
        c.save(); c.arc(x, y, r + 2, 0, 2*math.pi); c.clip()
        c.rectangle(x - r - 4, y - r - 4, 2*r + 8, (2*r + 8)*lid); c.set_source_rgba(*hexc(lidcol)); c.fill()
        c.move_to(x - r, y - r + (2*r)*lid); c.line_to(x + r, y - r + (2*r)*lid)
        c.set_source_rgba(0, 0, 0, 0.5); c.set_line_width(4); c.stroke(); c.restore()

# ---------------- motion shared by both hosts ----------------
def blink(T, seed):
    """0..1 eyelid from blinking: a quick blink every 2.6-4.4 s."""
    k = int(T/3.5); ph = T - k*3.5
    at = 1.0 + ((k*7919 + seed*131) % 100)/100*2.0
    d = ph - at
    return max(0.0, 1 - abs(d)/0.09) if abs(d) < 0.09 else 0.0

def pose(host, kind, t, T, m):
    s = 1 if host == "pip" else 2
    P = dict(dy=4*math.sin(T*2.1 + s), tilt=0.025*math.sin(T*0.8 + s), breathe=1 + 0.012*math.sin(T*2.1 + s),
             mouth=m, lid=0.0, wide=1.0, look=(0, 0), armL=0.0, armR=0.0, sip=0.0, eyes_closed=False, smile=0.0)
    if m > 0:      # talking: the head bobs with the voice
        P["dy"] += -10*m + 3*math.sin(T*7)*min(1, m*2); P["tilt"] += 0.03*math.sin(T*2.3)*min(1, m*2)
        P["armL"] = 0.10*math.sin(T*3.1)*min(1, m*2); P["armR"] = 0.12*math.sin(T*2.7 + 1)*min(1, m*2)
    if kind == "listen":
        P["tilt"] += 0.05*math.sin(t*1.8); P["dy"] += 6*max(0, math.sin(t*1.8)); P["look"] = (0.8, 0.1); P["smile"] = 0.25
    elif kind == "react":
        b = abs(math.sin(t*7))*max(0, 1 - t/1.6); P["dy"] -= 28*b
        P["armL"] = -0.5*b; P["armR"] = -0.5*b; P["smile"] = 0.6; P["mouth"] = max(m, 0.25*b); P["look"] = (0.7, 0)
    elif kind == "surprised":
        j = math.exp(-t*4)*math.sin(min(t, 0.6)*math.pi/0.6) if t < 0.6 else 0
        P["dy"] -= 40*j; P["wide"] = 1.28; P["mouth"] = max(m, 0.55); P["armL"] = -0.45; P["armR"] = -0.45
    elif kind == "wave":
        P["armR"] = -2.1 + 0.38*math.sin(t*9); P["smile"] = 0.6
    elif kind == "yawn":
        y = ease(t/0.7)*(1 - ease((t - 1.6)/0.7)); P["mouth"] = max(m, 1.15*y); P["eyes_closed"] = y > 0.3
        P["tilt"] -= 0.07*y; P["dy"] -= 12*y; P["armL"] = -0.7*y; P["armR"] = -0.7*y
    elif kind == "sip":
        sp = ease((t - 0.2)/0.6)*(1 - ease((t - 2.2)/0.6))
        P["sip"] = min(sp, 0.45) if m > 0 else sp; P["tilt"] -= 0.04*P["sip"]
        if P["sip"] > 0.6: P["eyes_closed"] = True
    P["lid"] = max(P["lid"], blink(T, s))
    return P

# ---------------- the studio (cached) ----------------
_BG = {}
def studio(host):
    if host in _BG: return _BG[host]
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    wall = ("#4A3358", "#2A1E36") if host == "pip" else ("#2F4058", "#1C2536")
    g = cairo.LinearGradient(0, 0, 0, DESK_Y); g.add_color_stop_rgb(0, *hexc(wall[0])[:3]); g.add_color_stop_rgb(1, *hexc(wall[1])[:3])
    c.rectangle(0, 0, W, DESK_Y); c.set_source(g); c.fill()
    for i in range(0, W, 120):     # soft acoustic foam panels
        for j in range(160, DESK_Y, 120):
            rrect(c, i + 8, j + 8, 104, 104, 18); c.set_source_rgba(1, 1, 1, 0.025 + 0.02*((i//120 + j//120) % 2)); c.fill()
    lamp = (190, 620) if host == "pip" else (890, 620)
    gg = cairo.RadialGradient(*lamp, 0, *lamp, 520); gg.add_color_stop_rgba(0, 1, 0.78, 0.45, 0.35); gg.add_color_stop_rgba(1, 1, 0.7, 0.4, 0)
    c.set_source(gg); c.paint()
    sx = 860 if host == "pip" else 40        # a shelf with books and a little plant on the far side
    rrect(c, sx, 1010, 200, 22, 6); c.set_source_rgba(*hexc("#7B5236")); c.fill()
    cols = ["#E57373", "#FFB74D", "#4DB6AC", "#9575CD", "#F06292", "#81C784"]
    x = sx + 10
    for k in range(6):
        hh = 120 + (k*37) % 50; ww = 22 + (k*13) % 12
        rrect(c, x, 1010 - hh, ww, hh, 4); c.set_source_rgba(*hexc(cols[(k + (host == "bao")*2) % 6], 0.9)); c.fill(); x += ww + 4
    rrect(c, sx + 40, 760, 120, 22, 6); c.set_source_rgba(*hexc("#7B5236")); c.fill()
    rrect(c, sx + 70, 700, 60, 60, 10); c.set_source_rgba(*hexc("#D7A86E")); c.fill()
    for a in (-0.6, 0, 0.6):
        ell(c, sx + 100 + 40*math.sin(a), 670, 18, 45, a); c.set_source_rgba(*hexc("#66BB6A")); c.fill()
    _BG[host] = (s, lamp); return _BG[host]

def lights(c, T, host):
    """Warm string lights along the top: twinkle with time."""
    for k in range(9):
        x = 60 + k*120; y = 560 + 28*math.sin(k*1.3) + 10*math.cos(k*0.7)
        tw = 0.55 + 0.45*math.sin(T*2.4 + k*1.7)
        g = cairo.RadialGradient(x, y, 0, x, y, 46); g.add_color_stop_rgba(0, 1, 0.85, 0.5, 0.55*tw); g.add_color_stop_rgba(1, 1, 0.8, 0.4, 0)
        c.set_source(g); c.arc(x, y, 46, 0, 2*math.pi); c.fill()
        c.arc(x, y, 9, 0, 2*math.pi); c.set_source_rgba(1, 0.92, 0.7, 0.6 + 0.4*tw); c.fill()
    c.move_to(0, 540)
    for k in range(10): c.line_to(60 + k*120, 562 + 28*math.sin(k*1.3) + 10*math.cos(k*0.7))
    c.set_source_rgba(0.1, 0.08, 0.1, 0.5); c.set_line_width(3); c.stroke()

_FG = {}
def desk(host):
    """Desk and microphone in front of the host (cached ARGB surface)."""
    if host in _FG: return _FG[host]
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    mx, sgn = 190, -1
    c.move_to(mx + sgn*200, DESK_Y + 10); c.line_to(mx + sgn*60, 1230); c.line_to(mx, 1090)    # boom arm
    c.set_source_rgba(0.12, 0.12, 0.14, 1); c.set_line_width(18); c.set_line_join(1); c.set_line_cap(1); c.stroke()
    rrect(c, mx - 48, 930, 96, 190, 46)
    g = cairo.LinearGradient(mx - 48, 0, mx + 48, 0); g.add_color_stop_rgb(0, 0.15, 0.15, 0.17); g.add_color_stop_rgb(0.4, 0.42, 0.42, 0.46); g.add_color_stop_rgb(1, 0.1, 0.1, 0.12)
    c.set_source(g); c.fill()
    for k in range(8):
        c.move_to(mx - 40, 950 + k*16); c.line_to(mx + 40, 950 + k*16); c.set_source_rgba(0, 0, 0, 0.35); c.set_line_width(3); c.stroke()
    g = cairo.LinearGradient(0, DESK_Y, 0, H); g.add_color_stop_rgb(0, *hexc("#8D5B3B")[:3]); g.add_color_stop_rgb(0.03, *hexc("#6B4128")[:3]); g.add_color_stop_rgb(1, *hexc("#2E1B10")[:3])
    c.rectangle(0, DESK_Y, W, H - DESK_Y); c.set_source(g); c.fill()
    c.rectangle(0, DESK_Y, W, 14); c.set_source_rgba(1, 0.85, 0.65, 0.35); c.fill()
    for k in range(7):        # wood grain
        y = DESK_Y + 60 + k*80
        c.move_to(0, y)
        for x in range(0, W + 60, 60): c.line_to(x, y + 8*math.sin(x*0.01 + k))
        c.set_source_rgba(0, 0, 0, 0.08); c.set_line_width(3); c.stroke()
    _FG[host] = s; return s

# ---------------- Pip the penguin ----------------
NAVY, CREAM, ORANGE, SCARF, PHONES_P = "#2B3A5C", "#F7F2E8", "#F59A2F", "#D23B3B", "#F2C230"
def draw_pip(c, P, T):
    m = P["mouth"]
    c.save(); c.translate(CX, CY + P["dy"]); c.scale(SCALE, SCALE)
    # flippers (behind the body)
    for side, ang in ((-1, P["armL"]), (1, P["armR"])):
        c.save(); c.translate(side*235, -10); c.rotate(0.28 - ang if side < 0 else -0.28 + ang)
        plush(c, lambda: ell(c, 0, 150, 70, 175), NAVY, 0, 150, 175, seam=0.25); c.restore()
    c.save(); c.scale(1, P["breathe"])
    plush(c, lambda: ell(c, 0, 130, 290, 330), NAVY, 0, 130, 330, seam=0.2)
    plush(c, lambda: ell(c, 0, 190, 200, 240), CREAM, 0, 190, 240, light=0.15, dark=0.18, seam=0.12)
    c.restore()
    # head
    c.save(); c.translate(0, -240); c.rotate(P["tilt"]); c.translate(0, 240)
    for k in (-1, 0, 1):    # a little tuft on top
        ell(c, k*22, -492 + abs(k)*10, 16, 42, k*0.45); c.set_source_rgba(*hexc(NAVY)); c.fill()
    plush(c, lambda: ell(c, 0, -250, 245, 235), NAVY, 0, -250, 245, seam=0.22)
    def face():
        c.new_path(); ell(c, -82, -238, 118, 125); ell(c, 82, -238, 118, 125); ell(c, 0, -165, 180, 120)
    c.save(); c.set_fill_rule(cairo.FILL_RULE_WINDING); plush(c, face, CREAM, 0, -210, 200, light=0.15, dark=0.16); c.restore()
    for x in (-150, 150):
        g = cairo.RadialGradient(x, -165, 0, x, -165, 50); g.add_color_stop_rgba(0, 1, 0.45, 0.55, 0.55); g.add_color_stop_rgba(1, 1, 0.45, 0.55, 0)
        c.set_source(g); c.arc(x, -165, 50, 0, 2*math.pi); c.fill()
    lid = 1.0 if P["eyes_closed"] else P["lid"]
    for x in (-80, 80): button_eye(c, x, -255, 32, lid, P["look"], NAVY, P["wide"])
    # beak: dark mouth, lower beak dropping open, upper beak on top
    op = 46*min(1.2, m)
    if op > 3:
        ell(c, 0, -172 + op*0.45, 44, 10 + op*0.55); c.set_source_rgba(0.35, 0.08, 0.1, 1); c.fill()
        ell(c, 0, -168 + op*0.8, 26, 8 + op*0.2); c.set_source_rgba(0.85, 0.35, 0.4, 1); c.fill()
    plush(c, lambda: ell(c, 0, -165 + op, 48, 22), "#E0832A", 0, -165 + op, 48, light=0.2, dark=0.25)
    plush(c, lambda: ell(c, 0, -190, 62, 34), ORANGE, 0, -190, 62, light=0.35, dark=0.25)
    if P["smile"] > 0 and op < 6:
        c.move_to(-50, -170); c.curve_to(-20, -150 + 0*P["smile"], 20, -150, 50, -170)
        c.set_source_rgba(0.45, 0.2, 0.05, 0.6); c.set_line_width(4); c.stroke()
    # headphones
    c.new_path(); c.arc(0, -250, 268, math.radians(192), math.radians(348))
    c.set_source_rgba(*hexc("#3A3A3A")); c.set_line_width(34); c.set_line_cap(1); c.stroke()
    c.arc(0, -250, 268, math.radians(200), math.radians(340)); c.set_source_rgba(*hexc(PHONES_P)); c.set_line_width(22); c.stroke()
    for x in (-250, 250):
        plush(c, lambda: ell(c, x, -255, 52, 92), PHONES_P, x, -255, 92, light=0.35, dark=0.3)
        ell(c, x - (x > 0)*-14 + (x < 0)*14, -255, 26, 70); c.set_source_rgba(0.15, 0.15, 0.15, 0.8); c.fill()
    c.restore()
    # knitted scarf
    plush(c, lambda: ell(c, 0, -22, 240, 66), SCARF, 0, -22, 240, light=0.25, dark=0.3)
    for k in range(-11, 12):
        x = k*20; yy = -22 + 58*math.sqrt(max(0, 1 - (x/240)**2))
        c.move_to(x, -22 - 50*math.sqrt(max(0, 1 - (x/240)**2))); c.line_to(x, yy)
        c.set_source_rgba(0.4, 0.05, 0.08, 0.35); c.set_line_width(4); c.stroke()
    c.save(); c.translate(120, 20); c.rotate(-0.12 + 0.03*math.sin(T*1.5))
    plush(c, lambda: rrect(c, -40, 0, 80, 220, 22), SCARF, 0, 100, 120, light=0.25, dark=0.3)
    for k in range(6):
        c.move_to(-36, 30 + k*34); c.line_to(36, 30 + k*34); c.set_source_rgba(0.4, 0.05, 0.08, 0.35); c.set_line_width(4); c.stroke()
    for k in range(5):
        c.move_to(-30 + k*15, 220); c.line_to(-30 + k*15, 250); c.set_source_rgba(*hexc(SCARF)); c.set_line_width(8); c.stroke()
    c.restore()
    c.restore()

# ---------------- Bao the panda ----------------
FUR, INK, SHIRT, PHONES_B = "#F3EFE6", "#1E1E24", "#3FA7A3", "#D9483B"
def mug(c, x, y, rot, T, steam=True):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.arc(62, 10, 34, -math.pi/2, math.pi/2); c.set_source_rgba(*hexc("#E9E4DA")); c.set_line_width(16); c.stroke()
    plush(c, lambda: rrect(c, -60, -70, 120, 150, 22), "#FBF8F2", 0, 5, 100, light=0.3, dark=0.22)
    rrect(c, -60, -20, 120, 30, 4); c.set_source_rgba(*hexc(SHIRT, 0.9)); c.fill()
    ell(c, 0, -70, 60, 12); c.set_source_rgba(0.38, 0.22, 0.12, 1); c.fill()
    if steam:
        for k in (-22, 8, 34):
            c.move_to(k, -95)
            for j in range(1, 6): c.line_to(k + 9*math.sin(T*3 + j + k), -95 - j*20)
            c.set_source_rgba(1, 1, 1, 0.28); c.set_line_width(6); c.set_line_cap(1); c.stroke()
    c.restore()

def draw_bao(c, P, T):
    m = P["mouth"]
    c.save(); c.translate(CX, CY + P["dy"]); c.scale(SCALE, SCALE)
    # body: striped shirt
    c.save(); c.scale(1, P["breathe"])
    body = lambda: ell(c, 0, 150, 300, 320)
    plush(c, body, FUR, 0, 150, 320)
    c.save(); body(); c.clip()
    for k in range(9):
        c.rectangle(-320, -150 + k*70, 640, 34); c.set_source_rgba(*hexc(SHIRT, 0.95)); c.fill()
    g = cairo.RadialGradient(-100, 0, 0, 0, 150, 400); g.add_color_stop_rgba(0, 1, 1, 1, 0.2); g.add_color_stop_rgba(0.5, 1, 1, 1, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.3)
    c.set_source(g); c.paint(); c.restore()
    body(); c.set_dash([10, 9]); c.set_line_width(3); c.set_source_rgba(0, 0, 0, 0.18); c.stroke(); c.set_dash([])
    c.restore()
    # left arm (resting / gesturing)
    c.save(); c.translate(-250, 0); c.rotate(0.25 - P["armL"])
    plush(c, lambda: ell(c, 0, 150, 78, 180), INK, 0, 150, 180, light=0.2, dark=0.3, seam=0.0); c.restore()
    # head
    c.save(); c.translate(0, -250); c.rotate(P["tilt"]); c.translate(0, 250)
    for x in (-180, 180):
        plush(c, lambda: ell(c, x, -455, 82, 80), INK, x, -455, 82, light=0.2, dark=0.3)
        ell(c, x, -450, 42, 40); c.set_source_rgba(0.35, 0.3, 0.35, 0.5); c.fill()
    plush(c, lambda: ell(c, 0, -250, 262, 245), FUR, 0, -250, 262, light=0.25, dark=0.22, seam=0.15)
    for x, r in ((-98, -0.55), (98, 0.55)):
        plush(c, lambda: ell(c, x, -262, 70, 92, r), INK, x, -262, 92, light=0.18, dark=0.25)
    lid = 1.0 if P["eyes_closed"] else max(P["lid"], 0.0 if P["wide"] > 1 else 0.42)
    for x in (-92, 92): button_eye(c, x, -268, 24, lid, P["look"], INK, P["wide"])
    plush(c, lambda: ell(c, 0, -150, 112, 82), "#FFFFFF", 0, -150, 112, light=0.2, dark=0.12)
    op = 50*min(1.2, m)
    if op > 3:
        ell(c, 0, -128 + op*0.35, 30 + op*0.15, 6 + op*0.55); c.set_source_rgba(0.33, 0.07, 0.1, 1); c.fill()
        ell(c, 0, -122 + op*0.7, 18 + op*0.1, 4 + op*0.18); c.set_source_rgba(0.85, 0.38, 0.42, 1); c.fill()
    else:
        c.move_to(0, -160); c.line_to(0, -138)
        c.move_to(-30, -132); c.curve_to(-18, -120, -4, -124, 0, -138); c.curve_to(4, -124, 18, -120, 30, -132)
        c.set_source_rgba(*hexc(INK, 0.85)); c.set_line_width(5); c.set_line_cap(1); c.stroke()
    plush(c, lambda: ell(c, 0, -172, 36, 25), INK, 0, -172, 36, light=0.4, dark=0.2)
    # headphones
    c.new_path(); c.arc(0, -250, 285, math.radians(195), math.radians(345))
    c.set_source_rgba(*hexc("#2A2A2A")); c.set_line_width(34); c.set_line_cap(1); c.stroke()
    c.arc(0, -250, 285, math.radians(203), math.radians(337)); c.set_source_rgba(*hexc(PHONES_B)); c.set_line_width(22); c.stroke()
    for x in (-262, 262):
        plush(c, lambda: ell(c, x, -250, 54, 95), PHONES_B, x, -250, 95, light=0.35, dark=0.3)
    c.restore()
    # right arm holding the mug (or waving)
    s = P["sip"]
    if P["armR"] < -1.0:      # waving: arm up, mug left on the desk
        mug(c, 175, 105, 0.05*math.sin(T*0.7), T)
        c.save(); c.translate(250, 20); c.rotate(-0.25 + P["armR"])
        plush(c, lambda: ell(c, 0, 150, 78, 180), INK, 0, 150, 180, light=0.2, dark=0.3); c.restore()
    else:
        hx = 175 + (30 - 175)*s; hy = 105 + (-115 - 105)*s
        c.save(); c.translate(250, 0)
        ang = math.atan2(hy, hx + 40 - 250) - math.pi/2; L = math.hypot(hx + 40 - 250, hy)
        c.rotate(ang); plush(c, lambda: ell(c, 0, L/2, 78, L/2 + 45), INK, 0, L/2, L/2 + 45, light=0.2, dark=0.3); c.restore()
        mug(c, hx, hy, -0.55*s, T, steam=s < 0.5)
        plush(c, lambda: ell(c, hx + 55, hy + 10, 46, 52), INK, hx + 55, hy + 10, 52, light=0.25, dark=0.3)
    c.restore()

# ---------------- frame assembly ----------------
_RNG = np.random.default_rng(7)
_n = _RNG.standard_normal((H, W)).astype(np.float32)
_fib = cv2.filter2D(_n, -1, np.ones((1, 5), np.float32)/5) + cv2.filter2D(_n, -1, np.ones((5, 1), np.float32)/5)
FUZZ = cv2.GaussianBlur(0.5*_n + 0.6*_fib, (0, 0), 1.1)[..., None]

def draw(host, kind, t, T, m):
    P = pose(host, kind, t, T, m)
    bgs, lamp = studio(host)
    base = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(base)
    c.set_source_surface(bgs); c.paint(); lights(c, T, host)
    base.flush()
    img = np.ndarray((H, W, 4), np.uint8, buffer=base.get_data())[..., :3].astype(np.float32)
    ch = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c2 = cairo.Context(ch)
    (draw_pip if host == "pip" else draw_bao)(c2, P, T)
    ch.flush()
    lay = np.ndarray((H, W, 4), np.uint8, buffer=ch.get_data()).astype(np.float32)
    a = lay[..., 3:4]/255
    small = cv2.resize(a[..., 0], (W//8, H//8), interpolation=cv2.INTER_AREA)          # soft shadow on the wall
    sh = cv2.resize(cv2.GaussianBlur(small, (0, 0), 4), (W, H))[..., None]
    sh = np.roll(np.roll(sh, 26, 0), 30 if lamp[0] < 540 else -30, 1)
    img *= 1 - 0.45*sh
    lay[..., :3] *= 1 + 0.07*FUZZ                                                        # fabric fuzz
    lay = cv2.GaussianBlur(lay, (0, 0), 0.9)                                             # soft plush edges
    a = lay[..., 3:4]/255
    img = lay[..., :3] + img*(1 - a)
    fg = desk(host); fg.flush()
    f = np.ndarray((H, W, 4), np.uint8, buffer=fg.get_data()).astype(np.float32)
    img = f[..., :3] + img*(1 - f[..., 3:4]/255)
    return np.clip(img, 0, 255).astype(np.uint8)

if __name__ == "__main__":     # quick look: python3 characters.py out.jpg
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else "characters_test.jpg"
    tiles = []
    for host in ("pip", "bao"):
        for kind, t, m in (("talk", 1.0, 0.0), ("talk", 1.2, 0.9), ("listen", 1.0, 0), ("surprised", 0.5, 0), ("wave", 0.6, 0),
                           ("yawn", 1.2, 0), ("sip" if host == "bao" else "react", 1.2, 0)):
            tiles.append(cv2.resize(draw(host, kind, t, 2.0 + t, m), (270, 480)))
    row1 = np.hstack(tiles[:7]); row2 = np.hstack(tiles[7:])
    cv2.imwrite(out, np.vstack([row1, row2]))
    print("wrote", out)
