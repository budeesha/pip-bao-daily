/**
 * The show. Every frame is drawn from the time alone (HACK.frame(t)), so frames can be rendered in any order
 * and split across several computers. Words, times and mouth shapes come from timing.js (sound/make_sound.py).
 * URL options: w, h (size), aa=0, play=1 (preview), thing=<name> (inspect one thing), host=pip|bao
 */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, V = K.V, ease = K.ease, pop = K.pop, lerp = K.lerp, sin = Math.sin, S = window.PIP_SHOW;
  var q = new URLSearchParams(location.search), W = +(q.get('w') || 720), HT = +(q.get('h') || 1280);
  var out = document.getElementById('out'), ctx = out.getContext('2d'); out.width = W; out.height = HT;
  var gl = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: q.get('aa') !== '0', preserveDrawingBuffer: true, alpha: true });
  renderer.setSize(W, HT, false);
  var camera = new THREE.PerspectiveCamera(30, W / HT, 0.3, 60), skyScene = new THREE.Scene();
  window.GAME.VfxPost.init(renderer, skyScene, camera);
  function stage(sky, ground) {
    var s = new THREE.Scene(), sun = new THREE.DirectionalLight(0xFFECC8, 2.1), c = sun.shadow.camera; s.environment = skyScene.environment;
    sun.position.set(-3.4, 5.6, 5.2); sun.target.position.set(0, 0.8, 0); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    c.left = -2.9; c.right = 2.9; c.top = 3.1; c.bottom = -2.8; c.near = 1; c.far = 15; s.add(sun, sun.target, new THREE.HemisphereLight(sky, ground, 0.55)); return s;
  }

  // ---------- the plan: which picture is on screen when ----------
  var L = S.lines, CARDS = S.cards, SHOTS = [], WIPES = [], n = L.length;
  function other(w) { return w === 'pip' ? 'bao' : 'pip'; }
  L.forEach(function (l, i) {
    var next = L[i + 1], fresh = i && l.card !== L[i - 1].card, a = i ? l.at - (fresh ? 0.36 : 0.12) : 0, b = next ? next.at - (next.card !== l.card ? 0.36 : 0.12) : S.dur, d = b - a, scene = (CARDS[l.card] || {}).scene;
    function shot(kind, from, to, o) { var s = { kind: kind, a: from, b: to, line: i, card: l.card, host: l.who }; for (var k in o || {}) s[k] = o[k]; SHOTS.push(s); }
    if (fresh) WIPES.push({ at: a, card: l.card });
    if (i === 0) return shot('open', a, b);
    if (scene && l.who === 'pip' && d > 3.2) {
      var m = a + (fresh ? Math.min(2.7, d * 0.36) : 1.5), e = d > 8 ? b - 1.7 : b;
      shot(fresh ? 'desk' : 'single', a, m); if (scene.photo && e - m < 3.4) shot('photo', m, e); else if (scene.photo) { var late = scene.photo.when === 'last', mid = lerp(m, e, late ? 0.48 : 0.52); shot(late ? 'world' : 'photo', m, mid); shot(late ? 'photo' : 'world', mid, e); } else shot('world', m, e); if (e < b) shot('single', e, b, { host: 'bao', react: true }); return;
    }
    if (i === n - 2) return shot('both', a, b);
    shot(l.who === 'bao' && l.card && l.card % 3 === 0 ? 'both' : 'single', a, b);
  });
  function shotAt(t) { for (var i = SHOTS.length - 1; i > 0; i--) if (t >= SHOTS[i].a) return SHOTS[i]; return SHOTS[0]; }
  function mouth(who, t) { for (var i = 0; i < n; i++) if (L[i].who === who && t >= L[i].at && t < L[i].end) { var u = (t - L[i].at) * 30, k = Math.floor(u), v = L[i].mouth; return (v[k] || 0) + ((v[k + 1] || 0) - (v[k] || 0)) * (u - k); } return 0; }
  function during(t, a, b) { return ease(t, a - 0.12, a + 0.15) * (1 - ease(t, b - 0.05, b + 0.25)); }
  function talking(who, t) { return L.reduce(function (v, l) { return l.who === who ? Math.max(v, during(t, l.at, l.end)) : v; }, 0); }
  function clip(who, name, t) { return L.reduce(function (v, l) { return l.who === who && l.clip === name ? Math.max(v, during(t, l.at + 0.05, l.end + (name === 'yawn' ? 1 : 0.3))) : v; }, 0); }

  // ---------- studio ----------
  var room = stage(0xDCD6FF, 0xA8743C); room.add(H.studio());
  var pip = H.createHost('pip'), bao = H.createHost('bao'), HX = 0.66; [pip, bao].forEach(function (r, i) { r.group.position.set(i ? HX : -HX, 0.3, 0.02); r.group.rotation.y = i ? -0.2 : 0.2; r.group.floor = 0.3; room.add(r.group); });
  var onDesk = CARDS.map(function (c) { var s = c.scene; if (!s) return null; var name = s.template === 'calendar' ? 'calendar' : s.icon || s.icon_from || c.icon || 'star', o = H.thing(name, { month: s.month || S.month, day: s.day || S.day, flag_colors: s.flag_colors, flag_widths: s.flag_widths }); o.group.position.set(0, H.TABLE_Y, 1.0); o.group.visible = false; room.add(o.group); return o; });
  function life(t) { // what both hosts do at time t, in every studio shot
    var wake = L[1] ? L[1].at - 0.25 : 0, tb = talking('bao', t), tp = talking('pip', t), wow = clip('bao', 'surprised', t), yawn = clip('bao', 'yawn', t), wave = clip('pip', 'wave', t), last = L[n - 1];
    var sip = 0; SHOTS.forEach(function (s) { if (s.react) sip = Math.max(sip, during(t, s.a + 0.1, s.b - 0.3)); if (s.kind === 'desk' && s.card % 2 === 0) sip = Math.max(sip, during(t, s.a + 0.5, s.b - 0.4)); });
    var hello = L.reduce(function (v, l, i) { return i && l.who === 'pip' && l.card && l.card !== L[i - 1].card ? Math.max(v, during(t, l.at, l.at + 0.55)) : v; }, 0);
    pip.pose({ t: t, talk: tp * (1 - wave), open: mouth('pip', t), look: 0.55 * tb + 0.25 * (1 - tp), cheer: Math.max(hello * 0.8, wave * 0.35), wave: wave, wow: 0.4 * wow, point: during(t, 0, 0.01) });
    bao.pose({ t: t, talk: tb * (1 - yawn), open: mouth('bao', t), look: -0.5 * tp * (1 - sip), sleep: Math.max(1 - ease(t, wake, wake + 0.3), last ? ease(t, last.end + 0.55, last.end + 1) : 0), wow: wow, yawn: yawn * (1 - 0.6 * mouth('bao', t)), sip: sip * (1 - tb) });
  }
  function see(p, l) { camera.position.set(p[0], p[1], p[2]); camera.lookAt(l[0], l[1], l[2]); }
  function studio(s, t) {
    life(t); var u = t - s.a, k = ease(u, 0, s.b - s.a), i = s.host === 'pip' ? -1 : 1;
    var tease = S.hook && s.kind === 'open'; // the opening already shows the first fact's object
    onDesk.forEach(function (o, c) { if (!o) return; o.group.visible = c === (tease ? 1 : s.card) && c > 0 && s.kind !== 'single'; if (o.group.visible) { var g = tease ? 1.05 : pop(t, L.filter(function (l) { return l.card === c; })[0].at + 0.25, 0.5); o.group.scale.setScalar(Math.max(1e-3, 0.56 * g)); o.tick(t); } });
    if (s.kind === 'open') { // Bao sleeps, Pip jumps up from behind the desk
      var at = S.hook ? -0.12 : 0.3, up = pop(t, at, 0.45), o = ease(t, 0.12, 0.8); pip.group.position.y += (up - 1) * 1.7; pip.group.visible = t > at;
      if (S.hook) return see([lerp(0.3, 0, o), 2.75, lerp(8.5, 9.4 - 0.2 * u, o)], [0, 1.72, 0]); // everything is readable from the first picture
      return see([lerp(0.75, 0, o), lerp(1.95, 2.75, o), lerp(4.7, 9.4 - 0.2 * u, o)], [lerp(HX, 0, o), lerp(1.42, 1.62, o), 0]);
    }
    pip.group.visible = true;
    if (s.kind === 'single') return see([i * (HX * 0.55 - 0.1 * k), 1.95, 5.75 - 0.35 * k], [i * (HX + 0.02), 1.56, 0]);
    if (s.kind === 'desk') return see([lerp(-0.35, 0.25, k), 2.7, 9.3 - 0.8 * k], [0, lerp(1.66, 1.56, k), 0]);
    return see([0.25 - 0.4 * k, 2.75, 9.3 - 0.3 * k], [0, 1.62, 0]);
  }

  // ---------- islands ----------
  var sky = stage(0xE6F0FF, 0x9FBF7A), guide = H.createHost('pip'), worlds = {}; guide.group.scale.multiplyScalar(0.72); sky.add(guide.group);
  function world(c, photo) { if (!worlds[c]) { var f = CARDS[parseInt(c, 10)]; worlds[c] = H.world(photo ? { scene: { template: 'photo', palette: f.scene.palette, photo: f.scene.photo } } : f, S); sky.add(worlds[c].group); } return worlds[c]; }
  function islands(s, t) {
    var ph = s.kind === 'photo', id = s.card + (ph ? 'p' : ''), w = world(id, ph), u = t - s.a, k = u / Math.max(4, s.b - s.a), trip = w.template === 'travel_arc'; for (var c in worlds) worlds[c].group.visible = c === id; w.update(u, t);
    guide.group.scale.set(1.2, 1.16, 1.2).multiplyScalar(trip ? 0.6 : 0.72); guide.group.position.set(w.pipAt[0], 0, w.pipAt[2]); guide.group.floor = 0; guide.group.rotation.y = trip ? 0.1 : 0.28;
    guide.pose({ t: t, talk: talking('pip', t) * 0.8, open: mouth('pip', t), look: 0.3, point: 0.75, cheer: during(u, 0, 0.45) });
    if (ph) { var m = w.pipAt[0] > 0 ? -1 : 1; guide.group.scale.set(1.2 * m, 1.16, 1.2).multiplyScalar(0.5); guide.group.rotation.y = 0.3 * m; see([lerp(-0.5, 0.4, k) * m, 1.5, 9.6 - 0.5 * k], [0, 0.86, 0]); return w; }
    var a = trip ? lerp(-0.06, 0.05, k) : lerp(-0.2, 0.16, k); see([sin(a) * 9.6, lerp(2.5, 2.9, k), Math.cos(a) * (9.9 - 0.7 * k)], trip ? [0, 0.3, 0] : [0, w.template === 'icon_hero' || w.template === 'calendar' ? 0.8 : 0.5, 0]);
    return w;
  }

  // ---------- words ----------
  var FONT = '"Poppins","Trebuchet MS","DejaVu Sans",sans-serif', BROWN = '#4A2B12';
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function font(size) { ctx.font = '800 ' + size + 'px ' + FONT; }
  /** Text on a coloured label, or big outlined letters when fill is null. */
  function label(lines, x, cy, size, s, fill, ink, max) {
    if (s <= 0.01) return; ctx.save(); ctx.translate(x, cy); ctx.scale(s, s); font(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var w = Math.max.apply(null, lines.map(function (l) { return ctx.measureText(l).width; })), k = Math.min(1, (max || 610) / w), lh = size * 1.18, bw = w * k + size * 1.1, bh = (lines.length * lh) * k + size * 0.62;
    if (fill) { ctx.shadowColor = 'rgba(40,20,5,.35)'; ctx.shadowBlur = 16 * W / 720; ctx.shadowOffsetY = 6 * W / 720; rr(-bw / 2, -bh / 2, bw, bh, Math.min(28, bh / 2)); ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = size > 34 ? 5 : 4; ctx.strokeStyle = BROWN; ctx.stroke(); }
    ctx.scale(k, k); lines.forEach(function (l, i) { var y = (i - (lines.length - 1) / 2) * lh + size * 0.04; if (!fill) { ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.24; ctx.strokeStyle = BROWN; ctx.strokeText(l, 0, y); } ctx.fillStyle = ink; ctx.fillText(l, 0, y); }); ctx.restore();
  }
  function wrap(text, size, max) { font(size); var all = [], cur = ''; text.split(' ').forEach(function (w) { var x = (cur + ' ' + w).trim(); if (cur && ctx.measureText(x).width > max) { all.push(cur); cur = w; } else cur = x; }); all.push(cur); return all; }
  function where(v) { v = v.clone().project(camera); return [(v.x + 1) * 360, (1 - v.y) * 640]; }
  function number(p, u, len) { var k = ease(u, 0.3, Math.max(0.8, Math.min(1.9, len - 0.6))), v = Math.floor((+p.number || 0) * k + 1e-6); return (p.prefix || '') + (p.commas === false ? v : v.toLocaleString('en-US')) + (p.suffix || ''); }

  function words(t, s, w) {
    ctx.save(); ctx.scale(W / 720, HT / 1280);
    var c = CARDS[s.card] || {}, p = c.scene || {}, first = L.filter(function (l) { return l.card === s.card; })[0], u = t - s.a, i;
    // Show name
    ctx.save(); font(25); var sw = ctx.measureText(S.show).width; rr(360 - sw / 2 - 36, 30, sw + 60, 46, 23); ctx.fillStyle = 'rgba(40,24,60,.55)'; ctx.fill(); ctx.beginPath(); ctx.arc(360 - sw / 2 - 14, 53, 7, 0, 7); ctx.fillStyle = Math.floor(t * 2) % 2 ? '#FF4F5E' : '#FF9AA2'; ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.fillText(S.show, 360 - sw / 2 + 4, 55); ctx.restore();
    if (s.kind === 'photo') {
      var ph = p.photo; label([ph.caption], 360, 140, 60, pop(u, 0.1), null, '#FFD93B', 640);
      if (ph.credit) label(['Photo: ' + ph.credit], 360, 934, 22, ease(u, 0.2, 0.5), 'rgba(40,24,60,.6)', '#FFFFFF', 600);
    } else if (s.kind === 'world') {
      label([p.top || (w.template === 'calendar' ? S.title[1] : c.title)], 360, 142, 64, pop(u, 0.12), null, '#FFD93B', 640);
      if (p.bottom) label(wrap(p.bottom, 34, 560), 360, 228, 34, pop(u, 0.45), '#FFFDF6', '#3B2413', 600);
      if (w.template === 'counter') { label([number(p, u, s.b - s.a)], 360, 850, 124, pop(u, 0.25), null, '#FFD93B', 620); label([p.mid || ''], 360, 936, 38, pop(u, 0.6), null, '#FFFFFF', 640); }
      else if (w.template === 'then_now') { var k = ease(u, 0.2, Math.max(0.8, Math.min(2, s.b - s.a - 0.6))), y = Math.round(lerp(+p.now, +p.then, k)); label([String(y)], 360, 850, 124, pop(u, 0.15), null, '#FFD93B'); label([p.show_years_ago === false ? p.mid || '' : (p.now - p.then) + ' years ago'], 360, 936, 38, pop(u, 1.2), null, '#FFFFFF', 640); }
      else if (w.template === 'travel_arc') { [[p.to, V(-0.92, -0.62, 0.9)], [p.from, V(0.95, -0.55, -1.9)]].forEach(function (q) { var a = where(q[1]); label([q[0] || ''], Math.max(130, Math.min(590, a[0])), Math.min(925, a[1]), 32, pop(u, 0.3), '#1FA6A0', '#FFFFFF', 230); }); }
      else if (p.mid) label([p.mid], 360, 890, 84, pop(u, 0.4), null, '#FFFFFF', 600);
    } else if (s.kind === 'open' || s.line === 1) { label(S.title, 360, 188, 84, pop(t, -1) * (1 + 0.02 * sin(t * 5)), null, '#FFD93B', 660); if (S.hook) label([S.month + ' ' + S.day + '  ·  5 THINGS'], 360, 188 + S.title.length * 50 + 34, 30, 1, '#FF7043', '#FFFFFF'); if (t < L[1].at) for (i = 0; i < 3; i++) { var z = (t * 0.7 + i / 3) % 1, a = where(V(HX - 0.05 + z * 0.35, 2.2 + z * 0.5, 0.2)); if (S.hook && a[1] < 390) continue; ctx.globalAlpha = sin(z * Math.PI); label(['z'], a[0], a[1], 34 + z * 44, 1, null, '#FFFFFF'); ctx.globalAlpha = 1; } }
    else if (s.card === CARDS.length - 1) { var end = wrap(c.title.toUpperCase(), 60, 640), many = end.length > 2; if (many) end = wrap(c.title.toUpperCase(), 50, 660); label(end, 360, many ? 164 : 170, many ? 50 : 60, pop(t, first.at, 0.4), null, '#FFD93B', 660); }
    else if (s.card && c.title) {
      var g = pop(t, first.at - 0.05, 0.4), lines = wrap(c.title, 42, 540); if (c.n) label([c.n + '  ·  ' + c.year], 360, 118, 36, g, c.color, '#FFFFFF'); label(lines, 360, (c.n ? 172 : 128) + lines.length * 25, 42, pop(t, first.at + 0.08, 0.4), '#FFFDF6', '#3B2413', 600);
    }
    // What they say
    for (i = 0; i < n; i++) { var l = L[i], stop = Math.min(l.end + 0.25, L[i + 1] ? L[i + 1].at - 0.12 : 1e9); if (t < l.at - 0.05 || t > stop) continue; var part = l.chunks[0]; l.chunks.forEach(function (x) { if (t >= x[0]) part = x; }); label([part[1]], 360, 1062, 58, 0.86 + 0.14 * pop(t, part[0] - 0.04, 0.22), null, '#FFFFFF', 630); label([l.who.toUpperCase()], 360, 1000, 24, 1, l.who === 'pip' ? '#FFC93C' : '#5CC8F0', '#3B2413'); }
    WIPES.forEach(function (x) { wipe(t - x.at, CARDS[x.card] || {}); }); ctx.restore();
  }
  /** Coloured panel with the fact's number, sweeping across before each fact. */
  function wipe(d, c) {
    if (Math.abs(d) > 0.45) return; var u = (d + 0.45) / 0.9, l = 800 - 880 * ease(u, 0, 0.36), r = 800 - 880 * ease(u, 0.64, 1);
    ctx.save(); ctx.beginPath(); ctx.moveTo(l + 80, 0); ctx.lineTo(r + 80, 0); ctx.lineTo(r - 80, 1280); ctx.lineTo(l - 80, 1280); ctx.closePath(); ctx.fillStyle = c.color || '#FF7043'; ctx.fill(); ctx.clip();
    if (c.n) { label([c.n], 360, 520, 300, 1, null, '#FFD93B'); label([c.year], 360, 790, 84, 1, null, '#FFFFFF'); } else label([c.year || ''], 360, 620, 110, 1, null, '#FFFFFF'); ctx.restore();
  }

  function paintSky(c) { var g = ctx.createLinearGradient(0, 0, 0, HT); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HT); }
  renderer.setClearColor(0x000000, 0);
  var look = q.get('thing') || q.get('host');
  if (look) { // inspect: six things or poses in one picture
    var list = look.split(','), box = stage(0xE6F0FF, 0x9FBF7A), items = list.map(function (nm) { if (nm === 'pip' || nm === 'bao') { var h = H.createHost(nm); box.add(h.group); return { group: h.group, tick: function (t) { h.pose({ t: t }); } }; } var o = H.thing(nm, { month: S.month, day: S.day }); box.add(o.group); return o; });
    H.duration = 4; H.frame = function (t) { paintSky(['#5FB3DC', '#E6F7FF']); items.forEach(function (o, i) { o.group.position.x = (i % 3 - 1) * 1.25; o.group.position.y = 3.6 - Math.floor(i / 3) * 1.45; o.tick(t); }); see([0, 2.5, 14.5], [0, 1.6, 0]); renderer.render(box, camera); ctx.drawImage(gl, 0, 0, W, HT); };
  } else {
    H.duration = S.dur;
    H.frame = function (t) { var s = shotAt(t), w = null; if (s.kind === 'world' || s.kind === 'photo') { w = islands(s, t); paintSky(w.sky); renderer.render(sky, camera); } else { studio(s, t); renderer.render(room, camera); } ctx.drawImage(gl, 0, 0, W, HT); words(t, s, w); };
  }
  H.shots = SHOTS;
  H.jpeg = function (t) { H.frame(t); return out.toDataURL('image/jpeg', 0.93); };
  H.info = function () { var g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return { gpu: x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?', calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, seconds: H.duration }; };
  // Photos must be ready before the first frame. A missing photo stops the render.
  Promise.all(CARDS.map(function (c) { var f = c.scene && c.scene.photo && c.scene.photo.file; if (!f) return; var im = new Image(); im.src = 'photos/' + f; H.photos[f] = im; return im.decode().catch(function () { throw Error('Photo not found: ' + f); }); })).then(function () { H.frame(0.5); H.ready = true;
  if (q.get('play') !== null) (function loop(ms) { H.frame(ms / 1000 % H.duration); requestAnimationFrame(loop); })(0); });
})();
