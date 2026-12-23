/**
 * Household object library. Each entry returns a THREE.Group resting on y = 0.
 * Add an object: write one function here using HACK.kit, then check it with hack.html?object=<name>.
 */
(function () {
  'use strict';
  var K = window.HACK.kit, mat = K.mat, mesh = K.mesh, clear = K.clear, O;
  function group(parts) { var g = new THREE.Group(); parts.forEach(function (p) { g.add(p); }); return g; }

  function cloveGeo(r) {
    var g = K.lathe([[0, 0], [r * 0.75, r * 0.12], [r, r * 0.65], [r * 0.72, r * 1.5], [r * 0.2, r * 2.2], [0, r * 2.45]], 20);
    g.scale(1, 1, 0.72);
    return g;
  }

  O = window.HACK.objects = {
    bowl: function (o) {
      o = o || {};
      var m = mat(o.color || 0x3E9BD6, 'gloss').clone(); m.side = THREE.DoubleSide;
      return group([
        mesh(K.lathe([[0, 0.03], [0.14, 0.03], [0.27, 0.11], [0.35, 0.25], [0.37, 0.33], [0.345, 0.33], [0.32, 0.25], [0.24, 0.13], [0.12, 0.065], [0, 0.06]], 44), m),
        mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 32), mat(o.color || 0x3E9BD6, 'gloss'), 0, 0.025, 0),
        (function () { var t = mesh(new THREE.TorusGeometry(0.357, 0.02, 10, 44), mat(o.rim || 0xFFF3DC, 'gloss'), 0, 0.33, 0); t.rotation.x = Math.PI / 2; return t; })()
      ]);
    },
    clove: function (o) {
      o = o || {};
      var g = group([mesh(cloveGeo(0.07), mat(o.peeled ? 0xFFF4D2 : 0xE9D3DC, o.peeled ? 'gloss' : 'matte'))]);
      if (!o.peeled) g.add(mesh(new THREE.ConeGeometry(0.016, 0.06, 8), mat(0xB98E6B), 0, 0.18, 0));
      return g;
    },
    skin: function () {
      var m = mat(0xEBD5DE).clone(); m.side = THREE.DoubleSide;
      return group([mesh(new THREE.SphereGeometry(0.06, 10, 8, 0, 2.1, 0.5, 1.7), m)]);
    },
    garlic: function () {
      var parts = [], i;
      for (i = 0; i < 7; i++) {
        var c = mesh(cloveGeo(0.1), mat(0xF6EEE6)), a = i / 7 * Math.PI * 2;
        c.position.set(Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07); c.rotation.y = -a + Math.PI / 2; parts.push(c);
      }
      parts.push(mesh(new THREE.CylinderGeometry(0.018, 0.04, 0.16, 12), mat(0xD9C6A4), 0, 0.27, 0));
      return group(parts);
    },
    jar: function (o) {
      o = o || {};
      return group([
        mesh(K.lathe([[0, 0.02], [0.14, 0.02], [0.16, 0.08], [0.16, 0.34], [0, 0.35]], 32), mat(o.fill || 0xE8A33C)),
        mesh(K.lathe([[0, 0], [0.16, 0], [0.185, 0.05], [0.185, 0.36], [0.14, 0.43], [0.14, 0.47]], 32), mat(0xDFF3FF, 'glass')),
        mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.07, 32), mat(o.lid || 0xC8503C, 'gloss'), 0, 0.49, 0)
      ]);
    },
    pot: function () {
      var parts = [mesh(K.lathe([[0, 0], [0.24, 0], [0.28, 0.05], [0.28, 0.3], [0, 0.31]], 40), mat(0xC9503C, 'gloss')),
        mesh(K.lathe([[0.29, 0.3], [0.27, 0.34], [0.12, 0.4], [0, 0.41]], 40), mat(0xD9604A, 'gloss')),
        mesh(new THREE.SphereGeometry(0.045, 16, 12), mat(0xE5A832, 'metal'), 0, 0.45, 0)];
      [-1, 1].forEach(function (s) { var h = mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 20), mat(0xE5A832, 'metal'), s * 0.3, 0.22, 0); h.rotation.x = Math.PI / 2; parts.push(h); });
      return group(parts);
    },
    plant: function () {
      var parts = [mesh(K.lathe([[0, 0], [0.11, 0], [0.15, 0.2], [0.16, 0.24], [0, 0.23]], 28), mat(0xB8642E))], r = K.rng(77), i;
      for (i = 0; i < 12; i++) {
        var leaf = mesh(new THREE.SphereGeometry(0.1, 12, 10), mat(i % 3 ? 0x84C416 : 0x5FA012)), a = i * 2.4;
        leaf.scale.set(0.7, 1.15, 0.7); leaf.position.set(Math.cos(a) * 0.11, 0.31 + r() * 0.17, Math.sin(a) * 0.11); parts.push(leaf);
      }
      return group(parts);
    },
    iceCube: function () {
      return group([mesh(K.roundBox(0.24, 0.24, 0.24, 0.045), mat(0xBFE9FF, 'glass'), 0, 0.12, 0), mesh(K.roundBox(0.15, 0.15, 0.15, 0.04), mat(0xE9FAFF), 0, 0.12, 0)]);
    },
    sponge: function () {
      return group([mesh(K.roundBox(0.42, 0.11, 0.26, 0.035), mat(0xFFD046), 0, 0.055, 0), mesh(K.roundBox(0.42, 0.045, 0.26, 0.02), mat(0x4FA63A), 0, 0.13, 0)]);
    },
    /** Wide shallow plate. o.color, o.r (radius). */
    plate: function (o) {
      o = o || {}; var r = o.r || 0.36;
      return group([
        mesh(K.lathe([[0, 0.005], [r * 0.55, 0.005], [r * 0.62, 0.03], [r * 0.9, 0.05], [r, 0.075], [r * 0.96, 0.08], [r * 0.86, 0.06], [r * 0.6, 0.045], [0, 0.045]], 48), mat(o.color || 0xFFF6E8, 'gloss')),
        (function () { var t = mesh(new THREE.TorusGeometry(r * 0.985, 0.014, 8, 48), mat(o.rim || 0x3E9BD6, 'gloss'), 0, 0.078, 0); t.rotation.x = Math.PI / 2; return t; })()
      ]);
    },
    /** Big toy strawberry standing tip down. o.hulled: no leaves, a hole on top. */
    strawberry: function (o) {
      o = o || {};
      var prof = [[0, 0], [0.05, 0.02], [0.11, 0.09], [0.155, 0.19], [0.17, 0.27], [0.15, 0.33], [0.09, 0.365], [0, 0.37]];
      var g = group([mesh(K.lathe(prof, 32), mat(0xE8323C, 'gloss'))]), i;
      var seeds = K.many(new THREE.SphereGeometry(0.012, 8, 6), mat(0xFFD95A, 'gloss'), 34);
      for (i = 0; i < 34; i++) {
        var h = 0.04 + (i / 34) * 0.28, a = i * 2.4, j = 1;
        while (prof[j][1] < h) j++;
        var rr = prof[j - 1][0] + (prof[j][0] - prof[j - 1][0]) * (h - prof[j - 1][1]) / (prof[j][1] - prof[j - 1][1]);
        seeds.set(i, Math.cos(a) * (rr + 0.003), h, Math.sin(a) * (rr + 0.003), 1);
      }
      g.add(seeds);
      if (o.hulled) g.add(mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.012, 20), mat(0xF7C8C0), 0, 0.366, 0));
      else g.add(O.leafCap());
      return g;
    },
    /** Green leaf crown of a strawberry, with its pale core sticking out below. Rests on y = 0.35. */
    leafCap: function () {
      var g = group([mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.025, 10), mat(0x4E8F22), 0, 0.38, 0)]), i;
      for (i = 0; i < 6; i++) {
        var leaf = mesh(new THREE.SphereGeometry(0.07, 12, 8), mat(i % 2 ? 0x5FA012 : 0x6FB81E)), a = i / 6 * Math.PI * 2;
        leaf.scale.set(1, 0.28, 0.5); leaf.position.set(Math.cos(a) * 0.065, 0.37, Math.sin(a) * 0.065); leaf.rotation.y = -a; leaf.rotation.z = 0.25; g.add(leaf);
      }
      var core = mesh(K.lathe([[0, 0.25], [0.03, 0.27], [0.042, 0.32], [0.042, 0.37], [0, 0.375]], 16), mat(0xF7CFC6)); core.name = 'core'; g.add(core);
      return g;
    },
    /** Empty plastic water bottle with its cap off, standing up. */
    waterBottle: function () {
      return group([
        mesh(K.lathe([[0, 0], [0.1, 0], [0.115, 0.03], [0.115, 0.3], [0.105, 0.36], [0.055, 0.45], [0.045, 0.5], [0.045, 0.53]], 36), clear(0xCFEFFF, 0.32)),
        (function () { var t = mesh(new THREE.TorusGeometry(0.117, 0.012, 8, 36), clear(0x9FD8F0, 0.6), 0, 0.16, 0); t.rotation.x = Math.PI / 2; return t; })(),
        (function () { var t = mesh(new THREE.TorusGeometry(0.117, 0.012, 8, 36), clear(0x9FD8F0, 0.6), 0, 0.22, 0); t.rotation.x = Math.PI / 2; return t; })(),
        (function () { var t = mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 24), mat(0xFFFFFF, 'gloss'), 0, 0.5, 0); t.rotation.x = Math.PI / 2; return t; })(),
        mesh(new THREE.CylinderGeometry(0.117, 0.113, 0.06, 36), mat(0x3EA8E0, 'gloss'), 0, 0.07, 0)
      ]);
    },
    /** Big toy lemon lying along x, its poking end at -x. Centred on its middle (not on y = 0) when o.centred. */
    lemon: function (o) {
      var m = mesh(K.lathe([[0, -0.3], [0.035, -0.29], [0.06, -0.25], [0.14, -0.2], [0.195, -0.09], [0.205, 0], [0.195, 0.09], [0.14, 0.2], [0.055, 0.25], [0.03, 0.28], [0, 0.285]], 36), mat(0xFFD21F, 'gloss'), 0, o && o.centred ? 0 : 0.205, 0);
      m.rotation.z = -Math.PI / 2; return group([m]);
    },
    /** Round white tick (ok) or cross badge, centred on its middle. */
    badge: function (ok) {
      var bar = mat(0xFFFFFF), disc = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.048, 32), mat(ok ? 0x46B04A : 0xE0483C, 'gloss')), q = group([disc]); disc.rotation.x = Math.PI / 2;
      (ok ? [[-0.043, -0.014, 0.075, -0.8], [0.024, 0.005, 0.14, 0.75]] : [[0, 0, 0.16, 0.785], [0, 0, 0.16, -0.785]]).forEach(function (p) { var x = mesh(K.roundBox(p[2], 0.032, 0.03, 0.012), bar, p[0], p[1], 0.033); x.rotation.z = p[3]; q.add(x); });
      K.shadows(q, false); return q;
    },
    /** Leftover candle wax as a thick puck with a burnt wick. */
    waxPuck: function () {
      return group([mesh(K.lathe([[0, 0], [0.19, 0], [0.205, 0.02], [0.205, 0.13], [0.19, 0.155], [0.1, 0.14], [0, 0.13]], 36), mat(0xE56B8C, 'gloss')), mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 8), mat(0x3A2A22), 0, 0.165, 0)]);
    },
    /** Empty thick glass candle jar. */
    candleGlass: function () {
      var rim = mesh(new THREE.TorusGeometry(0.228, 0.014, 10, 40), clear(0xFFFFFF, 0.7), 0, 0.4, 0); rim.rotation.x = Math.PI / 2;
      return group([mesh(K.lathe([[0, 0], [0.2, 0], [0.228, 0.03], [0.23, 0.2], [0.23, 0.4]], 40), clear(0xCFEBFF, 0.34)), rim]);
    },
    candleJar: function () { var w = O.waxPuck(); w.position.y = 0.03; return group([w, O.candleGlass()]); },
    /** Chunky screw standing on its point, head at the top (y = 0.5). */
    screw: function () {
      var steel = mat(0xB9C4D0, 'metal'), dark = mat(0x3B4450), i, q = group([
        mesh(K.lathe([[0, 0], [0.03, 0.06], [0.05, 0.14], [0.05, 0.4], [0, 0.41]], 20), steel),
        mesh(K.lathe([[0.04, 0.38], [0.14, 0.45], [0.155, 0.475], [0.145, 0.5], [0, 0.505]], 36), steel),
        mesh(K.roundBox(0.17, 0.02, 0.05, 0.009), dark, 0, 0.502, 0), mesh(K.roundBox(0.05, 0.02, 0.17, 0.009), dark, 0, 0.502, 0)]);
      for (i = 0; i < 6; i++) { var t = mesh(new THREE.TorusGeometry(i ? 0.054 : 0.036, 0.012, 8, 24), steel, 0, 0.09 + i * 0.05, 0); t.rotation.set(Math.PI / 2 + 0.16, 0, 0); q.add(t); }
      return q;
    },
    /** Metal ladle, its cup resting on y = 0, handle straight up with a hook. o.ice: filled with ice. */
    ladle: function (o) {
      var steel = mat(0xBCC7D3, 'metal').clone(); steel.side = THREE.DoubleSide;
      var hook = mesh(new THREE.TorusGeometry(0.045, 0.018, 8, 20, Math.PI), steel, 0.0, 0.6, -0.215); hook.rotation.y = Math.PI / 2;
      var q = group([mesh(K.lathe([[0, 0], [0.09, 0.012], [0.16, 0.06], [0.195, 0.15], [0.185, 0.15], [0.15, 0.07], [0.08, 0.028], [0, 0.018]], 36), steel),
        mesh(K.roundBox(0.05, 0.5, 0.026, 0.012), steel, 0, 0.36, -0.17), hook]);
      if (!o || o.ice !== false) [[-0.06, 0.1, 0.05, 0.3], [0.07, 0.11, 0.03, 1], [0, 0.17, -0.03, 0.6]].forEach(function (p) { var c = O.iceCube(); c.scale.setScalar(0.5); c.position.set(p[0], p[1], p[2]); c.rotation.y = p[3]; q.add(c); });
      return q;
    },
    /** Half a mango: dome toward +x, cut face toward -x, centred. Returns parts named skin and flesh. */
    mangoHalf: function () {
      function dome(k, m) { var q = new THREE.SphereGeometry(1, 32, 22, 0, Math.PI); q.rotateY(Math.PI / 2); var x = mesh(q, m); x.scale.set(0.2 * k, 0.29 * k, 0.21 * k); return x; }
      function face(k, m) { var q = new THREE.CircleGeometry(1, 36); q.rotateY(-Math.PI / 2); var x = mesh(q, m); x.scale.set(1, 0.29 * k, 0.21 * k); return x; }
      var rind = mat(0xE8662E, 'gloss').clone(); rind.side = THREE.DoubleSide;
      var blush = K.ball(1, mat(0x7FB23A, 'gloss')); blush.scale.set(0.1, 0.12, 0.12); blush.position.set(0.112, 0.13, 0.02);
      var skin = group([dome(1, rind), blush]), flesh = group([dome(0.93, mat(0xF79A00, 'gloss')), face(0.93, mat(0xFFA50A, 'gloss'))]);
      skin.name = 'skin'; flesh.name = 'flesh'; return group([skin, flesh]);
    },
    mango: function () {
      var b = K.ball(1, mat(0xEE7A2C, 'gloss'), 0, 0.2, 0), r = K.ball(1, mat(0x86B83C, 'gloss'), -0.1, 0.235, 0), leaf = K.ball(1, mat(0x5FA012), 0.29, 0.36, 0), stem = mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.08, 10), mat(0x7A5A30), 0.23, 0.33, 0);
      b.scale.set(0.28, 0.2, 0.2); r.scale.set(0.16, 0.155, 0.165); leaf.scale.set(0.09, 0.018, 0.04); stem.rotation.z = -0.5; return group([b, r, stem, leaf]);
    },
    /** Metal spoon lying along x, bowl toward -x, centred on its middle (y = 0). */
    spoon: function (o) {
      var steel = mat((o && o.color) || 0xC3CDD8, 'metal').clone(); steel.side = THREE.DoubleSide;
      var cup = mesh(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), steel, -0.2, 0, 0); cup.scale.set(0.11, 0.035, 0.075); cup.rotation.x = Math.PI;
      var handle = mesh(K.roundBox(0.36, 0.024, 0.05, 0.011), steel, 0.08, 0.012, 0);
      var end = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.024, 20), steel, 0.26, 0.012, 0);
      return group([cup, handle, end]);
    },
    /** Spice jar standing up, white sifter cap on top (y = 0.36 .. 0.42). o.fill colour of the spice. */
    spiceJar: function (o) {
      o = o || {};
      var holes = K.many(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 10), mat(0x5A4636), 7), i;
      for (i = 0; i < 7; i++) holes.set(i, i ? Math.cos(i) * 0.055 : 0, 0.422, i ? Math.sin(i) * 0.055 : 0, 1);
      return group([
        mesh(K.lathe([[0, 0.02], [0.105, 0.02], [0.115, 0.06], [0.115, 0.28], [0, 0.29]], 28), mat(o.fill || 0xC8501E)),
        mesh(K.lathe([[0, 0], [0.12, 0], [0.135, 0.04], [0.135, 0.33], [0.12, 0.36]], 28), clear(0xE6F6FF, 0.3)),
        mesh(new THREE.CylinderGeometry(0.128, 0.13, 0.065, 28), mat(o.cap || 0xFFFFFF, 'gloss'), 0, 0.39, 0),
        holes
      ]);
    },
    /** Curved toy banana lying on the table, ends up. Returns a part named peel (recolour it to ripen). */
    banana: function () {
      var curve = new THREE.CatmullRomCurve3([K.V(-0.27, 0.16, 0), K.V(-0.15, 0.07, 0), K.V(0, 0.055, 0), K.V(0.15, 0.07, 0), K.V(0.26, 0.15, 0)]);
      var tube = new THREE.TubeGeometry(curve, 30, 0.062, 14, false), p = tube.attributes.position, v = new THREE.Vector3(), i;
      for (i = 0; i < p.count; i++) { // taper the ends
        v.fromBufferAttribute(p, i); var u = (v.x + 0.27) / 0.53, k = Math.min(1, Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 1.6 + 0.25), c = curve.getPoint(Math.max(0, Math.min(1, u)));
        p.setXYZ(i, c.x + (v.x - c.x) * k, c.y + (v.y - c.y) * k, c.z + (v.z - c.z) * k);
      }
      tube.computeVertexNormals();
      var peel = mat(0xFFD21F, 'gloss').clone(), b = mesh(tube, peel); b.name = 'peel';
      var stem = mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.08, 10), mat(0x6E8A2A), 0.3, 0.19, 0); stem.rotation.z = -0.7;
      var tip = K.ball(0.02, mat(0x3A2A1A), -0.285, 0.175, 0);
      return group([b, stem, tip]);
    },
    /** Rubber hot water bottle lying flat, neck toward +x. o.color. Part named rubber. */
    rubberBottle: function (o) {
      o = o || {};
      var rub = mat(o.color || 0x2F8FE0, 'gloss').clone(), body = mesh(K.roundBox(0.36, 0.075, 0.26, 0.036), rub, 0, 0.04, 0); body.name = 'rubber';
      var ribs = K.many(K.roundBox(0.03, 0.02, 0.2, 0.009), rub, 5), i;
      for (i = 0; i < 5; i++) ribs.set(i, -0.12 + i * 0.06, 0.08, 0, 1);
      var neck = mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.09, 18), rub, 0.215, 0.04, 0); neck.rotation.z = Math.PI / 2;
      var cap = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 18), mat(0xFFFFFF, 'gloss'), 0.27, 0.04, 0); cap.rotation.z = Math.PI / 2;
      return group([body, ribs, neck, cap]);
    },
    hairDryer: function () {
      var body = mesh(K.lathe([[0, -0.2], [0.12, -0.19], [0.155, -0.08], [0.14, 0.06], [0.095, 0.16], [0.095, 0.3]], 32), mat(0xE8627C, 'gloss'), 0, 0.46, 0); body.rotation.z = -Math.PI / 2;
      var nozzle = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 28), mat(0x343A46), 0.32, 0.46, 0); nozzle.rotation.z = Math.PI / 2;
      var handle = mesh(K.roundBox(0.11, 0.36, 0.11, 0.045), mat(0xE8627C, 'gloss'), -0.03, 0.18, 0); handle.rotation.z = 0.12;
      return group([body, nozzle, handle, mesh(K.roundBox(0.04, 0.08, 0.03, 0.01), mat(0xFFF3DC), 0.02, 0.26, 0.06)]);
    },
    /** Puffy chip bag standing up, closed (rolled top). o.color. Parts named body and band. 0.5 wide, 0.56 tall. */
    snackBag: function (o) {
      o = o || {};
      var body = mesh(K.roundBox(0.5, 0.48, 0.2, 0.09), mat(o.color || 0xD8322E, 'gloss'), 0, 0.24, 0); body.name = 'body';
      var band = mesh(K.roundBox(0.42, 0.13, 0.215, 0.05), mat(0xFFC21F, 'gloss'), 0, 0.25, 0.005); band.name = 'band';
      var roll = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.46, 18), mat(o.color || 0xD8322E, 'gloss'), 0, 0.5, 0); roll.rotation.z = Math.PI / 2; roll.name = 'roll';
      return group([body, band, roll, K.ball(0.05, mat(0xF3B33D, 'gloss'), 0, 0.25, 0.12)]);
    },
    /** Purple toy onion, root at the bottom, pointy top. About 0.3 wide. */
    onion: function () {
      var m = mat(0x9C3A86, 'gloss');
      return group([mesh(K.lathe([[0, 0], [0.06, 0.005], [0.13, 0.05], [0.155, 0.14], [0.13, 0.23], [0.06, 0.29], [0.02, 0.33], [0, 0.35]], 32), m),
        mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.03, 12), mat(0xE8D6B0), 0, 0.012, 0)]);
    },
    /** Black binder clip with silver arms standing up, mouth at the bottom (y = 0). */
    binderClip: function () {
      var steel = mat(0xC3CDD8, 'metal'), q = group([mesh(K.roundBox(0.17, 0.13, 0.1, 0.03), mat(0x23262E, 'gloss'), 0, 0.065, 0)]);
      [-1, 1].forEach(function (k) { var a = mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 18, Math.PI), steel, 0, 0.12, k * 0.035); a.rotation.x = k * 0.35; q.add(a); });
      return q;
    },
    /** Small green olive oil bottle, 0.42 tall. */
    oilBottle: function () {
      return group([
        mesh(K.lathe([[0, 0], [0.09, 0], [0.1, 0.03], [0.1, 0.24], [0.07, 0.3], [0.035, 0.34], [0.035, 0.38]], 28), clear(0x6E8F1C, 0.75)),
        mesh(K.lathe([[0, 0.015], [0.085, 0.015], [0.09, 0.04], [0.09, 0.2], [0, 0.205]], 24), mat(0xC9B21E, 'gloss')),
        mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.06, 16), mat(0x2F6B2A, 'gloss'), 0, 0.4, 0)
      ]);
    },
    /** Used tea bag standing up, string and orange tag on top. 0.15 wide, 0.3 tall. */
    teaBag: function () {
      return group([mesh(K.roundBox(0.15, 0.19, 0.05, 0.022), mat(0x8A5428), 0, 0.095, 0), mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 6), mat(0xFFFFFF), 0, 0.27, 0),
        mesh(K.roundBox(0.075, 0.065, 0.018, 0.007), mat(0xE8662E, 'gloss'), 0, 0.36, 0)]);
    },
    /** Toothpaste tube lying along x, blue cap toward +x. */
    toothpasteTube: function () {
      var b = mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.3, 20), mat(0xFFFFFF, 'gloss'), 0, 0.04, 0); b.scale.z = 0.55; b.rotation.z = -Math.PI / 2; b.position.y = 0.04;
      var band = mesh(new THREE.CylinderGeometry(0.067, 0.062, 0.08, 20), mat(0x2F8FE0, 'gloss'), -0.03, 0.04, 0); band.scale.z = 0.56; band.rotation.z = -Math.PI / 2;
      var cap = mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.06, 14), mat(0x2F8FE0, 'gloss'), 0.18, 0.04, 0); cap.rotation.z = -Math.PI / 2;
      return group([b, band, cap]);
    },
    /** Red toy apple with a stem and leaf. 0.21 wide. */
    apple: function () {
      var b = K.ball(1, mat(0xD8222E, 'gloss'), 0, 0.095, 0); b.scale.set(0.105, 0.095, 0.105);
      var leaf = K.ball(1, mat(0x4E9A22), 0.035, 0.215, 0); leaf.scale.set(0.045, 0.012, 0.022); leaf.rotation.z = 0.4;
      return group([b, mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.06, 8), mat(0x6A4A2A), 0, 0.205, 0), leaf]);
    },
    /** Bottle wrapped in red paper with a gold bow. 0.28 wide, 0.62 tall. */
    giftBottle: function () {
      var red = mat(0xC8283C, 'gloss'), gold = mat(0xF2B705, 'gloss'), q = group([mesh(K.lathe([[0, 0], [0.135, 0], [0.14, 0.2], [0.135, 0.42], [0.11, 0.47], [0.055, 0.53], [0.05, 0.57], [0.085, 0.63], [0.11, 0.66]], 36), red)]), i;
      var tie = mesh(new THREE.TorusGeometry(0.058, 0.018, 8, 24), gold, 0, 0.55, 0); tie.rotation.x = Math.PI / 2; q.add(tie);
      [-1, 1].forEach(function (k) { var l = mesh(new THREE.TorusGeometry(0.055, 0.02, 8, 20), gold, k * 0.1, 0.55, 0.06); l.scale.set(1, 0.7, 1); l.rotation.y = k * 0.3; q.add(l); });
      var dots = K.many(new THREE.SphereGeometry(0.024, 10, 8), gold, 10);
      for (i = 0; i < 10; i++) { var a = i * 2.4; dots.set(i, Math.cos(a) * 0.14, 0.06 + i * 0.035, Math.sin(a) * 0.14, 1); }
      q.add(dots); return q;
    },
    /** Rolled-up shirt lying along x. o.color. */
    shirtRoll: function (o) {
      var c = (o && o.color) || 0x7A4FB5, m = mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.34, 22), mat(c), 0, 0.068, 0), q; m.rotation.z = Math.PI / 2; q = group([m]);
      [-1, 1].forEach(function (e) { var t = mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 16), mat(new THREE.Color(c).multiplyScalar(0.72).getHex()), e * 0.171, 0.068, 0); t.rotation.y = Math.PI / 2; q.add(t); });
      return q;
    },
    /** Shiny stainless steel pot with a lid. 0.66 wide with handles, 0.5 tall. */
    steelPot: function () {
      var steel = mat(0xB4BFCB, 'metal'), dark = mat(0x2E333B, 'gloss');
      var parts = [mesh(K.lathe([[0, 0], [0.25, 0], [0.28, 0.04], [0.28, 0.3], [0.285, 0.32], [0, 0.32]], 44), steel),
        mesh(K.lathe([[0.29, 0.31], [0.26, 0.35], [0.12, 0.4], [0, 0.41]], 44), steel),
        mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.05, 16), dark, 0, 0.43, 0), K.ball(0.05, dark, 0, 0.47, 0)];
      [-1, 1].forEach(function (s) { parts.push(mesh(K.roundBox(0.1, 0.04, 0.07, 0.018), dark, s * 0.32, 0.25, 0)); });
      return group(parts);
    },
    /** Knobby ginger root lying along x. 0.6 wide, 0.22 tall. o.peeled shows the yellow inside. Lumps: [x, y, z, sx, sy, sz]. */
    ginger: function (o) {
      var m = (o && o.peeled) ? mat(0xF2C53D, 'gloss') : mat(0xB9824A);
      return group(O.gingerLumps.map(function (p) { var b = K.ball(1, m, p[0], p[1], p[2]); b.scale.set(p[3], p[4], p[5]); return b; }));
    },
    gingerLumps: [[0, 0.085, 0, 0.19, 0.085, 0.1], [-0.2, 0.075, 0.03, 0.11, 0.07, 0.08], [0.17, 0.13, -0.02, 0.09, 0.075, 0.075], [0.04, 0.065, 0.11, 0.075, 0.055, 0.06], [0.22, 0.065, 0.06, 0.07, 0.06, 0.06]],
    /** Handbag with a top handle. 0.56 wide, 0.53 tall. Parts: handle (torus arc). o.color, o.handle. */
    handbag: function (o) {
      o = o || {};
      var gold = mat(0xF2B705, 'metal'), q = group([
        mesh(K.roundBox(0.56, 0.34, 0.22, 0.07), mat(o.color || 0xB8323C, 'gloss'), 0, 0.17, 0),
        mesh(K.roundBox(0.57, 0.1, 0.23, 0.045), mat(o.flap || 0x8E1F2C, 'gloss'), 0, 0.3, 0),
        K.ball(0.035, gold, 0, 0.25, 0.12)]);
      var h = mesh(new THREE.TorusGeometry(0.17, 0.03, 10, 32, Math.PI), mat(o.handle || 0x6A3E22), 0, 0.34, 0); h.name = 'handle'; q.add(h);
      [-1, 1].forEach(function (s) { var r = mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 16), gold, s * 0.17, 0.345, 0); r.rotation.y = Math.PI / 2; q.add(r); });
      return q;
    },
    /** Orange baking soda box, no lettering. 0.2 wide, 0.28 tall. */
    sodaBox: function () {
      var disc = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 24), mat(0x2F6FD6, 'gloss'), 0, 0.13, 0.056); disc.rotation.x = Math.PI / 2;
      return group([mesh(K.roundBox(0.2, 0.28, 0.11, 0.025), mat(0xE8741E), 0, 0.14, 0), mesh(K.roundBox(0.205, 0.05, 0.115, 0.02), mat(0xFFF6E8), 0, 0.245, 0), disc]);
    },
    /** Chrome shower head on a stand pipe, head tilted toward the camera. 0.55 wide, 0.62 tall. Parts: head (group, spray goes along its -y). */
    showerHead: function () {
      var chrome = mat(0xC3CDD8, 'metal'), q = group([
        mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 28), chrome, 0.3, 0.02, 0),
        mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 16), chrome, 0.3, 0.3, 0),
        K.ball(0.042, chrome, 0.3, 0.58, 0)]);
      var arm = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 16), chrome, 0.15, 0.58, 0); arm.rotation.z = Math.PI / 2; q.add(arm);
      var head = new THREE.Group(); head.name = 'head'; head.position.set(0, 0.58, 0); head.rotation.x = -0.75; q.add(head);
      head.add(K.ball(0.04, chrome, 0, 0, 0));
      head.add(mesh(new THREE.CylinderGeometry(0.06, 0.15, 0.1, 32), chrome, 0, -0.08, 0));
      head.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.025, 32), mat(0x4A5560, 'gloss'), 0, -0.14, 0));
      return q;
    },
    /** Whole brown egg standing up. 0.2 wide, 0.27 tall. o.color. */
    egg: function (o) {
      return group([mesh(K.lathe([[0, 0], [0.07, 0.01], [0.1, 0.08], [0.095, 0.16], [0.06, 0.235], [0, 0.265]], 28), mat((o && o.color) || 0xE2B27E, 'gloss'))]);
    },
    /** Dark frying pan, handle toward +x. 0.5 wide pan, 0.86 with handle, 0.09 tall. */
    fryPan: function () {
      var dark = mat(0x2E333B, 'gloss'), q = group([mesh(K.lathe([[0, 0], [0.2, 0], [0.235, 0.02], [0.25, 0.085], [0.235, 0.085], [0.215, 0.025], [0, 0.02]], 40), dark)]);
      var h = mesh(K.roundBox(0.34, 0.04, 0.07, 0.018), mat(0x8A5428, 'gloss'), 0.41, 0.07, 0); h.rotation.z = 0.1; q.add(h);
      return q;
    },
    /** Tofu cube, 0.12 wide. o.color (pale cream by default). */
    tofuCube: function (o) {
      return group([mesh(K.roundBox(0.12, 0.12, 0.12, 0.025), mat((o && o.color) || 0xF6F0DC), 0, 0.06, 0)]);
    },
    /** Juice box with a straw. 0.13 wide, 0.3 tall with the straw. o.color. */
    juiceBox: function (o) {
      var c = (o && o.color) || 0xE8462E, q = group([mesh(K.roundBox(0.13, 0.2, 0.09, 0.02), mat(c, 'gloss'), 0, 0.1, 0),
        mesh(K.roundBox(0.135, 0.06, 0.095, 0.02), mat(0xFFF6E8, 'gloss'), 0, 0.1, 0)]);
      var st = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8), mat(0xFFFFFF, 'gloss'), 0.03, 0.24, 0); st.rotation.z = -0.25; q.add(st);
      return q;
    },
    /** Plastic shower caddy: open tub (low front wall) with a middle divider and a carry handle. 0.62 wide, 0.4 tall. o.color. */
    caddy: function (o) {
      var m = mat((o && o.color) || 0x2FA7A0, 'gloss'), q = group([mesh(K.roundBox(0.62, 0.04, 0.32, 0.018), m, 0, 0.02, 0)]);
      [[0, 0.06, 0.15, 0.62, 0.12, 0.03], [0, 0.1, -0.15, 0.62, 0.2, 0.03], [-0.3, 0.1, 0, 0.03, 0.2, 0.32], [0.3, 0.1, 0, 0.03, 0.2, 0.32]].forEach(function (p) {
        q.add(mesh(K.roundBox(p[3], p[4], p[5], 0.012), m, p[0], p[1], p[2])); });
      q.add(mesh(K.roundBox(0.03, 0.3, 0.3, 0.012), m, 0, 0.15, 0));
      var h = mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 24, Math.PI), m, 0, 0.3, 0); q.add(h);
      return q;
    },
    /** Folded white dryer sheet lying flat. 0.22 wide. */
    dryerSheet: function () {
      return group([mesh(K.roundBox(0.22, 0.02, 0.17, 0.008), mat(0xFAFAF4), 0, 0.01, 0), mesh(K.roundBox(0.2, 0.015, 0.15, 0.006), mat(0xE7F1FA), 0.01, 0.027, -0.005)]);
    },
    /** Plain white cleaning sponge block. 0.2 wide, 0.09 tall. */
    magicSponge: function () {
      return group([mesh(K.roundBox(0.2, 0.09, 0.12, 0.03), mat(0xFCFCFA), 0, 0.045, 0)]);
    },
    /** Toy microwave, 0.8 wide, 0.48 tall, 0.5 deep, front at z = 0.27. Cavity centre x = -0.075, floor y = 0.065.
     *  Parts: door (group hinged on the left, rotation.y = -1.9 is open), glow (back panel; set material.emissive to light it), tray (turntable). */
    microwave: function (o) {
      o = o || {};
      var W = 0.8, HT = 0.48, D = 0.5, PW = 0.2, CW = W - PW, shell = mat(o.color || 0xF4F4F0, 'gloss'), q = group([]), i;
      [[W, 0.05, D, 0, 0.025, 0], [W, 0.05, D, 0, HT - 0.025, 0], [0.05, HT, D, -W / 2 + 0.025, HT / 2, 0], [PW, HT, D, W / 2 - PW / 2, HT / 2, 0], [W, HT, 0.04, 0, HT / 2, -D / 2 + 0.02]].forEach(function (p) {
        q.add(mesh(K.roundBox(p[0], p[1], p[2], 0.022), shell, p[3], p[4], p[5])); });
      var inner = mat(0xE9E1CC).clone(), back = mesh(K.roundBox(CW - 0.06, HT - 0.1, 0.02, 0.008), inner, -W / 2 + CW / 2 + 0.01, HT / 2, -D / 2 + 0.05); back.name = 'glow'; q.add(back);
      var tray = mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.016, 36), clear(0xDDF2FF, 0.7), -0.075, 0.057, -0.02); tray.name = 'tray'; q.add(tray);
      q.add(mesh(K.roundBox(0.14, 0.08, 0.02, 0.015), mat(0x24303A, 'gloss'), W / 2 - PW / 2, HT - 0.1, D / 2));
      var btn = K.many(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 14), mat(0x9AA6B2, 'gloss'), 6);
      for (i = 0; i < 6; i++) { btn.set(i, W / 2 - PW / 2 + (i % 3 - 1) * 0.045, HT - 0.19 - Math.floor(i / 3) * 0.05, D / 2 + 0.005, 1); }
      btn.rotation.x = 0; q.add(btn);
      var dial = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 24), mat(o.dial || 0xE0483C, 'gloss'), W / 2 - PW / 2, 0.11, D / 2 + 0.01); dial.rotation.x = Math.PI / 2; q.add(dial);
      var door = new THREE.Group(); door.name = 'door'; door.position.set(-W / 2 + 0.005, 0, D / 2 + 0.025); q.add(door);
      var fr = mat(o.frame || 0x3B4652, 'gloss');
      [[CW, 0.07, 0, CW / 2, 0.035], [CW, 0.07, 0, CW / 2, HT - 0.035], [0.07, HT, 0, 0.035, HT / 2], [0.09, HT, 0, CW - 0.045, HT / 2]].forEach(function (p) { door.add(mesh(K.roundBox(p[0], p[1], 0.04, 0.018), fr, p[3], p[4], 0)); });
      door.add(mesh(K.roundBox(CW - 0.15, HT - 0.13, 0.015, 0.006), clear(0x2C3E4C, 0.38), CW / 2 - 0.01, HT / 2, 0));
      door.add(mesh(K.roundBox(0.03, 0.26, 0.05, 0.014), mat(0xC3CDD8, 'metal'), CW - 0.045, HT / 2, 0.035));
      return q;
    },
    /** Avocado standing up, 0.3 wide, 0.36 tall. o.color (skin). */
    avocado: function (o) {
      return group([mesh(K.lathe(O.avocadoProfile, 30), mat((o && o.color) || 0x3F6E22, 'gloss'))]);
    },
    avocadoProfile: [[0, 0], [0.11, 0.025], [0.15, 0.1], [0.14, 0.2], [0.095, 0.29], [0.045, 0.345], [0, 0.36]],
    /** Half a raw potato, cut face down on y = 0, dome up. 0.34 wide, 0.14 tall. Parts: skin, face. */
    potatoHalf: function () {
      var dome = mesh(new THREE.SphereGeometry(1, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xA8743E), 0, 0.016, 0); dome.scale.set(0.17, 0.12, 0.13); dome.name = 'skin';
      var face = mesh(new THREE.CylinderGeometry(1, 1, 0.018, 30), mat(0xF2D064), 0, 0.009, 0); face.scale.set(0.17, 1, 0.13); face.name = 'face';
      var eyes = K.many(new THREE.SphereGeometry(0.012, 8, 6), mat(0x6B4422), 3), i;
      for (i = 0; i < 3; i++) eyes.set(i, -0.08 + i * 0.07, 0.09 + (i % 2) * 0.025, 0.085 - (i % 2) * 0.02, 1);
      return group([dome, face, eyes]);
    },
    /** Standing sprig of fresh herbs, 0.26 wide, 0.36 tall. o.color (leaves). */
    herbs: function (o) {
      var leaf = mat((o && o.color) || 0x2F9E3A, 'gloss'), q = group([mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.34, 8), mat(0x4E7F22), 0, 0.17, 0)]), i;
      var lg = new THREE.SphereGeometry(1, 14, 10); lg.scale(0.075, 0.022, 0.042); lg.translate(0.07, 0, 0);
      for (i = 0; i < 7; i++) { var l = mesh(lg, leaf, 0, 0.08 + i * 0.04, 0), side = i % 2 ? 1 : -1; l.rotation.set(0, side > 0 ? 0 : Math.PI, side * (0.55 - i * 0.03)); l.rotation.y += i * 0.5; if (i === 6) { l.rotation.set(0, 0, 1.5); l.position.y = 0.33; } q.add(l); }
      return q;
    },
    /** Small box wrapped in bright striped paper with a bow. 0.38 wide, 0.36 tall. */
    giftBox: function () {
      var cols = [0xB0124E, 0x0A6FB8, 0xE0A100], q = group([]), i;
      for (i = 0; i < 3; i++) q.add(mesh(K.roundBox(0.36, 0.09, 0.3, 0.02), mat(cols[i], 'gloss'), 0, 0.045 + i * 0.09, 0));
      q.add(mesh(K.roundBox(0.37, 0.03, 0.31, 0.012), mat(0x3E9A1E, "gloss"), 0, 0.27, 0));
      [-1, 1].forEach(function (k) { var b = mesh(new THREE.TorusGeometry(0.05, 0.018, 8, 20), mat(0xFFFFFF, 'gloss'), k * 0.055, 0.32, 0); b.rotation.y = k * 0.4; b.scale.set(1, 0.75, 1); q.add(b); });
      return q;
    },
    /** Bunch of 3 bananas fanned upward from a shared stem on the right (+x). 0.6 wide, 0.45 tall.
     *  The shared peel material is bunch.peel (recolour it to ripen). Part: crown (stem joint). */
    bananaBunch: function () {
      var q = group([]), peel = mat(0xFFD21F, 'gloss').clone();
      [0, -0.42, -0.84].forEach(function (a, j) {
        var piv = new THREE.Group(), b = O.banana(); piv.position.set(0.02, 0.19, (j - 1) * -0.07); piv.rotation.z = a; b.position.set(-0.3, -0.19, 0);
        b.getObjectByName('peel').material = peel; b.getObjectByName('peel').name = 'peel' + j; piv.add(b); q.add(piv);
      });
      var crown = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 14), mat(0x7E8F2C), 0.07, 0.2, 0); crown.rotation.z = Math.PI / 2 - 0.5; crown.name = 'crown'; q.add(crown);
      q.peel = peel; q.position.y = 0; return q;
    },
    /** Clear measuring cup with red marks and a red handle toward -x. 0.42 wide with handle, 0.32 tall. Inside radius about 0.14. */
    measuringCup: function () {
      var red = mat(0xD3303C, 'gloss'), q = group([mesh(K.lathe([[0, 0.012], [0.135, 0.012], [0.15, 0.04], [0.16, 0.31]], 36), clear(0xDFF3FF, 0.32))]);
      var rim = mesh(new THREE.TorusGeometry(0.16, 0.012, 10, 36), clear(0xFFFFFF, 0.7), 0, 0.31, 0); rim.rotation.x = Math.PI / 2; q.add(rim);
      q.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 32), clear(0xDFF3FF, 0.5), 0, 0.012, 0));
      var h = mesh(new THREE.TorusGeometry(0.085, 0.028, 10, 24, Math.PI), red, -0.17, 0.17, 0); h.rotation.z = Math.PI / 2; q.add(h);
      [0.1, 0.17, 0.24].forEach(function (y, i) { var b = mesh(K.roundBox(i === 1 ? 0.08 : 0.05, 0.018, 0.02, 0.008), red, 0.03, y, 0.152); q.add(b); });
      return q;
    },
    /** Stemmed wine glass, 0.26 wide, 0.46 tall. o.wine (hex) fills the bowl; part: wine. */
    wineGlass: function (o) {
      var glass = clear(0xE8F6FF, 0.32), q = group([
        mesh(K.lathe([[0, 0.2], [0.07, 0.21], [0.12, 0.27], [0.13, 0.36], [0.115, 0.46]], 32), glass),
        mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.2, 12), clear(0xE8F6FF, 0.6), 0, 0.1, 0),
        mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.02, 28), clear(0xE8F6FF, 0.6), 0, 0.01, 0)]);
      var w = mesh(K.lathe([[0, 0.215], [0.065, 0.222], [0.11, 0.27], [0.122, 0.33], [0, 0.33]], 28), clear((o && o.wine) || 0xF0D35A, 0.88)); w.name = 'wine'; q.add(w);
      return q;
    },
    /** Squeeze lotion bottle with a flip cap. 0.3 wide, 0.56 tall. o.color body, o.cap; parts: bottle_body, bottle_cap. */
    lotionBottle: function (o) {
      o = o || {};
      var body = mesh(K.lathe([[0, 0], [0.12, 0], [0.145, 0.04], [0.15, 0.3], [0.13, 0.42], [0.08, 0.47], [0.075, 0.48], [0, 0.48]], 36), mat(o.color || 0xFFB4C8, 'gloss'));
      body.scale.set(1, 1, 0.75); body.name = 'bottle_body';
      var band = mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.12, 36), mat(o.band || 0x2BB3A8, 'gloss'), 0, 0.17, 0); band.scale.set(1, 1, 0.75); band.name = 'bottle_band';
      var cap = new THREE.Group(); cap.name = 'bottle_cap'; cap.position.y = 0.475;
      cap.add(mesh(new THREE.CylinderGeometry(0.082, 0.085, 0.08, 28), mat(o.cap || 0xFFFFFF, 'gloss'), 0, 0.04, 0));
      cap.add(K.ball(0.03, mat(o.cap || 0xFFFFFF, 'gloss'), 0, 0.085, 0));
      return group([body, band, cap]);
    },
    /** Rolled-up paper money with a paper band. 0.1 wide, 0.26 long, standing up. */
    cashRoll: function () {
      var q = group([mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 24), mat(0x5FA35A, 'gloss'), 0, 0.13, 0),
        mesh(new THREE.CylinderGeometry(0.053, 0.053, 0.06, 24), mat(0xF2E3B3), 0, 0.13, 0),
        mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.262, 18), mat(0x3E7D3B), 0, 0.13, 0)]);
      return q;
    },
    /** Crumpled ball of kitchen foil, 0.2 wide, resting on y = 0. */
    foilBall: function () {
      var g = new THREE.IcosahedronGeometry(0.1, 2), p = g.attributes.position, r = K.rng(77), v = new THREE.Vector3(), i;
      var bumps = []; for (i = 0; i < 14; i++) bumps.push([new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), (r() - 0.5) * 0.05]);
      for (i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var n = v.clone().normalize(), d = 0; bumps.forEach(function (b) { d += b[1] * Math.max(0, n.dot(b[0]) - 0.6) * 2.5; }); v.copy(n.multiplyScalar(0.1 + d)); p.setXYZ(i, v.x, v.y, v.z); }
      g = g.toNonIndexed(); g.computeVertexNormals();
      return group([mesh(g, mat(0xD9DEE6, 'metal'), 0, 0.1, 0)]);
    },
    /** Head of lettuce, 0.34 wide, 0.28 tall. o.color for the leaves. */
    lettuce: function (o) {
      var green = mat((o && o.color) || 0x5DBB3A, 'gloss'), pale = mat(0xBFE57A, 'gloss'), q = group([K.ball(0.12, pale, 0, 0.13, 0)]), i;
      var lg = new THREE.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55); lg.scale(0.13, 0.15, 0.13);
      for (i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2, l = mesh(lg, green, Math.cos(a) * 0.07, 0.02, Math.sin(a) * 0.07); l.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); q.add(l); }
      return q;
    },
    /** Push pin: round red head and a short steel point pointing up. 0.08 wide, 0.16 tall. */
    pushPin: function () {
      return group([mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.05, 20), mat(0xE0303A, 'gloss'), 0, 0.025, 0),
        mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.05, 16), mat(0xE0303A, 'gloss'), 0, 0.07, 0),
        mesh(new THREE.ConeGeometry(0.008, 0.07, 10), mat(0xC9D2DC, 'metal'), 0, 0.13, 0)]);
    },
    /** Potato ricer: steel basket on the left, two long handles toward +x, lower one fixed. 0.62 wide, 0.36 tall.
     *  Part: ricer_top (upper handle + plunger, hinged at the basket top, rotate .rotation.z negative to press). */
    ricer: function () {
      var steel = mat(0xB4BFCB, 'metal'), grip = mat(0xE5484D, 'gloss'), q = group([]), i;
      var basket = mesh(K.lathe([[0.1, 0], [0.12, 0.02], [0.13, 0.2], [0.14, 0.22]], 32), steel, 0, 0.12, 0); basket.material = steel.clone(); basket.material.side = THREE.DoubleSide; q.add(basket);
      q.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 28), mat(0x5B6570, 'metal'), 0, 0.126, 0));
      var holes = K.many(new THREE.SphereGeometry(0.012, 8, 6), mat(0x3A4048), 18); q.add(holes); holes.castShadow = false;
      for (i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2, h = 0.17 + (i % 3) * 0.045; holes.set(i, Math.cos(a) * 0.127, h, Math.sin(a) * 0.127, 1); }
      var low = mesh(K.roundBox(0.44, 0.04, 0.06, 0.018), steel, 0.35, 0.3, 0); q.add(low);
      var lowGrip = mesh(K.roundBox(0.22, 0.06, 0.08, 0.03), grip, 0.48, 0.3, 0); q.add(lowGrip);
      var top = new THREE.Group(); top.name = 'ricer_top'; top.position.set(-0.13, 0.36, 0); q.add(top);
      top.add(mesh(K.roundBox(0.7, 0.04, 0.06, 0.018), steel, 0.35, 0.02, 0));
      top.add(mesh(K.roundBox(0.22, 0.06, 0.08, 0.03), grip, 0.61, 0.02, 0));
      var plunger = new THREE.Group(); plunger.name = 'ricer_plunger'; top.add(plunger); plunger.position.set(0.13, 0, 0);
      plunger.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.08, 10), steel, 0, -0.03, 0));
      plunger.add(mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.025, 28), mat(0x8C97A3, 'metal'), 0, -0.075, 0));
      return q;
    }
  };
})();
