/** 3D things for the facts. HACK.thing(name, o) returns { group, tick(t) }: base at y = 0, about 1 tall, facing +Z. */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, mat = K.mat, mesh = K.mesh, V = K.V, sin = Math.sin, cos = Math.cos, PI = Math.PI, T = {};
  var FONT = '"Poppins","Trebuchet MS","DejaVu Sans",sans-serif';
  function ball(rx, ry, rz, m, x, y, z) { var b = mesh(new THREE.SphereGeometry(1, 32, 24), m, x, y, z); b.scale.set(rx, ry === undefined ? rx : ry, rz === undefined ? rx : rz); return b; }
  function box(w, h, d, m, x, y, z, r) { return mesh(K.roundBox(w, h, d, r), m, x, y, z); }
  function rod(a, b, r, m) { return mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(a[0], a[1], a[2]), V(b[0], b[1], b[2])), 1, r, 14), m); }
  function curve(pts, r, m) { return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(function (p) { return V(p[0], p[1], p[2]); })), 30, r, 14), m); }
  function glow(hex, k) { var c = new THREE.Color(hex).convertSRGBToLinear(); return new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k === undefined ? 0.6 : k }); }
  /** Thick rounded shape from a 2D outline. */
  function slab(shape, depth, m, bevel) { bevel = bevel || 0.03; var g = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 20 }); g.translate(0, 0, -depth / 2); return mesh(g, m); }
  function paint(w, h, draw) { var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; draw(x, w, h); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; }
  function flat(tx, w, h) { var m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.7, envMapIntensity: 0.35 })); m.castShadow = false; return m; }
  function group() { var g = new THREE.Group(); g.add.apply(g, arguments); return g; }

  T.radio = function (g) {
    var steel = mat(0xF2F4F8, 'gloss'), red = mat(0xE5484D, 'gloss'), i, rings = [];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c, k, all) {
      var n = all[(k + 1) % 4]; g.add(rod([c[0] * 0.24, 0, c[1] * 0.24], [c[0] * 0.03, 0.84, c[1] * 0.03], 0.02, steel));
      for (i = 0; i < 4; i++) { var y = 0.05 + i * 0.19, a = 0.24 - 0.25 * y, b = 0.24 - 0.25 * (y + 0.19); g.add(rod([c[0] * a, y, c[1] * a], [n[0] * b, y + 0.19, n[1] * b], 0.012, i % 2 ? red : steel), rod([c[0] * a, y, c[1] * a], [n[0] * a, y, n[1] * a], 0.013, red)); }
    });
    g.add(box(0.62, 0.05, 0.62, mat(0x8C93A5), 0, 0.02, 0), ball(0.062, 0.062, 0.062, glow(0xFF5A5A, 0.9), 0, 0.89, 0));
    for (i = 0; i < 3; i++) { var m = new THREE.MeshBasicMaterial({ color: 0xFFE066, transparent: true, depthWrite: false, toneMapped: false }), r = new THREE.Group(); [0, PI].forEach(function (a) { var w = mesh(new THREE.TorusGeometry(1, 0.055, 8, 24, 1.5), m); w.rotation.z = a - 0.75; w.castShadow = false; r.add(w); }); r.position.y = 0.89; g.add(r); rings.push(r); }
    return function (t) { rings.forEach(function (r, k) { var u = (t * 0.8 + k / 3) % 1; r.scale.setScalar(0.1 + u * 0.42); r.children[0].material.opacity = Math.min(1, u * 6) * (1 - u); }); };
  };
  T.music = function (g) {
    function note(m, two) { var n = new THREE.Group(), h; [0].concat(two ? [0.34] : []).forEach(function (x) { h = ball(0.12, 0.088, 0.075, m, x, 0.09, 0); h.rotation.z = 0.35; n.add(h, box(0.045, 0.62, 0.05, m, x + 0.095, 0.4, 0, 0.02)); }); var top = two ? box(0.39, 0.12, 0.06, m, 0.265, 0.7, 0, 0.025) : curve([[0.095, 0.7, 0], [0.2, 0.6, 0], [0.27, 0.45, 0], [0.22, 0.33, 0]], 0.035, m); n.add(top); return n; }
    var a = note(mat(0xFF5E8A, 'gloss'), true), b = note(mat(0xFFC93C, 'gloss')); a.position.x = -0.4; b.position.set(0.32, 0.1, 0.05); g.add(a, b);
    return function (t) { a.position.y = 0.08 + sin(t * 4) * 0.06; b.position.y = 0.16 + sin(t * 4 + 1.6) * 0.07; a.rotation.z = sin(t * 2) * 0.1; b.rotation.z = -sin(t * 2.3) * 0.12; };
  };
  T.mic = function (g) { // old-time singer's microphone
    var chrome = mat(0xDDE2EA, 'metal'), dark = mat(0x31303A, 'gloss'), i, head = new THREE.Group();
    g.add(mesh(K.lathe([[0, 0], [0.2, 0], [0.2, 0.03], [0.05, 0.07], [0, 0.07]], 34), dark), mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.32, 14), chrome, 0, 0.2, 0));
    head.add(box(0.34, 0.52, 0.24, chrome, 0, 0, 0, 0.115)); for (i = 0; i < 5; i++) head.add(box(0.036, 0.4, 0.05, dark, (i - 2) * 0.058, 0.01, 0.106, 0.016)); head.add(box(0.37, 0.07, 0.27, mat(0xE5A832, 'metal'), 0, -0.02, 0, 0.03));
    head.position.y = 0.64; head.rotation.x = -0.12; g.add(head); return function (t) { head.rotation.z = sin(t * 2.4) * 0.07; };
  };
  var LAND = [[[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-62, 58], [-56, 51], [-70, 43], [-81, 31], [-81, 25], [-97, 27], [-95, 18], [-87, 21], [-83, 9], [-92, 15], [-106, 22], [-117, 33], [-124, 47], [-135, 58], [-160, 58]], [[-55, 60], [-30, 68], [-20, 80], [-60, 82], [-70, 76]], [[-79, 8], [-60, 9], [-50, 0], [-35, -7], [-40, -22], [-57, -38], [-68, -54], [-74, -48], [-71, -18], [-81, -4]], [[-17, 15], [-6, 35], [10, 37], [32, 31], [43, 11], [51, 11], [40, -5], [35, -24], [20, -35], [12, -17], [9, 4], [-8, 5]], [[-9, 37], [-9, 43], [-1, 44], [2, 51], [10, 55], [6, 60], [15, 69], [30, 70], [60, 68], [75, 73], [110, 74], [140, 72], [178, 68], [160, 60], [142, 54], [130, 42], [122, 38], [121, 28], [108, 20], [105, 9], [100, 13], [94, 18], [80, 8], [72, 20], [60, 25], [52, 13], [43, 14], [35, 29], [36, 36], [27, 37], [23, 36], [18, 41], [14, 38], [8, 44]], [[-6, 50], [1, 51], [-2, 58], [-6, 57]], [[114, -22], [130, -12], [142, -11], [153, -27], [145, -39], [130, -32], [115, -34]], [[95, 5], [106, -6], [118, 4], [140, -3], [146, -9], [120, -9], [104, -7]], [[-180, -72], [-90, -70], [0, -70], [90, -66], [180, -72], [180, -90], [-180, -90]], [[130, 32], [140, 36], [145, 44], [138, 38]], [[44, -14], [50, -16], [46, -25]]];
  T.globe = function (g) {
    var tx = paint(1024, 512, function (x) { x.fillStyle = '#3FA9E8'; x.fillRect(0, 0, 1024, 512); x.lineJoin = 'round'; LAND.forEach(function (l, k) { x.beginPath(); l.forEach(function (p) { x.lineTo((p[0] + 180) / 360 * 1024, (90 - p[1]) / 180 * 512); }); x.closePath(); x.strokeStyle = x.fillStyle = k === 8 ? '#F4FAFF' : '#6CC24A'; x.lineWidth = 9; x.stroke(); x.fill(); }); });
    var m = mat(0xFFFFFF, 'gloss').clone(); m.map = tx; m.envMapIntensity = 0.3; var s = ball(0.42, 0.42, 0.42, m), tilt = group(s), gold = mat(0xE5A832, 'metal');
    tilt.position.y = 0.56; tilt.rotation.z = -0.3; var a = mesh(new THREE.TorusGeometry(0.47, 0.022, 12, 50, PI), gold); a.rotation.z = -PI / 2; tilt.add(a);
    g.add(tilt, mesh(K.lathe([[0, 0], [0.24, 0], [0.24, 0.035], [0.06, 0.07], [0.04, 0.12], [0, 0.12]], 34), gold)); return function (t) { s.rotation.y = -1.2 + t * 0.55; };
  };
  T.rocket = function (g) {
    var r = new THREE.Group(), red = mat(0xE5484D, 'gloss'), i; r.add(mesh(K.lathe([[0.13, 0], [0.2, 0.18], [0.21, 0.4], [0.15, 0.6], [0.1, 0.68]], 36), mat(0xFDFDFF, 'gloss')), mesh(K.lathe([[0.117, 0.655], [0.07, 0.76], [0, 0.84]], 36), red));
    var ring = mesh(new THREE.TorusGeometry(0.075, 0.022, 12, 30), mat(0xE5A832, 'metal'), 0, 0.43, 0.2); r.add(ring, ball(0.07, 0.07, 0.03, mat(0x4CC3F0, 'gloss'), 0, 0.43, 0.195));
    for (i = 0; i < 3; i++) { var f = new THREE.Shape(); f.moveTo(0.15, 0.26); f.quadraticCurveTo(0.34, 0.14, 0.34, -0.08); f.quadraticCurveTo(0.25, 0.02, 0.13, 0.03); var w = group(slab(f, 0.03, red, 0.015)); w.rotation.y = i * PI * 2 / 3 + PI / 6 * 3; r.add(w); }
    var fire = group(mesh(new THREE.ConeGeometry(0.11, 0.34, 22), glow(0xFF9A2E, 0.9), 0, -0.16, 0), mesh(new THREE.ConeGeometry(0.06, 0.2, 18), glow(0xFFF0A0, 1), 0, -0.09, 0.06)); fire.children.forEach(function (c) { c.rotation.x = PI; }); r.add(fire); r.position.y = 0.3; r.rotation.z = -0.14; g.add(r);
    return function (t) { r.position.y = 0.32 + sin(t * 3) * 0.05; fire.scale.y = 1 + 0.25 * sin(t * 31) + 0.1 * sin(t * 47); };
  };
  T.book = function (g) {
    var b = new THREE.Group(); [-1, 1].forEach(function (s) { var p = new THREE.Group(), pg = box(0.46, 0.62, 0.07, mat(0xFFF6DF), s * 0.235, 0, 0.03, 0.03), i; p.add(box(0.5, 0.68, 0.035, mat(0x3E6FD0, 'gloss'), s * 0.245, 0, -0.02, 0.015), pg); for (i = 0; i < 5; i++) p.add(box(i === 4 ? 0.2 : 0.34, 0.022, 0.012, mat(0xB9A98C), s * 0.235 - (i === 4 ? 0.07 : 0), 0.2 - i * 0.095, 0.066, 0.005)); p.rotation.y = -s * 0.32; b.add(p); });
    b.position.set(0, 0.52, 0); b.rotation.x = -0.3; g.add(b); return function (t) { b.position.y = 0.5 + sin(t * 2.4) * 0.04; b.rotation.y = sin(t * 1.1) * 0.25; };
  };
  T.trophy = function (g) {
    var gold = mat(0xFFC02E, 'metal'), s; g.add(box(0.44, 0.16, 0.44, mat(0x6B3F2A, 'wood'), 0, 0.08, 0, 0.03), mesh(K.lathe([[0, 0.16], [0.15, 0.17], [0.05, 0.24], [0.045, 0.36], [0.17, 0.46], [0.26, 0.66], [0.28, 0.92], [0.25, 0.92], [0.2, 0.68], [0, 0.55]], 40), gold));
    [-1, 1].forEach(function (k) { var h = mesh(new THREE.TorusGeometry(0.13, 0.026, 12, 30), gold, k * 0.3, 0.72, 0); h.scale.y = 1.2; g.add(h); }); s = star(0.13, mat(0xFFF3C0, 'gloss')); s.position.set(0, 0.72, 0.25); s.rotation.x = -0.1; g.add(s); return function () {};
  };
  T.bulb = function (g) {
    var y = glow(0xFFE98A, 0.55), i; g.add(mesh(K.lathe([[0.13, 0.27], [0.16, 0.38], [0.29, 0.56], [0.29, 0.76], [0.18, 0.92], [0, 0.97]], 40), y)); for (i = 0; i < 3; i++) { var r = mesh(new THREE.TorusGeometry(0.115, 0.034, 12, 34), mat(0xAEB6C4, 'metal'), 0, 0.24 - i * 0.06, 0); r.rotation.x = PI / 2; g.add(r); } g.add(ball(0.075, 0.06, 0.075, mat(0x4A4A55), 0, 0.06, 0));
    var rays = new THREE.Group(); for (i = 0; i < 8; i++) { var q = box(0.045, 0.13, 0.045, glow(0xFFD23C, 0.8), 0, 0.46, 0, 0.02), w = group(q); w.rotation.z = i * PI / 4; if (i !== 4) rays.add(w); } rays.position.y = 0.64; g.add(rays); return function (t) { y.emissiveIntensity = 0.5 + 0.2 * sin(t * 5); rays.scale.setScalar(1 + 0.06 * sin(t * 5)); };
  };
  function star(r, m) { var s = new THREE.Shape(), i; for (i = 0; i < 10; i++) { var a = i * PI / 5 + PI / 2, k = i % 2 ? r * 0.5 : r; s[i ? 'lineTo' : 'moveTo'](cos(a) * k, sin(a) * k); } s.closePath(); return slab(s, r * 0.3, m, r * 0.13); }
  T.star = function (g) { var s = star(0.42, mat(0xFFCB2E, 'gloss')); s.position.y = 0.55; g.add(s); return function (t) { s.rotation.y = sin(t * 1.6) * 0.5; s.position.y = 0.55 + sin(t * 3) * 0.04; }; };
  T.heart = function (g) { var s = new THREE.Shape(); s.moveTo(0, -0.38); s.bezierCurveTo(-0.62, 0.02, -0.4, 0.5, 0, 0.2); s.bezierCurveTo(0.4, 0.5, 0.62, 0.02, 0, -0.38); var m = slab(s, 0.14, mat(0xF0425A, 'gloss'), 0.09); m.position.y = 0.52; g.add(m); return function (t) { m.scale.setScalar(1 + 0.07 * Math.pow(sin(t * 4), 6)); m.rotation.y = sin(t * 1.3) * 0.4; }; };
  T.flower = function (g) { // red roses in a pot
    var red = mat(0xE8354A), deep = mat(0xC01F38), green = mat(0x4FA64A), tops = [];
    g.add(mesh(K.lathe([[0, 0], [0.15, 0], [0.2, 0.24], [0.225, 0.25], [0.225, 0.31], [0.18, 0.31], [0, 0.28]], 34), mat(0xF2A65A)));
    [[-0.27, 0.68, 0.02], [0, 0.86, -0.03], [0.27, 0.7, 0.03], [-0.1, 0.62, 0.2], [0.14, 0.6, 0.2]].forEach(function (p) {
      g.add(curve([[0, 0.28, 0], [p[0] * 0.5, 0.45, p[2] * 0.5], p], 0.018, green)); var f = new THREE.Group(), i; f.add(ball(0.075, 0.085, 0.075, deep, 0, 0.03, 0)); for (i = 0; i < 8; i++) { var a = i * PI / 4 + (i % 2) * 0.2, q = ball(0.075, 0.075, 0.03, red, sin(a) * 0.08, i % 2 ? 0.02 : -0.01, cos(a) * 0.08); q.rotation.set(-0.35, a, 0, 'YXZ'); f.add(q); } f.position.set(p[0], p[1], p[2]); f.rotation.x = 0.55; g.add(f); tops.push(f);
      var l = ball(0.09, 0.02, 0.045, green, p[0] * 0.62, 0.5, p[2] * 0.6 + 0.03); l.rotation.z = p[0] > 0 ? 0.6 : -0.6; g.add(l);
    }); return function (t) { tops.forEach(function (f, i) { f.rotation.z = sin(t * 2 + i) * 0.12; }); };
  };
  T.building = function (g) { // town hall with columns and a dome
    var stone = mat(0xFBEBCB), roof = mat(0x3FA79C, 'gloss'), i; g.add(box(1.1, 0.07, 0.6, mat(0xE8CFA0), 0, 0.035, 0, 0.02), box(1, 0.07, 0.52, stone, 0, 0.1, 0, 0.02), box(0.92, 0.42, 0.36, stone, 0, 0.34, -0.04, 0.03), box(1, 0.08, 0.54, stone, 0, 0.58, 0, 0.02));
    for (i = 0; i < 6; i++) g.add(mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.42, 16), mat(0xFFFFFF), -0.41 + i * 0.164, 0.34, 0.2)); var tri = new THREE.Shape(); tri.moveTo(-0.44, 0); tri.lineTo(0.44, 0); tri.lineTo(0, 0.19); var p = slab(tri, 0.1, stone, 0.02); p.position.set(0, 0.64, 0.17); g.add(p, mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.14, 28), stone, 0, 0.7, -0.07), mesh(new THREE.SphereGeometry(0.2, 30, 16, 0, PI * 2, 0, PI / 2), roof, 0, 0.77, -0.07), ball(0.03, 0.05, 0.03, mat(0xFFC02E, 'metal'), 0, 1, -0.07), box(0.13, 0.26, 0.03, mat(0x8A5A34, 'wood'), 0, 0.27, 0.15, 0.012)); return function () {};
  };
  T.plane = function (g) {
    var p = new THREE.Group(), white = mat(0xFDFDFF, 'gloss'), red = mat(0xE5484D, 'gloss'), i; var body = ball(0.15, 0.15, 0.52, white); p.add(body, box(1.2, 0.035, 0.24, red, 0, -0.02, 0.05, 0.016), box(0.46, 0.03, 0.14, red, 0, 0.03, -0.43, 0.014), box(0.03, 0.24, 0.16, red, 0, 0.16, -0.43, 0.014), ball(0.11, 0.08, 0.14, mat(0x4CC3F0, 'gloss'), 0, 0.1, 0.24), ball(0.05, 0.05, 0.05, mat(0xFFC93C, 'gloss'), 0, 0, 0.53));
    var prop = group(box(0.4, 0.05, 0.015, mat(0x4A4A55), 0, 0, 0, 0.007)); prop.position.z = 0.57; p.add(prop); p.position.y = 0.6; g.add(p); return function (t) { p.rotation.set(sin(t * 1.6) * 0.06 - 0.05, 0.75 + sin(t * 0.8) * 0.2, sin(t * 1.9) * 0.14); p.position.y = 0.6 + sin(t * 2.3) * 0.06; prop.rotation.z = t * 23; };
  };
  T.film = function (g) { // clapper board
    var b = new THREE.Group(), dark = mat(0x2E2D38, 'gloss'), white = mat(0xFFFDF6), i; b.add(box(0.95, 0.56, 0.07, dark, 0, 0.3, 0)); [0.14, 0.27].forEach(function (y) { b.add(box(0.82, 0.018, 0.02, white, 0, y, 0.036, 0.005)); }); b.add(slabPlay());
    function bar() { var q = new THREE.Group(); q.add(box(0.95, 0.12, 0.07, dark, 0.475, 0, 0, 0.02)); for (i = 0; i < 4; i++) { var w = box(0.1, 0.118, 0.012, white, 0.14 + i * 0.23, 0, 0.034, 0.005); w.rotation.z = 0; q.add(w); } return q; }
    function slabPlay() { var s = new THREE.Shape(); s.moveTo(-0.07, -0.08); s.lineTo(0.09, 0); s.lineTo(-0.07, 0.08); var m = slab(s, 0.02, mat(0xFFC93C, 'gloss'), 0.015); m.position.set(0, 0.42, 0.045); return m; }
    var low = bar(), top = bar(); low.position.set(-0.475, 0.63, 0); top.position.set(-0.475, 0.75, 0); b.add(low, top); b.rotation.x = -0.08; g.add(b); return function (t) { var u = t % 1.8; top.rotation.z = u < 0.12 ? 0.42 * (1 - u / 0.12) : 0.42 * Math.min(1, (u - 0.12) / 0.9); };
  };
  T.atom = function (g) {
    var c = new THREE.Group(), i, dots = []; [[0, 0, 0.06], [0.08, 0.05, -0.02], [-0.08, 0.04, 0], [0, -0.08, 0], [0.02, 0.09, 0.02]].forEach(function (p, k) { c.add(ball(0.085, 0.085, 0.085, mat(k % 2 ? 0xFF7043 : 0xFFC93C, 'gloss'), p[0], p[1], p[2])); });
    for (i = 0; i < 3; i++) { var o = new THREE.Group(), r = mesh(new THREE.TorusGeometry(0.44, 0.014, 10, 60), mat(0x4CC3F0, 'gloss')); r.scale.y = 0.36; var d = ball(0.05, 0.05, 0.05, mat(0xFFFFFF, 'gloss')); o.add(r, d); o.rotation.z = i * PI / 3; c.add(o); dots.push(d); } c.position.y = 0.55; g.add(c); return function (t) { c.rotation.y = sin(t * 0.8) * 0.4; dots.forEach(function (d, k) { var a = t * 3 + k * 2.1; d.position.set(cos(a) * 0.44, sin(a) * 0.158, 0); }); };
  };
  T.ball = function (g) {
    var b = new THREE.Group(), ico = new THREE.IcosahedronGeometry(1, 0).attributes.position, seen = {}, i; b.add(ball(0.32, 0.32, 0.32, mat(0xFFFFFF, 'gloss')));
    for (i = 0; i < ico.count; i++) { var v = V(ico.getX(i), ico.getY(i), ico.getZ(i)).normalize(), k = v.toArray().map(function (n) { return n.toFixed(1); }).join(); if (seen[k]) continue; seen[k] = 1; var p = mesh(new THREE.CylinderGeometry(0.115, 0.13, 0.03, 5), mat(0x2A2A33, 'gloss')); p.position.copy(v).multiplyScalar(0.3); p.quaternion.setFromUnitVectors(V(0, 1, 0), v); b.add(p); } g.add(b);
    return function (t) { var u = Math.abs(sin(t * 3.4)); b.position.y = 0.32 + u * 0.38; b.rotation.set(t * 1.4, t * 0.9, 0); b.scale.y = 1 - 0.12 * Math.max(0, 1 - u * 5); };
  };
  T.crown = function (g) {
    var gold = mat(0xFFC02E, 'metal'), c = new THREE.Group(), i; gold = gold.clone(); gold.side = THREE.DoubleSide; c.add(mesh(new THREE.CylinderGeometry(0.4, 0.36, 0.2, 44, 1, true), gold, 0, 0.12, 0)); [0.02, 0.22].forEach(function (y) { var r = mesh(new THREE.TorusGeometry(y > 0.1 ? 0.4 : 0.36, 0.028, 12, 44), gold, 0, y, 0); r.rotation.x = PI / 2; c.add(r); });
    for (i = 0; i < 8; i++) { var a = i * PI / 4, s = mesh(new THREE.ConeGeometry(0.13, 0.34, 4), gold, sin(a) * 0.4, 0.38, cos(a) * 0.4); s.scale.z = 0.35; s.rotation.y = a; c.add(s, ball(0.045, 0.045, 0.045, mat([0xE5484D, 0x3E8FE0, 0x43B565][i % 3], 'gloss'), sin(a) * 0.4, 0.57, cos(a) * 0.4), ball(0.04, 0.055, 0.025, mat([0x3E8FE0, 0xE5484D][i % 2], 'gloss'), sin(a + 0.39) * 0.385, 0.12, cos(a + 0.39) * 0.385)); }
    c.position.y = 0.16; g.add(c); return function (t) { c.rotation.y = t * 0.6; c.position.y = 0.16 + sin(t * 2.4) * 0.04; };
  };
  T.paw = function (g) { var m = mat(0xF2A65A, 'gloss'), pink = mat(0xFF8FA6), p = new THREE.Group(); p.add(ball(0.3, 0.26, 0.09, m, 0, -0.08, 0), ball(0.2, 0.16, 0.05, pink, 0, -0.09, 0.07)); [[-0.32, 0.12, 0.3], [-0.12, 0.3, 0.1], [0.12, 0.3, -0.1], [0.32, 0.12, -0.3]].forEach(function (q) { var a = ball(0.105, 0.135, 0.08, m, q[0], q[1], 0), b = ball(0.06, 0.082, 0.04, pink, q[0], q[1], 0.065); a.rotation.z = b.rotation.z = q[2]; p.add(a, b); }); p.position.y = 0.46; g.add(p); return function (t) { p.rotation.z = sin(t * 3) * 0.16; p.rotation.y = sin(t * 1.4) * 0.3; }; };
  T.cake = function (g) {
    var i, fires = []; g.add(mesh(K.lathe([[0, 0], [0.46, 0], [0.48, 0.03], [0, 0.035]], 44), mat(0xDDE2EA, 'gloss')), mesh(K.lathe([[0.4, 0.03], [0.41, 0.06], [0.41, 0.34], [0.37, 0.4], [0, 0.405]], 44), mat(0xFF9DBB)), mesh(K.lathe([[0.27, 0.4], [0.28, 0.43], [0.28, 0.6], [0.25, 0.65], [0, 0.655]], 44), mat(0xFFF4E0)));
    for (i = 0; i < 16; i++) { var a = i * PI / 8; g.add(ball(0.058, 0.07, 0.03, mat(0xFFF4E0), sin(a) * 0.4, 0.36 - (i % 2) * 0.03, cos(a) * 0.4), ball(0.04, 0.04, 0.04, mat([0xE5484D, 0x4CC3F0, 0xFFC93C][i % 3], 'gloss'), sin(a) * 0.34, 0.42, cos(a) * 0.34)); }
    [-0.13, 0, 0.13].forEach(function (x, k) { g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 12), mat([0x4CC3F0, 0xFFC93C, 0x43B565][k], 'gloss'), x, 0.74, 0)); var f = ball(0.028, 0.055, 0.028, glow(0xFFB52E, 1), x, 0.9, 0); f.castShadow = false; g.add(f); fires.push(f); }); return function (t) { fires.forEach(function (f, k) { f.scale.y = 0.055 * (1 + 0.25 * sin(t * 17 + k * 2)); }); };
  };
  T.flag = function (g, o) {
    var cols = o.flag_colors || ['#D8344A', '#FFFFFF', '#3B5BB5'], W = 1.05, HT = 0.68, geo = new THREE.PlaneGeometry(W, HT, 40, 14), m = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide, envMapIntensity: 0.35, map: paint(16, 300, function (x, w, h) { var part = o.flag_widths || cols.map(function () { return 1; }), all = part.reduce(function (a, b) { return a + b; }), y = 0; cols.forEach(function (c, i) { x.fillStyle = c; x.fillRect(0, y / all * h, w, part[i] / all * h + 1); y += part[i]; }); }) });
    var f = mesh(geo, m, 0, 0, 0), base = geo.attributes.position.array.slice(); f.position.set(0.05, 0.88, 0);
    g.add(f, mesh(new THREE.CylinderGeometry(0.026, 0.03, 1.28, 16), mat(0xF4F4F8, 'gloss'), -0.5, 0.64, 0), ball(0.055, 0.055, 0.055, mat(0xFFC02E, 'metal'), -0.5, 1.3, 0), mesh(K.lathe([[0, 0], [0.17, 0], [0.15, 0.06], [0, 0.07]], 30), mat(0x8A5A34, 'wood'), -0.5, 0, 0));
    return function (t) { var p = geo.attributes.position; for (var i = 0; i < p.count; i++) { var u = base[i * 3] / W + 0.5; p.setZ(i, sin(u * 7 - t * 6) * 0.09 * u); p.setY(i, base[i * 3 + 1] + sin(u * 5 - t * 5) * 0.025 * u); } p.needsUpdate = true; geo.computeVertexNormals(); };
  };
  T.calendar = function (g, o) {
    var c = new THREE.Group(); c.add(box(0.88, 0.86, 0.1, mat(0xFFFDF6), 0, 0, 0, 0.045), box(0.9, 0.25, 0.115, mat(0xE5484D, 'gloss'), 0, 0.33, 0, 0.045));
    var f = flat(paint(512, 512, function (x) { x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#FFFFFF'; x.font = '800 92px ' + FONT; x.fillText(o.month || 'DEC', 256, 64); x.fillStyle = '#3B2413'; x.font = '800 290px ' + FONT; x.fillText(o.day || '1', 256, 330, 470); }), 0.88, 0.88); f.position.z = 0.062; c.add(f);
    [-0.24, 0.24].forEach(function (x) { c.add(mesh(new THREE.TorusGeometry(0.055, 0.016, 10, 26), mat(0xC9CED6, 'metal'), x, 0.46, 0)); }); c.children[3].rotation.y = c.children[4].rotation.y = PI / 2; c.position.y = 0.46; c.rotation.x = -0.06; g.add(c); return function (t) { c.rotation.y = sin(t * 1.5) * 0.2; };
  };

  H.things = T; H.star3d = star; H.paint = paint; H.glowMat = glow;
  H.thing = function (name, o) { var g = new THREE.Group(), f = T[name] || T.star; return { group: g, tick: f(g, o || {}) }; };
})();
