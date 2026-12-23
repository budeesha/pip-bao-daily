/** The podcast studio: Pip's purple side, Bao's blue side, one desk. Floor y = 0, desk top y = HACK.TABLE_Y. */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, mat = K.mat, mesh = K.mesh, O = H.objects;
  H.TABLE_Y = 0.78;
  function glowMat(hex, k) { return new THREE.MeshStandardMaterial({ color: new THREE.Color(hex).convertSRGBToLinear(), emissive: new THREE.Color(hex).convertSRGBToLinear(), emissiveIntensity: k }); }
  function put(g, o, x, y, z, s, ry) { o.position.set(x, y, z); if (s) o.scale.setScalar(s); if (ry) o.rotation.y = ry; g.add(o); return o; }

  function mic(s) {
    var g = new THREE.Group(), dark = mat(0x3A3440, 'gloss'), steel = mat(0xC9CED6, 'metal'), head = new THREE.Group(), i;
    g.add(mesh(K.lathe([[0, 0], [0.15, 0], [0.15, 0.025], [0.05, 0.05], [0, 0.05]], 30), dark), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 12), steel, 0, 0.18, 0));
    head.add(mesh(K.lathe([[0, -0.17], [0.07, -0.165], [0.085, -0.12], [0.085, 0.1], [0.06, 0.165], [0, 0.185]], 30), mat(s < 0 ? 0xFFC93C : 0xE5484D, 'gloss')));
    head.add(mesh(new THREE.CylinderGeometry(0.0885, 0.0885, 0.17, 30), dark, 0, 0.03, 0)); for (i = 0; i < 4; i++) { var r = mesh(new THREE.TorusGeometry(0.0885, 0.006, 6, 30), steel, 0, -0.03 + i * 0.04, 0); r.rotation.x = Math.PI / 2; head.add(r); }
    head.position.y = 0.45; head.rotation.set(-0.5, 0, s * 0.18); g.add(head); return g;
  }
  function books(seed) {
    var g = new THREE.Group(), r = K.rng(seed), x = 0, cols = [0xF2705E, 0xFFC93C, 0x23A79C, 0x7A5FC8, 0x4C9BE8, 0xF7A1B5], i;
    for (i = 0; i < 6; i++) { var w = 0.055 + r() * 0.035, h = 0.26 + r() * 0.12; g.add(mesh(K.roundBox(w, h, 0.22, 0.012), mat(cols[(i + seed) % 6]), x + w / 2, h / 2, 0), mesh(K.roundBox(w + 0.004, 0.025, 0.222, 0.006), mat(0xFFF4E0), x + w / 2, h * 0.75, 0)); x += w + 0.006; } return g;
  }

  H.studio = function () {
    var g = new THREE.Group(), i, j, m4 = new THREE.Matrix4(), n;
    [[-1, 0x9B7BE0, 0x8463CC], [1, 0x5FB3DC, 0x4497C4]].forEach(function (p) {
      var wall = mesh(new THREE.PlaneGeometry(5, 7), mat(p[1]), p[0] * 2.5, 3.2, -1.55); wall.castShadow = false; g.add(wall);
      var foam = new THREE.InstancedMesh(K.roundBox(0.42, 0.42, 0.1, 0.045), mat(p[2]), 60); n = 0;
      for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) { m4.makeTranslation(p[0] * (0.24 + i * 0.46), 0.95 + j * 0.46 , -1.5); foam.setMatrixAt(n++, m4); }
      foam.count = n; foam.receiveShadow = foam.castShadow = true; foam.frustumCulled = false; g.add(foam);
      // Shelf above each host
      g.add(mesh(K.roundBox(0.95, 0.07, 0.32, 0.03), mat(0xC58A4E, 'wood'), p[0] * 1.42, 2.86, -1.36));
    });
    put(g, books(1), -1.72, 2.9, -1.34); put(g, O.plant(), 1.3, 2.9, -1.34, 1.0); put(g, books(4), 1.55, 2.9, -1.34);
    // Warm globe lamp on Pip's shelf
    g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.06, 20), mat(0xE5A832, 'metal'), -1.16, 2.93, -1.32), mesh(new THREE.SphereGeometry(0.14, 24, 18), glowMat(0xFFE0A0, 0.85), -1.16, 3.08, -1.32));
    // String lights
    var pts = []; for (i = 0; i <= 24; i++) { var u = i / 24; pts.push(K.V(-2.4 + u * 4.8, 3.72 - 0.34 * Math.abs(Math.sin(u * Math.PI * 3)), -1.35)); }
    var wire = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.012, 6), mat(0x4A3B6B)); wire.castShadow = false; g.add(wire);
    pts.forEach(function (p, k) { if (k % 2) return; var b = mesh(new THREE.SphereGeometry(0.055, 14, 10), glowMat([0xFFD46B, 0xFF9DB8, 0x8FE3D8][k / 2 % 3], 0.8), p.x, p.y - 0.06, p.z); b.castShadow = false; g.add(b); });
    var floor = mesh(new THREE.PlaneGeometry(10, 8), mat(0xC98F5A), 0, 0, 1); floor.rotation.x = -Math.PI / 2; g.add(floor);
    // Desk
    g.add(mesh(K.roundBox(2.7, 0.12, 0.95, 0.05), mat(0xE0A562, 'wood'), 0, H.TABLE_Y - 0.06, 0.95), mesh(K.roundBox(2.5, 0.66, 0.78, 0.05), mat(0x6A4FB0), 0, 0.33, 0.95));
    for (i = -2; i <= 2; i++) g.add(mesh(K.roundBox(0.4, 0.5, 0.05, 0.03), mat(i % 2 ? 0xFFC93C : 0x7F63C8), i * 0.47, 0.33, 1.33));
    put(g, mic(-1), -1.04, H.TABLE_Y, 0.95, 1, 0.45); put(g, mic(1), 1.04, H.TABLE_Y, 0.95, 1, -0.45);
    return g;
  };
})();
