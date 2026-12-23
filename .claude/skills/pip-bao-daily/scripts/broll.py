"""Animated B-roll scenes shown while a host keeps talking, plus the small icons used on the fact cards.

Each scene is chosen in episode.json:  "scene": {"template": <name>, ...params}
Templates: calendar | icon_hero | counter | travel_arc | celebration | then_now   (see reference/episode_format.md)
Keep the bottom band y 1450-1650 free: the captions sit there.
"""
import math
import numpy as np, cairocffi as cairo

W, H = 1080, 1920
FONT = "DejaVu Sans"
PALETTES = {   # background top, bottom, accent
    "night": ("#0B1E3A", "#123A5E", "#4FC3F7"), "purple": ("#1A0F2E", "#3D1F5C", "#FFD54F"),
    "forest": ("#0D1A0D", "#1B3A22", "#A5D6A7"), "ocean": ("#06263A", "#0E4D64", "#80DEEA"),
    "wine": ("#2A0E12", "#5A1A22", "#FFD54F"), "sunset": ("#FF8A65", "#FFB74D", "#FFFFFF"),
    "space": ("#05060F", "#1A1446", "#B39DDB"), "gold": ("#3A2A05", "#6B4E0E", "#FFE082"),
    "teal": ("#003B3A", "#00695C", "#FFCC80"), "rose": ("#3A0F2A", "#7A1F4C", "#F8BBD0"),
}

def hexc(h, a=1):
    h = h.lstrip("#"); return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4)) + (a,)
def ease(x): x = min(1, max(0, x)); return x*x*(3 - 2*x)
def pop(x): x = min(1, max(0, x)); return 1 - (1 - x)**3*(1 - 1.7*x) if x < 1 else 1
def ell(c, x, y, rx, ry, rot=0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
def rrect(c, x, y, w, h, r):
    r = min(r, w/2, h/2); c.new_sub_path()
    c.arc(x+w-r, y+r, r, -math.pi/2, 0); c.arc(x+w-r, y+h-r, r, 0, math.pi/2)
    c.arc(x+r, y+h-r, r, math.pi/2, math.pi); c.arc(x+r, y+r, r, math.pi, 1.5*math.pi); c.close_path()
def fill(c, col, a=1): c.set_source_rgba(*hexc(col, a)); c.fill()
def stroke(c, col, w, a=1): c.set_source_rgba(*hexc(col, a)); c.set_line_width(w); c.set_line_cap(1); c.set_line_join(1); c.stroke()
def fit(c, s, size, maxw):
    c.select_font_face(FONT, 0, 1)
    while size > 24:
        c.set_font_size(size)
        if c.text_extents(s)[4] <= maxw: break
        size -= 2
    return size
def text(c, s, x, y, size, col, a=1, maxw=980):
    size = fit(c, s, size, maxw); c.set_font_size(size); e = c.text_extents(s)
    c.move_to(x - e[4]/2, y); c.text_path(s); c.set_source_rgba(0, 0, 0, 0.35*a); c.set_line_width(size*0.12); c.stroke_preserve()
    c.set_source_rgba(*hexc(col, a)); c.fill()
def bg(c, pal):
    top, bot, _ = PALETTES.get(pal, PALETTES["night"])
    g = cairo.LinearGradient(0, 0, 0, H); g.add_color_stop_rgb(0, *hexc(top)[:3]); g.add_color_stop_rgb(1, *hexc(bot)[:3]); c.set_source(g); c.paint()
def glow(c, x, y, r, col, a):
    g = cairo.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *hexc(col)[:3], a); g.add_color_stop_rgba(1, *hexc(col)[:3], 0)
    c.set_source(g); c.arc(x, y, r, 0, 2*math.pi); c.fill()
def label(c, s, y, u, col="#FFFFFF", size=64, delay=0.2):
    if not s: return
    a = ease((u - delay)/0.4); text(c, s, W/2, y + 30*(1 - a), size, col, a)
def stars(c, T, n=110, h=900, seed=2):
    rng = np.random.default_rng(seed)
    for i in range(n):
        x, y = rng.uniform(0, W), rng.uniform(0, h); tw = 0.5 + 0.5*math.sin(T*3 + i)
        c.arc(x, y, rng.uniform(1, 3), 0, 2*math.pi); c.set_source_rgba(1, 1, 1, 0.25 + 0.5*tw); c.fill()

# ---------------- icon library (drawn around 0,0, roughly 400 px tall) ----------------
def i_radio(c, T, acc):
    c.move_to(-90, 200); c.line_to(0, -120); c.line_to(90, 200); stroke(c, "#B0BEC5", 16)
    c.move_to(-55, 90); c.line_to(55, 90); stroke(c, "#B0BEC5", 12)
    c.arc(0, -140, 26, 0, 2*math.pi); fill(c, acc)
    for i in range(3):
        p = (T*1.2 + i/3) % 1
        c.arc(0, -140, 60 + p*150, -0.9, 0.9); stroke(c, acc, 10, 1 - p)
        c.arc(0, -140, 60 + p*150, math.pi - 0.9, math.pi + 0.9); stroke(c, acc, 10, 1 - p)
def i_music(c, T, acc):
    for (dx, dy, s, ph) in ((-80, 0, 1, 0), (90, -50, 0.8, 1.5)):
        c.save(); c.translate(dx, dy + 14*math.sin(T*3 + ph)); c.scale(s, s)
        ell(c, 0, 120, 52, 38, -0.35); fill(c, acc); c.rectangle(44, -100, 18, 220); fill(c, acc)
        c.move_to(62, -100); c.curve_to(130, -60, 130, 0, 100, 40); c.curve_to(110, 0, 92, -20, 62, -30); c.close_path(); fill(c, acc)
        c.restore()
def i_mic(c, T, acc):
    rrect(c, -90, -190, 180, 250, 90); fill(c, "#CFD8DC")
    for k in range(-170, 50, 22): c.move_to(-80, k); c.line_to(80, k); stroke(c, "#546E7A", 4, 0.6)
    rrect(c, -105, 50, 210, 36, 14); fill(c, "#90A4AE"); c.rectangle(-12, 86, 24, 140); fill(c, "#78909C")
    rrect(c, -90, 220, 180, 26, 12); fill(c, "#78909C")
def i_globe(c, T, acc):
    c.save(); c.arc(0, 0, 200, 0, 2*math.pi); c.clip()
    g = cairo.RadialGradient(-70, -70, 20, 0, 0, 230); g.add_color_stop_rgb(0, 0.45, 0.8, 1); g.add_color_stop_rgb(1, 0.05, 0.35, 0.6)
    c.set_source(g); c.paint()
    off = (T*40) % 440
    for bx in (-off, 440 - off):
        ell(c, -80 + bx, -50, 95, 70, 0.4); fill(c, "#66BB6A"); ell(c, 90 + bx, 70, 70, 95, -0.3); fill(c, "#66BB6A")
    c.restore()
def i_rocket(c, T, acc):
    c.save(); c.translate(0, 10*math.sin(T*6)); c.rotate(0.5)
    c.move_to(0, -200); c.curve_to(90, -120, 80, 80, 60, 120); c.line_to(-60, 120); c.curve_to(-80, 80, -90, -120, 0, -200); fill(c, "#ECEFF1")
    c.arc(0, -60, 36, 0, 2*math.pi); fill(c, "#4FC3F7")
    c.move_to(-60, 60); c.line_to(-120, 150); c.line_to(-55, 120); fill(c, "#E53935")
    c.move_to(60, 60); c.line_to(120, 150); c.line_to(55, 120); fill(c, "#E53935")
    fl = 1 + 0.25*math.sin(T*20)
    c.move_to(-40, 125); c.curve_to(-30, 125 + 120*fl, 30, 125 + 120*fl, 40, 125); fill(c, "#FFB300")
    c.restore()
def i_book(c, T, acc):
    c.move_to(0, -120); c.curve_to(-80, -160, -180, -150, -220, -120); c.line_to(-220, 160); c.curve_to(-180, 130, -80, 120, 0, 160); fill(c, "#FFF8E1")
    c.move_to(0, -120); c.curve_to(80, -160, 180, -150, 220, -120); c.line_to(220, 160); c.curve_to(180, 130, 80, 120, 0, 160); fill(c, "#FFECB3")
    for k in range(5):
        y = -80 + k*45; c.move_to(-190, y); c.line_to(-30, y + 8); stroke(c, "#BCAAA4", 5); c.move_to(30, y + 8); c.line_to(190, y); stroke(c, "#BCAAA4", 5)
    c.move_to(0, -120); c.line_to(0, 160); stroke(c, "#8D6E63", 6)
def i_trophy(c, T, acc):
    c.move_to(-130, -170); c.line_to(130, -170); c.curve_to(130, 40, 60, 80, 0, 80); c.curve_to(-60, 80, -130, 40, -130, -170); fill(c, "#FFC107")
    for s in (-1, 1): c.arc(s*150, -100, 50, 0, 2*math.pi); stroke(c, "#FFC107", 18)
    c.rectangle(-22, 80, 44, 70); fill(c, "#FFA000"); rrect(c, -100, 150, 200, 50, 10); fill(c, "#6D4C41")
    ell(c, -60, -110, 20, 50, 0.2); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
def i_bulb(c, T, acc):
    glow(c, 0, -40, 260, "#FFF59D", 0.35 + 0.15*math.sin(T*4))
    c.arc(0, -40, 150, 0, 2*math.pi); fill(c, "#FFF59D")
    rrect(c, -70, 100, 140, 90, 18); fill(c, "#90A4AE")
    for k in range(3): c.move_to(-70, 120 + k*25); c.line_to(70, 120 + k*25); stroke(c, "#607D8B", 5)
def i_star(c, T, acc):
    c.save(); c.rotate(T*0.4); c.move_to(0, -200)
    for k in range(1, 10): r = 200 if k % 2 == 0 else 85; a = -math.pi/2 + k*math.pi/5; c.line_to(r*math.cos(a), r*math.sin(a))
    c.close_path(); fill(c, "#FFD54F"); c.restore()
def i_heart(c, T, acc):
    s = 1 + 0.06*math.sin(T*6); c.save(); c.scale(s, s)
    c.move_to(0, 170); c.curve_to(-260, 0, -160, -210, 0, -90); c.curve_to(160, -210, 260, 0, 0, 170); fill(c, "#E53935"); c.restore()
def i_flower(c, T, acc):
    for (x, y) in ((-110, 30), (0, -40), (110, 30)):
        c.move_to(x, y); c.line_to(0, 220); stroke(c, "#388E3C", 12)
        c.arc(x, y, 70, 0, 2*math.pi); fill(c, "#E53935"); c.arc(x + 10, y - 10, 38, 0, 2*math.pi); fill(c, "#B71C1C")
def i_building(c, T, acc):
    c.move_to(-200, 220); c.line_to(-200, -20); c.curve_to(-200, -260, 200, -260, 200, -20); c.line_to(200, 220); c.close_path(); fill(c, "#8D6E63")
    for k in range(4): rrect(c, -150 + k*80, 40, 50, 110, 25); fill(c, "#FFB74D", 0.7 + 0.3*math.sin(T*3 + k))
def i_plane(c, T, acc):
    c.save(); c.translate(30*math.sin(T*1.5), 0); c.rotate(-0.3)
    ell(c, 0, 0, 220, 40); fill(c, "#ECEFF1"); c.move_to(-30, 0); c.line_to(-110, -160); c.line_to(-50, -160); c.line_to(60, 0); fill(c, "#B0BEC5")
    c.move_to(-30, 0); c.line_to(-110, 160); c.line_to(-50, 160); c.line_to(60, 0); fill(c, "#B0BEC5")
    c.move_to(-200, 0); c.line_to(-240, -90); c.line_to(-190, -90); c.line_to(-150, 0); fill(c, "#B0BEC5")
    for k in range(5): c.arc(60 + k*-40, -8, 9, 0, 2*math.pi); fill(c, "#4FC3F7")
    c.restore()
def i_film(c, T, acc):
    rrect(c, -210, -150, 420, 300, 20); fill(c, "#263238")
    for k in range(7):
        rrect(c, -190 + k*58, -135, 30, 22, 4); fill(c, "#ECEFF1"); rrect(c, -190 + k*58, 113, 30, 22, 4); fill(c, "#ECEFF1")
    rrect(c, -170, -95, 340, 190, 10); fill(c, acc, 0.85)
    c.move_to(-30, -50); c.line_to(50, 0); c.line_to(-30, 50); fill(c, "#FFFFFF")
def i_atom(c, T, acc):
    for k in range(3):
        c.save(); c.rotate(k*math.pi/3 + T*0.3); ell(c, 0, 0, 210, 70); c.restore(); stroke(c, acc, 8)
    c.arc(0, 0, 36, 0, 2*math.pi); fill(c, "#FF7043")
    for k in range(3):
        a = T*2 + k*2.1; c.save(); c.rotate(k*math.pi/3 + T*0.3); c.arc(210*math.cos(a), 70*math.sin(a), 14, 0, 2*math.pi); fill(c, "#FFFFFF"); c.restore()
def i_ball(c, T, acc):
    c.save(); c.translate(0, -abs(math.sin(T*3))*80); c.arc(0, 0, 160, 0, 2*math.pi); fill(c, "#FFFFFF")
    c.arc(0, 0, 160, 0, 2*math.pi); stroke(c, "#263238", 8)
    for a in range(5):
        x, y = 95*math.cos(a*1.2566 - 1.57), 95*math.sin(a*1.2566 - 1.57); c.arc(x, y, 34, 0, 2*math.pi); fill(c, "#263238")
    c.arc(0, 0, 40, 0, 2*math.pi); fill(c, "#263238"); c.restore()
def i_crown(c, T, acc):
    c.move_to(-200, 120); c.line_to(-200, -100); c.line_to(-100, 0); c.line_to(0, -150); c.line_to(100, 0); c.line_to(200, -100); c.line_to(200, 120); c.close_path(); fill(c, "#FFC107")
    for x, col in ((-110, "#E53935"), (0, "#1E88E5"), (110, "#43A047")): c.arc(x, 60, 26, 0, 2*math.pi); fill(c, col)
def i_paw(c, T, acc):
    ell(c, 0, 60, 110, 95); fill(c, "#6D4C41")
    for (x, y) in ((-130, -60), (-50, -140), (50, -140), (130, -60)): ell(c, x, y, 45, 55); fill(c, "#6D4C41")
def i_cake(c, T, acc):
    rrect(c, -190, 0, 380, 180, 30); fill(c, "#F8BBD0"); rrect(c, -190, 0, 380, 50, 25); fill(c, "#FFFFFF")
    for k in range(3):
        x = -100 + k*100; c.rectangle(x - 10, -110, 20, 110); fill(c, "#90CAF9")
        c.save(); c.translate(x, -125); c.scale(1, 1 + 0.15*math.sin(T*12 + k)); ell(c, 0, -15, 13, 26); fill(c, "#FFB300"); c.restore()
def i_flag(c, T, acc, colors=("#111111", "#BB0000", "#006600")):
    c.rectangle(-230, -200, 16, 420); fill(c, "#6D4C41")
    h = 280/len(colors); y = -190
    for col in colors:
        c.move_to(-214, y)
        for x in range(-214, 231, 20): c.line_to(x, y + 10*math.sin(x/60 + T*4))
        for x in range(230, -215, -20): c.line_to(x, y + h + 10*math.sin(x/60 + T*4))
        c.close_path(); fill(c, col); y += h
def i_calendar(c, T, acc, day="12", month="DEC"):
    rrect(c, -190, -200, 380, 400, 36); fill(c, "#FFFFFF")
    rrect(c, -190, -200, 380, 120, 36); fill(c, "#E53935"); c.rectangle(-190, -110, 380, 30); fill(c, "#E53935")
    text(c, month, 0, -118, 64, "#FFFFFF"); text(c, day, 0, 150, 230, "#37474F")

ICONS = {"radio": i_radio, "music": i_music, "mic": i_mic, "globe": i_globe, "rocket": i_rocket, "book": i_book,
         "trophy": i_trophy, "bulb": i_bulb, "star": i_star, "heart": i_heart, "flower": i_flower, "building": i_building,
         "plane": i_plane, "film": i_film, "atom": i_atom, "ball": i_ball, "crown": i_crown, "paw": i_paw, "cake": i_cake,
         "flag": i_flag, "calendar": i_calendar}

def draw_icon(c, name, x, y, scale, T, acc="#4FC3F7", p=None):
    p = p or {}
    c.save(); c.translate(x, y); c.scale(scale, scale)
    fn = ICONS.get(name, i_star)
    if name == "flag": fn(c, T, acc, tuple(p.get("flag_colors", ("#111111", "#BB0000", "#006600"))))
    elif name == "calendar": fn(c, T, acc, p.get("day", "12"), p.get("month", "DEC"))
    else: fn(c, T, acc)
    c.restore()

# ---------------- templates ----------------
def t_calendar(c, u, T, p):
    bg(c, p.get("palette", "sunset"))
    rng = np.random.default_rng(4)
    for i in range(60):
        x = rng.uniform(0, W); sp = rng.uniform(180, 380); y = (rng.uniform(-400, H) + u*sp) % (H + 200) - 100
        c.save(); c.translate(x, y); c.rotate(u*rng.uniform(-3, 3)); c.rectangle(-10, -6, 20, 12)
        fill(c, rng.choice(["#FFFFFF", "#E53935", "#43A047", "#1E88E5", "#FDD835"]), 0.9); c.restore()
    s = pop(u/0.5)
    c.save(); c.translate(W/2, 880); c.scale(1.5*s, 1.5*s); c.rotate(-0.05 + 0.03*math.sin(T*2))
    i_calendar(c, T, None, p.get("day", "12"), p.get("month", "DEC")); c.restore()
    label(c, p.get("top", ""), 330, u, size=64)
    label(c, p.get("bottom", "5 things about today"), 1760, u, size=68)

def t_icon_hero(c, u, T, p):
    pal = p.get("palette", "night"); bg(c, pal); acc = PALETTES.get(pal, PALETTES["night"])[2]
    stars(c, T, 70, 1400)
    for k in range(12):   # slow rays
        a = T*0.15 + k*math.pi/6
        c.move_to(W/2, 870); c.line_to(W/2 + math.cos(a - 0.08)*900, 870 + math.sin(a - 0.08)*900); c.line_to(W/2 + math.cos(a + 0.08)*900, 870 + math.sin(a + 0.08)*900); c.close_path()
        c.set_source_rgba(*hexc(acc)[:3], 0.05); c.fill()
    glow(c, W/2, 870, 420, acc, 0.25)
    s = pop(u/0.5)
    draw_icon(c, p.get("icon", "star"), W/2, 870, 1.25*s, T, acc, p)
    label(c, p.get("top", ""), 330, u, col=acc, size=70, delay=0.1)
    label(c, p.get("mid", ""), 1330, u, size=60, delay=0.4)
    label(c, p.get("bottom", ""), 1770, u, size=56, delay=0.6)

def t_counter(c, u, T, p):
    pal = p.get("palette", "ocean"); bg(c, pal); acc = PALETTES.get(pal, PALETTES["night"])[2]
    glow(c, W/2, 760, 420, acc, 0.25)
    draw_icon(c, p.get("icon", "globe"), W/2, 740, 1.15*pop(u/0.5), T, acc, p)
    k = ease((u - 0.3)/1.6); val = int(float(p.get("number", 100))*k)
    s = p.get("prefix", "") + (f"{val:,}" if p.get("commas", True) else str(val)) + p.get("suffix", "")
    text(c, s, W/2, 1290, 160, acc, min(1, (u - 0.3)*3))
    label(c, p.get("top", ""), 320, u, size=60, delay=0.1)
    label(c, p.get("mid", ""), 1380, u, size=54, delay=0.6)
    label(c, p.get("bottom", ""), 1770, u, size=52, delay=0.9)

def t_travel_arc(c, u, T, p):
    bg(c, p.get("palette", "night")); acc = PALETTES.get(p.get("palette", "night"), PALETTES["night"])[2]
    stars(c, T)
    g = cairo.LinearGradient(0, 1050, 0, H); g.add_color_stop_rgb(0, 0.08, 0.28, 0.45); g.add_color_stop_rgb(1, 0.02, 0.1, 0.2)
    c.rectangle(0, 1050, W, H - 1050); c.set_source(g); c.fill()
    for i in range(14):
        y = 1080 + i*60; off = (T*40 + i*37) % 160
        for x in range(-160, W + 160, 160):
            c.move_to(x + off, y); c.curve_to(x + off + 40, y - 10, x + off + 80, y + 10, x + off + 120, y)
        stroke(c, "#FFFFFF", 4, 0.08)
    for side in (0, 1):
        x0 = 0 if side == 0 else W
        c.move_to(x0, 1050); c.curve_to(abs(x0 - 120), 990, abs(x0 - 220), 1000, abs(x0 - 260), 1050); c.line_to(abs(x0 - 260), 1300); c.line_to(x0, 1300); c.close_path(); fill(c, "#2E4A2E")
    draw_icon(c, p.get("icon_from", "radio"), 150, 850, 0.6, T, acc, p)
    draw_icon(c, p.get("icon_to", "radio"), W - 150, 850, 0.6, T, acc, p)
    for i in range(3):
        q = ((u*0.55 + i/3) % 1)
        x = (W - 150) - q*(W - 300); y = 700 - math.sin(q*math.pi)*280
        glow(c, x, y, 70, acc, 0.6*(1 - abs(q - 0.5))); c.arc(x, y, 16, 0, 2*math.pi); fill(c, "#FFFFFF")
    text(c, p.get("to", ""), 170, 1380, 44, "#E3F2FD", ease(u/0.5), maxw=320)
    text(c, p.get("from", ""), W - 170, 1380, 44, "#E3F2FD", ease(u/0.5), maxw=320)
    label(c, p.get("top", ""), 330, u, col=acc, size=64, delay=0.1)
    label(c, p.get("bottom", ""), 1770, u, size=60, delay=0.5)

def t_celebration(c, u, T, p):
    bg(c, p.get("palette", "forest"))
    cols = p.get("colors", ["#FFD54F", "#E53935", "#4FC3F7"])
    rng = np.random.default_rng(9)
    for i in range(8):
        t0 = i*0.5; q = (u - t0) % 3.3
        if q < 0 or q > 1.6: continue
        cx, cy = rng.uniform(150, W - 150), rng.uniform(250, 950); col = cols[i % len(cols)]
        for k in range(24):
            a = k/24*2*math.pi; r = 40 + q*260
            c.arc(cx + math.cos(a)*r, cy + math.sin(a)*r + q*q*60, 7, 0, 2*math.pi); fill(c, col, max(0, 1 - q/1.6))
        glow(c, cx, cy, 120, col, 0.35*max(0, 1 - q/0.6))
    if p.get("icon"): draw_icon(c, p["icon"], W/2, 1150, 0.8*pop(u/0.5), T, cols[0], p)
    label(c, p.get("top", ""), 330, u, col=cols[0], size=70, delay=0.1)
    label(c, p.get("mid", ""), 1400, u, size=80, delay=0.3)
    label(c, p.get("bottom", ""), 1770, u, size=52, delay=0.6)

def t_then_now(c, u, T, p):
    pal = p.get("palette", "gold"); bg(c, pal); acc = PALETTES.get(pal, PALETTES["gold"])[2]
    then, now = int(p.get("then", 1900)), int(p.get("now", 2026))
    k = ease((u - 0.2)/1.8); yr = int(then + (now - then)*k)
    c.move_to(120, 1000); c.line_to(W - 120, 1000); stroke(c, "#FFFFFF", 8, 0.5)
    x = 120 + (W - 240)*k; c.arc(x, 1000, 26, 0, 2*math.pi); fill(c, acc)
    c.arc(120, 1000, 16, 0, 2*math.pi); fill(c, "#FFFFFF"); c.arc(W - 120, 1000, 16, 0, 2*math.pi); fill(c, "#FFFFFF")
    text(c, str(then), 170, 1080, 44, "#FFFFFF", maxw=240); text(c, str(now), W - 170, 1080, 44, "#FFFFFF", maxw=240)
    text(c, str(yr), W/2, 900, 200, acc)
    draw_icon(c, p.get("icon", "book"), W/2, 560, 0.75*pop(u/0.5), T, acc, p)
    label(c, p.get("top", ""), 300, u, size=60, delay=0.1)
    label(c, f"{now - then} years ago" if p.get("show_years_ago", True) else p.get("mid", ""), 1250, u, size=64, col=acc, delay=1.0)
    label(c, p.get("bottom", ""), 1770, u, size=52, delay=0.6)

TEMPLATES = {"calendar": t_calendar, "icon_hero": t_icon_hero, "counter": t_counter, "travel_arc": t_travel_arc,
             "celebration": t_celebration, "then_now": t_then_now}

def draw(scene, u, T):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(s)
    TEMPLATES.get(scene.get("template", "icon_hero"), t_icon_hero)(c, u, T, scene)
    s.flush()
    return np.ndarray((H, W, 4), np.uint8, buffer=s.get_data())[..., :3].copy()
