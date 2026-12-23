/** Floating islands in the sky, one for each fact. H.world(fact) returns { group, sky, update(u, t) }; u = seconds since it came on screen. */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, mat = K.mat, mesh = K.mesh, V = K.V, ease = K.ease, pop = K.pop, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  // sky top, sky bottom, cloud, grass, rock
  H.PALETTES = {
    night: ['#1B2A6B', '#5E7BD6', 0xAFC3FF, 0x5DBB63, 0x7B6FB0], purple: ['#6A3FC0', '#F29AD0', 0xF6D3F2, 0x8FD16A, 0x8E6BB8], forest: ['#1E8F77', '#C5EE9A', 0xF4FFE6, 0x5CB84E, 0xA9794C],
    ocean: ['#1A7FD0', '#A6E9F4', 0xFFFFFF, 0x6CC65A, 0xB98A5A], wine: ['#A32553', '#FFB489', 0xFFE0D2, 0x86C95A, 0xA66A52], sunset: ['#FF7A59', '#FFE08A', 0xFFF1D6, 0x9BD15A, 0xB97A4C],
    space: ['#15123F', '#6A4FC0', 0xB9A6F2, 0x7FA7F0, 0x5B4C94], gold: ['#F29A2E', '#FFF0A8', 0xFFF8DE, 0xA8CF4E, 0xB07A40], teal: ['#0E8C8C', '#B4F2DC', 0xF2FFFB, 0x66C77A, 0x9A8258], rose: ['#D9437F', '#FFD0DC', 0xFFEFF3, 0x93D06E, 0xB87A84]
  };
  function put(g, o, x, y, z, s) { o.position.set(x, y, z); if (s) o.scale.setScalar(s); g.add(o); return o; }
  function cloud(m, w, seed) { var g = new THREE.Group(), r = K.rng(seed), n = 6, j; for (j = 0; j < n; j++) { var u = j / (n - 1) * 2 - 1, k = w * (0.24 + 0.2 * (1 - u * u) + r() * 0.06), b = mesh(new THREE.SphereGeometry(1, 22, 16), m, u * w * 0.8, k * 0.35, (r() - 0.5) * w * 0.3); b.scale.setScalar(k); b.castShadow = false; g.add(b); } return g; }
  function island(P, r) {
    var g = new THREE.Group(), rand = K.rng(17), i; g.add(mesh(K.lathe([[0, 0], [r * 0.9, 0], [r, -0.06], [r * 0.99, -0.17], [r * 0.9, -0.22], [0, -0.22]], 56), mat(P[3])), mesh(K.lathe([[0, -0.26], [r * 0.88, -0.26], [r * 0.78, -0.52], [r * 0.5, -0.95], [r * 0.2, -1.3], [0, -1.42]], 14), mat(P[4])));
    for (i = 0; i < 16; i++) { var b = rand() * PI * 2, q = r * (0.62 + rand() * 0.28), x = sin(b) * q, z = cos(b) * q; g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), mat(0x3F9A45), x, 0.05, z), mesh(new THREE.SphereGeometry(0.045, 12, 8), mat([0xFFFFFF, 0xFFD23C, 0xFF8FB0][i % 3]), x, 0.12, z)); }
    return g;
  }
  function tree(s, c) { var g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.35, 12), mat(0x9A6A3E), 0, 0.17, 0)); [[0, 0.52, 0, 0.26], [-0.16, 0.42, 0.05, 0.18], [0.17, 0.44, 0, 0.18], [0, 0.72, 0, 0.18]].forEach(function (p) { g.add(mesh(new THREE.SphereGeometry(p[3], 18, 14), mat(c), p[0], p[1], p[2])); }); g.scale.setScalar(s); return g; }

  /** Real photo in a gold 3D frame on two posts. The photo is only cropped to the frame and slowly zoomed, never changed. */
  H.photos = {};
  function photoFrame(ph) {
    var g = new THREE.Group(), img = H.photos[ph.file], ia = img.width / img.height, a = ph.shape || Math.max(0.85, Math.min(1.35, ia)), w = Math.min(2.2, 1.95 * a), h = w / a, y = 1.42, fx = (ph.focus || [0.5, 0.5])[0], fy = 1 - (ph.focus || [0.5, 0.5])[1];
    var tex = new THREE.Texture(img); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8; tex.needsUpdate = true;
    var pic = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, y, 0.085); pic.castShadow = false;
    g.add(mesh(K.roundBox(w + 0.24, h + 0.24, 0.13, 0.05), mat(0xFFC02E, 'gloss'), 0, y, 0), mesh(K.roundBox(w + 0.09, h + 0.09, 0.04, 0.015), mat(0xFFFDF6), 0, y, 0.06), pic);
    [-1, 1].forEach(function (s) { g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, y, 14), mat(0xA8703C), s * w * 0.36, y / 2, -0.1), mesh(new THREE.SphereGeometry(0.075, 16, 12), mat(0xFF6B8B, 'gloss'), s * (w / 2 + 0.1), y + h / 2 + 0.1, 0.06)); });
    var rx = Math.min(1, a / ia), ry = Math.min(1, ia / a);
    return { group: g, tick: function (t, u) { var z = 1 - 0.1 * ease(u, 0, 5), x = rx * z, v = ry * z; tex.repeat.set(x, v); tex.offset.set(K.lerp(0, 1 - x, fx), K.lerp(0, 1 - v, fy)); g.rotation.y = 0.05 * sin(t * 0.9); } };
  }

  H.world = function (f, date) {
    var p = f.scene || {}, t0 = p.template || 'icon_hero', P = H.PALETTES[p.palette || (t0 === 'calendar' ? 'sunset' : 'ocean')] || H.PALETTES.ocean, g = new THREE.Group(), i, clouds = [], ticks = [], rand = K.rng(31);
    var o = { flag_colors: p.flag_colors, flag_widths: p.flag_widths, month: p.month || date.month, day: p.day || date.day };
    var cm = new THREE.MeshStandardMaterial({ color: new THREE.Color(P[2]).convertSRGBToLinear(), roughness: 0.95, emissive: new THREE.Color(P[2]).convertSRGBToLinear(), emissiveIntensity: 0.16, envMapIntensity: 0.25 });
    [[-2.5, 3.6, -5, 0.9, 0.12], [2.6, 4.3, -5.5, 0.8, -0.1], [-2.7, 0.7, -4, 1.1, 0.1], [2.8, 1.2, -4.4, 1.0, -0.12], [-1.8, -1.7, 0.2, 1.0, 0.05], [1.9, -1.9, 0.4, 1.1, -0.05], [0.2, -2.2, 1, 1.2, 0.03]].forEach(function (c, k) { clouds.push([put(g, cloud(cm, c[3], 5 + k), c[0], c[1], c[2]), c[0], c[4]]); });
    var stars = null; if (p.palette === 'night' || p.palette === 'space') { stars = K.many(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xFFF6D0, toneMapped: false }), 70); stars.castShadow = false; var sp = []; for (i = 0; i < 70; i++) sp.push([(rand() - 0.5) * 9, rand() * 6.5, -7, 0.012 + rand() * 0.024, rand() * 6]); g.add(stars); ticks.push(function (u, t) { sp.forEach(function (s, k) { stars.set(k, s[0], s[1], s[2], s[3] * (0.6 + 0.4 * sin(t * 3 + s[4]))); }); }); }

    var lands = [], hero = null, big = 1.75, pipAt = [-0.86, 0, 0.72];
    if (t0 === 'travel_arc') {
      var sea = mesh(new THREE.CircleGeometry(9, 60), new THREE.MeshStandardMaterial({ color: new THREE.Color(0x2F8FE0).convertSRGBToLinear(), roughness: 0.25, envMapIntensity: 0.6 }), 0, -0.32, 2); sea.rotation.x = -PI / 2; sea.scale.set(1, 0.72, 1); g.add(sea); clouds.splice(4).forEach(function (c) { g.remove(c[0]); });
      var foam = K.many(new THREE.TorusGeometry(1, 0.1, 6, 20, 1.6), mat(0xBFE4FF), 26); foam.castShadow = false; g.add(foam); var fp = []; for (i = 0; i < 26; i++) fp.push([(rand() - 0.5) * 4.6, -2.6 + rand() * 4.4, rand() * 6]); ticks.push(function (u, t) { fp.forEach(function (q, k) { foam.set(k, q[0] + sin(t * 0.8 + q[2]) * 0.12, -0.34, q[1], 0.09); }); });
      [[-0.92, 'icon_to', 0.9], [0.95, 'icon_from', -1.9]].forEach(function (s, k) { var a = island(P, 0.75); a.scale.y = 0.8; put(g, a, s[0], 0, s[2]); var th = H.thing(p[s[1]] || 'radio', o); put(g, th.group, s[0] + (k ? 0.05 : -0.16), 0, s[2] - 0.1, k ? 1.35 : 1.25); ticks.push(function (u, t) { th.group.scale.setScalar((k ? 1.35 : 1.25) * Math.max(1e-3, pop(u, 0.1 + k * 0.15, 0.5))); th.tick(t); }); lands.push(a); });
      put(g, tree(0.8, 0x3FA65A), 1.42, 0, -1.7); var balls = [], gm = H.glowMat(0xFFE066, 1); for (i = 0; i < 3; i++) { var b = mesh(new THREE.SphereGeometry(0.085, 18, 14), gm); b.castShadow = false; g.add(b); balls.push(b); }
      var trail = K.many(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xFFF0A0, toneMapped: false }), 40); trail.castShadow = false; g.add(trail);
      var at = function (q) { return V(K.lerp(1.0, -1.02, q), 1.15 + sin(q * PI) * 0.85, K.lerp(-1.95, 0.85, q)); }; ticks.push(function (u) { for (var k = 0; k < 40; k++) { var v = at(k / 39); trail.set(k, v.x, v.y, v.z, k / 39 < u * 0.9 ? 0.017 : 0); } balls.forEach(function (b, k) { var q = (u * 0.5 - k * 0.14); b.visible = q > 0; q = q % 1; b.position.copy(at(Math.max(0, q))); b.scale.setScalar(0.4 + sin(Math.max(0, q) * PI) * 0.7); }); });
      pipAt = [-0.5, 0, 1.3]; big = 0;
    } else if (t0 === 'photo') {
      put(g, island(P, 1.75), 0, 0, 0); put(g, tree(0.8, 0x3FA65A), 1.5, 0, -0.7); put(g, tree(0.7, 0x57B85A), -1.5, 0, -0.6);
      var fr = photoFrame(p.photo), side = p.photo.pip === 'right' ? 1 : -1; put(g, fr.group, 0, 0, -0.25); pipAt = [side * 0.98, 0, 0.95]; ticks.push(function (u, t) { fr.group.scale.setScalar(Math.max(1e-3, 0.6 + 0.4 * pop(u, 0, 0.45))); fr.tick(t, u); });
    } else {
      put(g, island(P, 1.75), 0, 0, 0); put(g, tree(1.05, 0x3FA65A), 1.32, 0, -0.75); put(g, tree(0.8, 0x57B85A), -1.4, 0, -0.55);
      g.add(mesh(K.lathe([[0, 0], [0.78, 0], [0.78, 0.1], [0.72, 0.13], [0, 0.13]], 48), mat(0xFFF1CF)), mesh(new THREE.TorusGeometry(0.76, 0.028, 10, 60), mat(0xFFC02E, 'metal'), 0, 0.1, 0)); g.children[g.children.length - 1].rotation.x = PI / 2;
      hero = H.thing(t0 === 'calendar' ? 'calendar' : (p.icon || f.icon || 'star'), o); if (p.icon === 'flag') big = 1.45; hero.group.position.set(p.icon === 'flag' ? 0.36 : 0.12, 0.13, 0); g.add(hero.group); ticks.push(function (u, t) { hero.group.scale.setScalar(big * Math.max(1e-3, pop(u, 0.05, 0.5))); hero.tick(t); });
    }
    // Fireworks and confetti
    var cols = (p.colors || ['#FFD23C', '#FF6B8B', '#4CC3F0']), party = t0 === 'celebration' || t0 === 'calendar';
    if (party) {
      var tint = new THREE.Color(), bits = K.many(new THREE.BoxGeometry(1, 0.7, 0.2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), 80), bp = []; for (i = 0; i < 80; i++) { bp.push([(rand() - 0.5) * 4.6, rand() * 6, (rand() - 0.6) * 2.6, 0.045 + rand() * 0.035, 0.7 + rand() * 0.7]); bits.setColorAt(i, tint.set(cols.concat(['#FFD23C'])[i % (cols.length + 1)]).convertSRGBToLinear()); } bits.castShadow = false; g.add(bits);
      ticks.push(function (u, t) { bp.forEach(function (b, k) { var y = ((b[1] - t * b[4]) % 6 + 6) % 6 - 0.6; bits.set(k, b[0] + sin(t * 2 + k) * 0.12, y, b[2], b[3] * (0.75 + 0.25 * sin(t * 6 + k))); }); });
    }
    if (t0 === 'celebration') {
      var N = 26, burst = [], fm = K.many(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), N * 6); fm.castShadow = false; for (i = 0; i < 6; i++) { burst.push([(i % 2 ? 1 : -1) * (0.45 + rand() * 0.8), 1.9 + rand() * 1.3, -2 - rand(), i * 0.55]); for (var j = 0; j < N; j++) fm.setColorAt(i * N + j, new THREE.Color(cols[i % cols.length]).convertSRGBToLinear()); } g.add(fm);
      ticks.push(function (u) { burst.forEach(function (b, k) { var v = (u - b[3]) % 3.3, on = u > b[3] && v < 1.5; for (var j = 0; j < N; j++) { var y = 1 - 2 * (j + 0.5) / N, a = j * 2.4, s = Math.sqrt(1 - y * y), r = 0.95 * (1 - Math.exp(-Math.max(0, v) * 2.6)); fm.set(k * N + j, b[0] + cos(a) * s * r, b[1] + y * r - v * v * 0.18, b[2] + sin(a) * s * r, on ? 0.042 * (1 - v / 1.5) : 0); } }); });
    }
    return { group: g, sky: [P[0], P[1]], pipAt: pipAt, template: t0, update: function (u, t) { clouds.forEach(function (c) { c[0].position.x = c[1] + sin(t * 0.25 + c[1]) * c[2] * 3; }); ticks.forEach(function (f) { f(u, t); }); } };
  };
})();
