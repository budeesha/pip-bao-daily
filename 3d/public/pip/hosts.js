/** Pip the penguin and Bao the panda. Faces look along +Z; feet rest on y = 0. */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, mat = K.mat, mesh = K.mesh, sin = Math.sin, PI = Math.PI, CY = 0.3;
  var NAVY = 0x27407F, CREAM = 0xFFF4E0, ORANGE = 0xFF9A2E, YELLOW = 0xFFB70F, RED = 0xDB2F38, INK = 0x24242C, TEAL = 0x23A79C;

  function ball(rx, ry, rz, m, x, y, z) { var b = mesh(new THREE.SphereGeometry(1, 32, 24), m, x, y, z); b.scale.set(rx, ry, rz); return b; }
  function noShadow(o) { K.shadows(o, false); return o; }
  function arc(r, tube, len, m, up) { var a = mesh(new THREE.TorusGeometry(r, tube, 8, 24, len), m); a.rotation.z = (up ? PI / 2 : -PI / 2) - len / 2; a.castShadow = false; var g = new THREE.Group(); g.add(a); return g; }
  function tube(pts, r, m) { return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(function (p) { return K.V(p[0], p[1], p[2]); })), 18, r, 14), m); }
  function shine(e, big) { var w = new THREE.MeshBasicMaterial({ color: 0xffffff }); e.add(noShadow(ball(big, big * 1.1, 0.008, w, 0.021, 0.032, 0.022)), noShadow(ball(big * 0.5, big * 0.5, 0.006, w, -0.022, -0.03, 0.022))); }

  function phones(color, r, wide) {
    var g = new THREE.Group(), m = mat(color, 'gloss'), dark = mat(0x3A3440);
    var band = mesh(new THREE.TorusGeometry(r, 0.03, 14, 44, PI), m); band.scale.x = wide / r; g.add(band);
    [-1, 1].forEach(function (s) { g.add(ball(0.06, 0.125, 0.12, m, s * (wide + 0.015), -0.01, 0), ball(0.05, 0.1, 0.098, dark, s * (wide - 0.022), -0.01, 0)); });
    g.position.set(0, CY, -0.015); return g;
  }

  // ---------- heads: each returns { group, face(open, lids, wow) } ----------
  function pipHead() {
    var g = new THREE.Group(), navy = mat(NAVY), cream = mat(CREAM), orange = mat(ORANGE, 'gloss'), eyes = [], brows = [];
    g.add(ball(0.37, 0.345, 0.35, navy, 0, CY, 0));
    [-1, 1].forEach(function (s) {
      g.add(noShadow(ball(0.175, 0.19, 0.13, cream, s * 0.125, CY + 0.03, 0.225)));
      var e = new THREE.Group(); e.position.set(s * 0.137, CY + 0.012, 0.344); e.rotation.y = s * 0.24;
      e.add(ball(0.073, 0.092, 0.027, mat(0x1B1722, 'gloss'))); shine(e, 0.028); g.add(e); eyes.push(e);
      var c = noShadow(ball(0.066, 0.045, 0.016, mat(0xFF8794), s * 0.236, CY - 0.098, 0.279)); c.rotation.y = s * 0.75; g.add(c);
      var b = arc(0.04, 0.01, 1.3, navy, true); b.position.set(s * 0.137, CY + 0.1, 0.347); b.rotation.y = s * 0.24; g.add(b); brows.push(b);
    });
    g.add(noShadow(ball(0.24, 0.15, 0.13, cream, 0, CY - 0.09, 0.215)));
    var inside = noShadow(ball(0.06, 0.05, 0.05, mat(0x8E2B2B), 0, CY - 0.1, 0.33));
    var top = ball(0.062, 0.032, 0.066, orange, 0, CY - 0.075, 0.36), low = new THREE.Group(), jaw = ball(0.05, 0.023, 0.054, mat(0xF08020, 'gloss'), 0, -0.012, 0.05);
    low.position.set(0, CY - 0.09, 0.32); low.add(jaw); g.add(inside, top, low);
    [[-0.05, 0.42, 0.5], [0, 0.5, 0], [0.05, 0.42, -0.5]].forEach(function (p) { var f = ball(0.026, 0.075, 0.026, navy, p[0], CY + p[1] - 0.06, -0.01); f.rotation.z = p[2]; g.add(f); });
    g.add(phones(YELLOW, 0.395, 0.38));
    return { group: g, face: function (open, lids, wow) {
      low.rotation.x = open * 0.62; inside.visible = open > 0.08; inside.scale.y = 0.02 + open * 0.045; top.rotation.x = -open * 0.12;
      eyes.forEach(function (e) { e.scale.set(1 + wow * 0.16, (1 + wow * 0.2) * (1 - 0.92 * lids), 1); });
      brows.forEach(function (b) { b.position.y = CY + 0.105 + wow * 0.045 + open * 0.008; });
    } };
  }

  function baoHead() {
    var g = new THREE.Group(), cream = mat(0xFFF8EA), ink = mat(INK), lidMat = mat(0x3B3B47), eyes = [];
    g.add(ball(0.425, 0.35, 0.36, cream, 0, CY, 0));
    [-1, 1].forEach(function (s) {
      g.add(ball(0.14, 0.138, 0.09, ink, s * 0.31, CY + 0.29, 0.02), noShadow(ball(0.082, 0.08, 0.04, mat(0xF2A0AE), s * 0.312, CY + 0.283, 0.082)));
      var p = noShadow(ball(0.115, 0.135, 0.05, ink, s * 0.172, CY + 0.002, 0.3)); p.rotation.set(0, s * 0.42, s * 0.42); g.add(p);
      var e = new THREE.Group(); e.position.set(s * 0.158, CY + 0.012, 0.347); e.rotation.y = s * 0.34;
      e.add(noShadow(ball(0.079, 0.086, 0.033, mat(0xFFFFFF, 'gloss')))); var pupil = new THREE.Group(); pupil.add(noShadow(ball(0.066, 0.073, 0.02, mat(0x17141C, 'gloss'), 0, -0.004, 0.017))); shine(pupil, 0.026); pupil.children[1].position.z = pupil.children[2].position.z = 0.036; e.add(pupil);
      var lid = new THREE.Group(), half = mesh(new THREE.SphereGeometry(1, 28, 14, 0, PI * 2, 0, PI / 2), lidMat); half.castShadow = false; lid.add(half); lid.scale.set(0.085, 0.093, 0.052); e.add(lid);
      var c = noShadow(ball(0.066, 0.044, 0.016, mat(0xFF9EA8), s * 0.272, CY - 0.128, 0.246)); c.rotation.y = s * 0.85; g.add(c);
      g.add(e); var nap = arc(0.052, 0.009, 2.1, mat(0xFFF1DC), false); nap.position.set(0, 0.012, 0.054); e.add(nap); eyes.push([e, half, pupil, nap]);
    });
    g.add(noShadow(ball(0.128, 0.092, 0.09, mat(0xFFFFFF), 0, CY - 0.128, 0.292)), ball(0.038, 0.028, 0.026, mat(0x1B1820, 'gloss'), 0, CY - 0.088, 0.375));
    var smile = new THREE.Group(); [-1, 1].forEach(function (s) { var a = arc(0.033, 0.009, 2.4, mat(INK), false); a.position.x = s * 0.032; smile.add(a); }); smile.position.set(0, CY - 0.13, 0.382); g.add(smile);
    var mouth = new THREE.Group(); mouth.position.set(0, CY - 0.158, 0.364); mouth.rotation.x = 0.35;
    mouth.add(ball(0.055, 0.046, 0.02, mat(0x5E1F25)), ball(0.034, 0.02, 0.014, mat(0xF08A8F), 0, -0.02, 0.011)); g.add(noShadow(mouth));
    g.add(phones(RED, 0.4, 0.43));
    return { group: g, face: function (open, lids, wow) {
      mouth.visible = open > 0.12; smile.visible = !mouth.visible; mouth.scale.set(0.7 + open * 0.4, 0.3 + open * 0.95, 1);
      eyes.forEach(function (e) { e[1].rotation.x = -1.35 + lids * 2.4; e[2].visible = lids < 0.8; e[3].visible = lids > 0.88; e[0].scale.setScalar(1 + wow * 0.16); e[2].scale.set(1 - wow * 0.18, 1 - wow * 0.18, 1); });
    } };
  }

  // ---------- bodies ----------
  function pipBody() {
    var g = new THREE.Group(), knit = mat(RED), dark = mat(0xC2363C), i;
    g.add(mesh(K.lathe([[0.2, -0.38], [0.33, -0.24], [0.36, 0], [0.3, 0.22], [0.17, 0.38], [0, 0.42]], 44), mat(NAVY)), noShadow(ball(0.265, 0.33, 0.2, mat(CREAM), 0, -0.05, 0.185)));
    var s = mesh(new THREE.TorusGeometry(0.205, 0.082, 16, 44), knit, 0, 0.36, 0.01); s.rotation.x = PI / 2 + 0.12; s.scale.set(1.12, 1.12, 0.9); g.add(s);
    var tail = new THREE.Group(); tail.add(mesh(K.roundBox(0.14, 0.32, 0.06, 0.028), knit, 0, -0.14, 0)); for (i = 0; i < 2; i++) tail.add(mesh(K.roundBox(0.146, 0.035, 0.066, 0.015), dark, 0, -0.2 - i * 0.065, 0));
    tail.position.set(0.12, 0.33, 0.27); tail.rotation.set(-0.28, 0.15, 0.1); g.add(tail);
    return g;
  }
  function baoBody() {
    var c = document.createElement('canvas'), x = c.getContext('2d'), i; c.width = 8; c.height = 256;
    x.fillStyle = '#FFF6E6'; x.fillRect(0, 0, 8, 256); x.fillStyle = '#23A79C'; for (i = 0; i < 6; i++) x.fillRect(0, 14 + i * 42, 8, 21);
    var tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding;
    var g = new THREE.Group(), shirt = mat(0xFFFFFF).clone(); shirt.map = tx;
    g.add(mesh(K.lathe([[0.24, -0.36], [0.35, -0.22], [0.365, 0], [0.31, 0.22], [0.19, 0.37], [0, 0.42]], 44), shirt));
    var collar = mesh(new THREE.TorusGeometry(0.19, 0.045, 12, 40), mat(TEAL), 0, 0.37, 0.01); collar.rotation.x = PI / 2 + 0.12; g.add(collar);
    return g;
  }
  function flipper() { var g = new THREE.Group(), f = ball(0.062, 0.25, 0.125, mat(NAVY), 0.05, -0.2, 0.05); f.rotation.set(-0.35, 0, 0.22); g.add(f); return g; }
  function pawArm() {
    var g = new THREE.Group(), ink = mat(INK); g.add(ball(0.1, 0.1, 0.1, ink), tube([[0, 0, 0], [0.075, -0.13, 0.05], [0.08, -0.23, 0.16]], 0.08, ink), ball(0.092, 0.085, 0.095, ink, 0.082, -0.255, 0.2)); return g;
  }
  H.coffee = function () {
    var g = new THREE.Group(), white = mat(0xFFFDF6, 'gloss'); g.add(mesh(K.lathe([[0, 0], [0.078, 0.004], [0.085, 0.03], [0.09, 0.19], [0.083, 0.195], [0.078, 0.17], [0, 0.168]], 30), white));
    g.add(mesh(new THREE.CylinderGeometry(0.0905, 0.089, 0.055, 30, 1, true), mat(TEAL, 'gloss'), 0, 0.1, 0)); var top = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.006, 26), mat(0x6B4226, 'gloss'), 0, 0.172, 0); top.castShadow = false; g.add(top);
    var h = mesh(new THREE.TorusGeometry(0.048, 0.014, 10, 26), white, 0.105, 0.1, 0); g.add(h); return g;
  };

  H.createHost = function (name) {
    var pip = name === 'pip', root = new THREE.Group(), waist = new THREE.Group(), neck = new THREE.Group(), head = pip ? pipHead() : baoHead(), mug = null;
    root.scale.set(1.2, 1.16, 1.2);
    [-1, 1].forEach(function (s) {
      if (pip) { root.add(ball(0.12, 0.045, 0.17, mat(ORANGE, 'gloss'), s * 0.14, 0.045, 0.1)); [-1, 0, 1].forEach(function (k) { root.add(ball(0.04, 0.035, 0.05, mat(ORANGE, 'gloss'), s * 0.14 + k * 0.066, 0.04, 0.25)); }); }
      else root.add(ball(0.13, 0.12, 0.17, mat(INK), s * 0.17, 0.11, 0.09));
    });
    waist.position.y = 0.46; neck.position.y = 0.4; neck.scale.setScalar(1.15); neck.add(head.group); waist.add(pip ? pipBody() : baoBody(), neck); root.add(waist);
    function shoulder(s) { var g = new THREE.Group(), a = pip ? flipper() : pawArm(); a.scale.x = s; g.add(a); g.home = pip ? K.V(s * 0.3, 0.24, 0.02) : K.V(s * 0.275, 0.25, 0.03); g.position.copy(g.home); waist.add(g); return g; }
    var L = shoulder(1), R = shoulder(-1);
    if (!pip) { mug = H.coffee(); mug.scale.setScalar(1.25); waist.add(mug); }
    var hand = K.V(0, 0, 0);

    /** p: t, talk 0..1, open 0..1 (mouth), look -1..1 (turn), cheer, wow, wave, sip, yawn, sleep, point: each 0..1 */
    function pose(p) {
      var t = p.t, seed = pip ? 0 : 2, b = t * (pip ? 2.6 : 1.7) + seed, talk = p.talk || 0, cheer = p.cheer || 0, wow = p.wow || 0, wave = p.wave || 0, sip = p.sip || 0, yawn = p.yawn || 0, sleep = p.sleep || 0, point = p.point || 0, look = p.look || 0;
      waist.rotation.set(0.04 + sin(b) * 0.018 + sleep * 0.26 - yawn * 0.12 - wow * 0.05, look * 0.1, sin(b * 0.6) * 0.025);
      waist.scale.y = 0.92 + sin(b * (sleep > 0.5 ? 0.8 : 1)) * (0.012 + sleep * 0.014);
      neck.rotation.set(talk * sin(t * 9 + seed) * (pip ? 0.07 : 0.035) - cheer * 0.12 - yawn * 0.28 - sip * 0.06 + sleep * 0.3 - wow * 0.08, look * 0.42 + sin(b * 0.5) * 0.04, sin(b * 0.55) * 0.045 + talk * sin(t * 5) * (pip ? 0.07 : 0.035) + sleep * 0.16);
      var beat = pip ? 1 : 0.5;
      if (pip) {
        L.rotation.set(-0.15 - talk * 0.35 - point * 0.2, 0, 0.18 + talk * (0.55 + 0.45 * sin(t * 7)) + cheer * (1.75 + 0.3 * sin(t * 16)) + wow * 0.9 + point * 1.35);
        R.rotation.set(-0.15 - talk * 0.35, 0, -0.18 - talk * (0.45 + 0.45 * sin(t * 6.1 + 1)) - cheer * (1.75 + 0.3 * sin(t * 16)) - wow * 0.9 - wave * (1.65 + 0.4 * sin(t * 11)));
        L.position.copy(L.home); R.position.copy(R.home);
      } else {
        // The left paw holds the mug; it comes up for a sip
        L.rotation.set(-0.42 - sip * 0.95, -sip * 0.75, 0); L.position.copy(L.home).add(K.V(-0.05 * sip, 0.12 * sip, 0.2 * sip));
        R.rotation.set(-0.42 - talk * beat * (0.6 + 0.4 * sin(t * 5.2)) - cheer * 2.1 - wave * 2.3 - yawn * 2.0 - wow * 0.9, yawn * 0.75, -cheer * 0.35 - wave * (0.35 + 0.25 * sin(t * 7))); R.position.copy(R.home).add(K.V(0.06 * yawn, 0.12 * yawn, 0.12 * yawn));
        L.updateMatrix(); hand.set(0.07, -0.27, 0.27).applyMatrix4(L.matrix); mug.position.set(hand.x, hand.y - 0.09, hand.z + 0.035); mug.rotation.set(-0.05 - sip * 0.55, -0.35 * (1 - sip), 0);
      }
      var bl = (t + seed * 1.3) % 3.1, blink = bl < 0.16 ? sin(bl / 0.16 * PI) : 0, open = Math.max(p.open || 0, cheer * 0.6, yawn * 1.25, wow * 0.55) * (1 - sip);
      var rest = pip ? 0 : 0.26; // Bao is always a little sleepy
      head.face(open, Math.max(blink, rest * (1 - wow), sleep, yawn * 0.95, sip * 0.9, pip ? cheer * 0 : 0), wow);
      root.position.y = (root.floor || 0) + cheer * Math.abs(sin(t * 8 + seed)) * 0.1;
    }
    return { group: root, pose: pose, name: name };
  };
})();
