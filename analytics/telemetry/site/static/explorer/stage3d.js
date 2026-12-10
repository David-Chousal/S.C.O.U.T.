/* S.C.O.U.T. stability stage: the 3D half. One buoy design floating at its computed waterline, tilted about the
   waterline centre, with the two forces that decide whether it comes back: weight down through G, buoyancy up
   through the centre of the displaced water. The horizontal gap between their lines is the righting lever GZ.

   Loaded on demand by explorer.js after three.min.js and orbit-controls.js. Heights arrive in inches above the
   keel, as the stability simulator reports them; the CAD is in millimetres. */
(function () {
  'use strict';
  var IN = 25.4;
  var G_COLOR = 0xba7517, B_COLOR = 0x185fa5;
  // The scene: a soft sky over a deep reflective sea, the horizon lost in haze (the site's near-white ground).
  var ZENITH = 0xa9c8d4, HORIZON = 0xeef2f1, DEEP = 0x0d3a42, SEA = 0x0e4a55;
  /* Materials as the Buoy page's renders use them (scripts/buoy-renders/render.html), so the buoy reads the same in
     every section: printed parts grey, the cap pale grey, the electronics teal, the sensor pod orange. */
  var MATS = {
    pla:   { color: 0x3c4148, roughness: 0.58, metalness: 0.0, clearcoat: 0.25, clearcoatRoughness: 0.5 },
    cap:   { color: 0x9aa1a9, roughness: 0.5, metalness: 0.0, clearcoat: 0.3 },
    stack: { color: 0x2e6f6a, roughness: 0.5, metalness: 0.1 },
    pod:   { color: 0xd9822b, roughness: 0.55 },
  };
  function materialFor(name) {
    var n = name.toLowerCase();
    if (/\bcap\b/.test(n)) return MATS.cap;
    if (/stack|electronics/.test(n)) return MATS.stack;
    if (/pod|sensor/.test(n)) return MATS.pod;
    return MATS.pla;
  }

  function b64(s, T) {
    var bin = atob(s), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new T(u.buffer);
  }
  function baseName(n) { return n.replace(/ \(\d+\)$/, '').replace(/:\d+$/, ''); }
  function overlay(cls, text) {
    var el = document.createElement('span');
    el.className = 'xp-tag ' + cls; el.textContent = text; el.hidden = true;
    return el;
  }
  // Forces are drawn on top of the hull (no depth test), so G stays visible inside the float.
  function onTop(obj) {
    obj.renderOrder = 10;
    obj.traverse(function (o) {
      if (o.material) { o.material.depthTest = false; o.material.transparent = true; o.material.toneMapped = false; o.material.fog = false; }
    });
    return obj;
  }
  function line(color, dashed) {
    var mat = dashed ? new THREE.LineDashedMaterial({ color: color, dashSize: 6, gapSize: 5, opacity: .7 })
                     : new THREE.LineBasicMaterial({ color: color, opacity: .9 });
    var l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), mat);
    return onTop(l);
  }
  function setLine(l, a, b) {
    l.geometry.setFromPoints([a, b]);
    if (l.material.isLineDashedMaterial) l.computeLineDistances();
  }

  function buildScene(el) {
    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.localClippingEnabled = true;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
    el.insertBefore(renderer.domElement, el.firstChild);
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', '3D model of the selected design floating at its waterline');
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, 1, 1, 50000);
    camera.up.set(0, 0, 1);
    scene.environment = skyEnv(renderer);
    scene.background = new THREE.Color(HORIZON);
    scene.fog = new THREE.Fog(HORIZON, 1, 2);       // distances set per model in show()
    scene.add(skyDome());
    // The sun: warm, from the camera's side and high, casting the buoy's shadow onto the reef.
    var key = new THREE.DirectionalLight(0xfff4e6, 1.7);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
    scene.add(key, key.target);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.enablePan = false;
    return { renderer: renderer, scene: scene, camera: camera, controls: controls, sun: key };
  }

  // One sun (David, 2026-12-10: the studio panels read as several suns). The sun's direction, used by the light and
  // by its disc in the reflections, so every highlight on the hull and the water comes from the same place.
  var SUN = new THREE.Vector3(0.55, -0.45, 0.7).normalize();
  // Reflections come from this scene's own sky plus one bright sun disc, so they agree with what is on screen.
  function skyEnv(renderer) {
    var env = new THREE.Scene(), dome = skyDome();
    dome.scale.setScalar(10); env.add(dome);
    var sun = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.6, 5) }));
    sun.position.copy(SUN).multiplyScalar(8); env.add(sun);
    return new THREE.PMREMGenerator(renderer).fromScene(env, 0.03).texture;
  }
  // The sky: pale blue overhead fading to the haze at the horizon, and the sea's deep colour below it.
  function skyDome() {
    var dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { zenith: { value: new THREE.Color(ZENITH) }, horizon: { value: new THREE.Color(HORIZON) },
                  deep: { value: new THREE.Color(DEEP) } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); ' +
        'gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 zenith; uniform vec3 horizon; uniform vec3 deep; varying vec3 vDir; void main(){ ' +
        'float h = vDir.z; vec3 c = h > 0.0 ? mix(horizon, zenith, smoothstep(0.0, 0.2, h)) ' +
        ': mix(horizon, deep, smoothstep(0.0, 0.25, -h)); gl_FragColor = vec4(c, 1.0); }',
    }));
    dome.renderOrder = -1; dome.frustumCulled = false; dome.userData.sky = true;
    return dome;
  }
  // A ripple normal map drawn once on a canvas: overlapping soft swells, tiling, for glints on the surface.
  function rippleTexture() {
    var n = 256, c = document.createElement('canvas'); c.width = c.height = n;
    var g = c.getContext('2d'), img = g.createImageData(n, n), TAU = Math.PI * 2;
    function hgt(x, y) {
      return Math.sin(TAU * (x * 3 + y * 1) / n) * 0.5 + Math.sin(TAU * (x * -2 + y * 4) / n) * 0.35 +
             Math.sin(TAU * (x * 5 - y * 3) / n) * 0.2 + Math.sin(TAU * (x * 1 + y * 7) / n) * 0.12;
    }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1), i = (y * n + x) * 4;
      var v = new THREE.Vector3(-dx * 1.6, -dy * 1.6, 1).normalize();
      img.data[i] = (v.x * 0.5 + 0.5) * 255; img.data[i + 1] = (v.y * 0.5 + 0.5) * 255; img.data[i + 2] = (v.z * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  /* The reef under the buoy (David, 2026-12-10): sand, then branching, boulder and table corals, with light rippling
     across the sand. Drawn far closer than the 2 to 8 m the buoy is moored in, so it sits in the frame. Built once in
     units of the model's size and placed per model in show(); seeded, so it is the same reef on every visit. */
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function canvasTexture(n, paint) {
    var c = document.createElement('canvas'); c.width = c.height = n;
    var g = c.getContext('2d'), img = g.createImageData(n, n);
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var v = paint(x / n, y / n), i = (y * n + x) * 4;
      img.data[i] = v[0]; img.data[i + 1] = v[1]; img.data[i + 2] = v[2]; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    var tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }
  // Caustics: thin bright lines where three crossing swells pass through zero; tiles seamlessly.
  function causticTexture() {
    var TAU = Math.PI * 2;
    return canvasTexture(256, function (u, v) {
      var a = Math.sin(TAU * (u * 3 + Math.sin(TAU * v * 2) * 0.35)) + Math.sin(TAU * (v * 4 + Math.sin(TAU * u * 3) * 0.3)) +
              Math.sin(TAU * ((u + v) * 2 + Math.sin(TAU * (u - v) * 3) * 0.25));
      var k = Math.pow(1 - Math.min(1, Math.abs(a) / 1.3), 5) * 255;
      return [k, k, k];
    });
  }
  function sandTexture() {
    var r = seeded(7);
    return canvasTexture(128, function () { var k = 0.82 + r() * 0.18; return [196 * k, 182 * k, 146 * k]; });
  }
  // One instanced mesh per coral shape, coloured per instance: a reef of a few hundred pieces in four draw calls.
  /* Shapes the reef is made of, each drawn upright along +Z with its base at the origin, so an instance is placed by a
     base point, a direction and a scale. */
  function upright(geometry) { geometry.translate(0, 0.5, 0); geometry.rotateX(Math.PI / 2); return geometry; }
  function reefShapes() {
    var P = new THREE.Vector3(), i;
    // Brain and boulder corals: a dome with meandering ridges, the grooves darkened through vertex colours.
    var dome = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); dome.rotateX(Math.PI / 2);
    var pos = dome.attributes.position, col = new Float32Array(pos.count * 3);
    for (i = 0; i < pos.count; i++) {
      P.fromBufferAttribute(pos, i);
      var w = Math.sin(19 * (P.x * 0.8 + P.y * 0.6) + 3.2 * Math.sin(7 * P.y + 2 * P.x)), k = 1 + 0.04 * w * Math.min(1, P.z * 4);
      pos.setXYZ(i, P.x * k, P.y * k, P.z * k);
      var g = 0.72 + 0.28 * (w * 0.5 + 0.5); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = g;
    }
    dome.setAttribute('color', new THREE.BufferAttribute(col, 3)); dome.computeVertexNormals();
    // Table corals: a thin plate with a ragged rim.
    var plate = new THREE.CylinderGeometry(1, 0.86, 0.05, 36, 1); plate.rotateX(Math.PI / 2);
    pos = plate.attributes.position;
    for (i = 0; i < pos.count; i++) {
      P.fromBufferAttribute(pos, i); var a = Math.atan2(P.y, P.x), rim = 1 + 0.1 * Math.sin(5 * a) + 0.06 * Math.sin(13 * a + 1);
      pos.setXY(i, P.x * rim, P.y * rim);
    }
    plate.computeVertexNormals();
    return {
      branch: upright(new THREE.CylinderGeometry(0.62, 1, 1, 6, 1)),
      tip: new THREE.SphereGeometry(1, 8, 6),
      dome: dome,
      plate: plate,
      finger: upright(new THREE.CylinderGeometry(0.85, 1, 1, 7, 1)),
      tube: upright(new THREE.CylinderGeometry(1, 0.8, 1, 14, 1, true)),
      blade: upright(new THREE.PlaneGeometry(1, 1)),
      pebble: new THREE.IcosahedronGeometry(1, 0),
    };
  }

  /* The reef: about 120 colonies packed around the buoy (staghorn branching three times to pale tips, brain and boulder
     corals, layered tables, finger thickets, sea fans and tube sponges), with pebbles and seagrass between. The water
     above takes red first, so each colour is drawn toward the sea's the further it is from the buoy. */
  // Real colonies are 0.3 to 1 m across beside a buoy about 0.25 m wide: the reef is built in a small unit and the
  // whole of it drawn this many times larger, so the coral is big and the cover dense.
  var REEF_SCALE = 2.4;
  function buildReef(scene) {
    var rnd = seeded(20261210), up = new THREE.Vector3(0, 0, 1), reef = new THREE.Group(), shapes = reefShapes();
    var M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), WATER = new THREE.Color(0x2b6a70);
    var pieces = {};
    function rr(a, b) { return a + rnd() * (b - a); }
    function pick(list) { return list[Math.floor(rnd() * list.length)]; }
    function shade(hex, d) {
      var c = new THREE.Color(hex); c.offsetHSL(rr(-0.015, 0.015), rr(-0.06, 0.04), rr(-0.05, 0.05));
      d *= REEF_SCALE;                                 // distance from the buoy, in the model's size
      return c.lerp(WATER, Math.min(0.45, Math.max(0.04, (d - 1.2) / 3)));
    }
    function put(kind, base, dir, sx, sy, sz, colour) { (pieces[kind] = pieces[kind] || []).push([base.clone(), dir, sx, sy, sz, colour]); }
    function bend(dir, deg) {                         // a direction turned by about deg degrees, any way round
      var side = new THREE.Vector3(rr(-1, 1), rr(-1, 1), rr(-1, 1)).cross(dir).normalize();
      return dir.clone().applyAxisAngle(side, deg * Math.PI / 180).normalize();
    }

    function staghorn(x, y, d) {
      var base = shade(pick(['#c86f3c', '#b35a4c', '#d6914a', '#9b7a3c', '#c2587a', '#8a5fb8']), d), tip = shade('#f4dfbd', d);
      function grow(at, dir, len, w, depth) {
        put('branch', at, dir, w, w, len, base);
        var end = at.clone().addScaledVector(dir, len);
        if (depth === 2) { put('tip', end, null, w * 1.1, w * 1.1, w * 1.1, tip); return; }
        var kids = depth === 0 ? 2 : 1 + (rnd() < 0.6 ? 1 : 0);
        for (var k = 0; k < kids; k++) grow(at.clone().addScaledVector(dir, len * rr(0.55, 0.95)), bend(dir, rr(22, 42)), len * 0.72, w * 0.74, depth + 1);
        if (kids === 1) put('tip', end, null, w, w, w, tip);
      }
      for (var n = 6 + Math.floor(rnd() * 6); n--;) {
        grow(new THREE.Vector3(x + rr(-0.06, 0.06), y + rr(-0.06, 0.06), 0),
             new THREE.Vector3(rr(-0.8, 0.8), rr(-0.8, 0.8), 1).normalize(), rr(0.07, 0.12), rr(0.008, 0.012), 0);
      }
    }
    function brain(x, y, d) {
      for (var n = 1 + Math.floor(rnd() * 3); n--;) {
        var s = rr(0.05, 0.13);
        put('dome', new THREE.Vector3(x + rr(-0.05, 0.05), y + rr(-0.05, 0.05), -s * 0.08), null, s, s * rr(0.85, 1.1), s * rr(0.5, 0.8),
            shade(pick(['#b07a35', '#7f9440', '#a85a35', '#c99450', '#6d8a4e', '#8f5f9e']), d));
      }
    }
    function table(x, y, d) {
      var c = shade(pick(['#8a9a6a', '#b58a5a', '#9f8fae', '#7da08d']), d), r0 = rr(0.09, 0.17), h = rr(0.05, 0.09);
      put('finger', new THREE.Vector3(x, y, 0), up, 0.014, 0.014, h, c);
      for (var tier = 0; tier < 2 + (rnd() < 0.5 ? 1 : 0); tier++) {
        put('plate', new THREE.Vector3(x + rr(-0.01, 0.01), y + rr(-0.01, 0.01), h - tier * 0.022), null, r0 * Math.pow(0.78, tier), 0, r0 * Math.pow(0.78, tier), c);
      }
    }
    function fingers(x, y, d) {
      var c = shade(pick(['#c99a6b', '#b48a9d', '#a7a46a', '#d1ad7c']), d), tip = shade('#f1e7d1', d), spread = rr(0.04, 0.08);
      for (var n = 14 + Math.floor(rnd() * 16); n--;) {
        var a = rnd() * 6.283, r = Math.sqrt(rnd()) * spread, h = rr(0.03, 0.08) * (1 - r / spread * 0.4), w = rr(0.006, 0.009);
        var at = new THREE.Vector3(x + Math.cos(a) * r, y + Math.sin(a) * r, 0), dir = bend(up, rr(0, 12));
        put('finger', at, dir, w, w, h, c); put('tip', at.clone().addScaledVector(dir, h), null, w, w, w, tip);
      }
    }
    function fan(x, y, d) {
      var c = shade(pick(['#8e3f6d', '#a4485a', '#6f4a8f', '#b0603e']), d), face = rnd() * Math.PI, side = new THREE.Vector3(Math.cos(face), Math.sin(face), 0);
      function grow(at, dir, len, w, depth) {
        put('branch', at, dir, w, w, len, c);
        if (depth === 3) return;
        for (var k = 0; k < 2; k++) {
          var turn = (k ? 1 : -1) * rr(18, 34) * Math.PI / 180, nd = dir.clone().applyAxisAngle(side.clone().cross(up).normalize(), turn).normalize();
          grow(at.clone().addScaledVector(dir, len * rr(0.6, 0.95)), nd, len * 0.7, w * 0.75, depth + 1);
        }
      }
      grow(new THREE.Vector3(x, y, 0), up.clone(), rr(0.07, 0.11), 0.005, 0);
    }
    function tubes(x, y, d) {
      var c = shade(pick(['#d2873a', '#c9a14a', '#8a5aa0', '#b9583f']), d);
      for (var n = 3 + Math.floor(rnd() * 4); n--;) {
        var r = rr(0.012, 0.024);
        put('tube', new THREE.Vector3(x + rr(-0.04, 0.04), y + rr(-0.04, 0.04), 0), bend(up, rr(0, 15)), r, r, rr(0.05, 0.13), c);
      }
    }

    // Colonies thrown at the sand and kept where they do not sit too far inside one another: dense, not stacked.
    var KINDS = [[staghorn, 0.13, 0.3], [brain, 0.1, 0.2], [table, 0.15, 0.14], [fingers, 0.08, 0.16], [fan, 0.07, 0.1], [tubes, 0.06, 0.1]];
    var placed = [];
    for (var tries = 0; tries < 2600 && placed.length < 125; tries++) {
      var roll = rnd(), kind = KINDS[0];
      for (var q = 0, acc = 0; q < KINDS.length; q++) { acc += KINDS[q][2]; if (roll < acc) { kind = KINDS[q]; break; } }
      var rad = 0.08 + Math.sqrt(rnd()) * 1.05, ang = rnd() * 6.283, x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
      if (placed.some(function (o) { return Math.hypot(o[0] - x, o[1] - y) < (o[2] + kind[1]) * 0.7; })) continue;
      placed.push([x, y, kind[1]]); kind[0](x, y, rad);
    }
    for (var n = 0; n < 520; n++) {                   // rubble between the colonies
      var rp = Math.sqrt(rnd()) * 1.6, ap = rnd() * 6.283, s = rr(0.006, 0.02);
      put('pebble', new THREE.Vector3(Math.cos(ap) * rp, Math.sin(ap) * rp, s * 0.2), null, s, s * rr(0.7, 1), s * 0.6,
          shade(pick(['#cbbd9c', '#a99c80', '#d8ccb0']), rp));
    }
    for (n = 0; n < 420; n++) {                       // seagrass where the reef thins out
      var rg = rr(1.0, 1.7), ag = rnd() * 6.283, h = rr(0.05, 0.12);
      put('blade', new THREE.Vector3(Math.cos(ag) * rg + rr(-0.05, 0.05), Math.sin(ag) * rg + rr(-0.05, 0.05), 0), bend(up, rr(0, 25)),
          rr(0.006, 0.01), 1, h, shade(pick(['#6f8f4f', '#7f9a55', '#5f7f45']), rg));
    }

    Object.keys(pieces).forEach(function (kind) {
      var list = pieces[kind], two = kind === 'tube' || kind === 'blade';
      var mesh = new THREE.InstancedMesh(shapes[kind], new THREE.MeshStandardMaterial({
        roughness: kind === 'tip' ? 0.6 : 0.85, metalness: 0, fog: false, vertexColors: kind === 'dome', envMapIntensity: 0.3,
        side: two ? THREE.DoubleSide : THREE.FrontSide }), list.length);
      list.forEach(function (it, k) {
        if (it[1]) Q.setFromUnitVectors(up, it[1]); else Q.setFromAxisAngle(up, rnd() * 6.283);
        M.compose(it[0], Q, S.set(it[2], it[3] || it[2], it[4])); mesh.setMatrixAt(k, M); mesh.setColorAt(k, it[5]);
      });
      mesh.castShadow = kind !== 'pebble' && kind !== 'blade'; mesh.receiveShadow = true;
      reef.add(mesh);
    });

    var sand = new THREE.Mesh(new THREE.CircleGeometry(25, 96), new THREE.MeshStandardMaterial({
      map: sandTexture(), color: 0x7a9e94, roughness: 1, envMapIntensity: 0.3, normalMap: rippleTexture(), normalScale: new THREE.Vector2(0.5, 0.5) }));
    sand.material.map.repeat.set(30, 30); sand.receiveShadow = true;
    var light = new THREE.Mesh(new THREE.CircleGeometry(3.2, 96), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { tex: { value: causticTexture() }, t: { value: 0 }, tint: { value: new THREE.Color(0x9fe6dd) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D tex; uniform float t; uniform vec3 tint; varying vec2 vUv; void main(){ ' +
        'vec2 p = vUv * 7.0; float a = texture2D(tex, p + vec2(t * .03, t * .02)).r; ' +
        'float b = texture2D(tex, p * 1.31 + vec2(-t * .024, t * .017)).r; ' +
        'float f = 1.0 - smoothstep(0.18, 0.5, length(vUv - 0.5)); ' +
        'gl_FragColor = vec4(tint * (min(a, b) * 1.5 + 0.2 * max(a, b)) * f * 0.3, 1.0); }',
    }));
    light.position.z = 0.002;
    reef.add(sand, light);
    scene.add(reef);
    return { group: reef, light: light };
  }

  /* The sea: a glassy surface that tints what is under it, ripples catching the studio light, and its edge lost in the
     haze; under it a faint body of water so the hull below the waterline reads as submerged from any angle. */
  function buildWater(scene) {
    var ripples = rippleTexture();
    // Two layers: an unlit tint that darkens what is under it as water does, and over it a faint sheen that only
    // carries the sun's glints off the ripples (a lit surface alone frosted the reef, David, 2026-12-10).
    var surface = new THREE.Mesh(new THREE.CircleGeometry(1, 128), new THREE.MeshBasicMaterial({
      color: SEA, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    }));
    var sheen = new THREE.Mesh(surface.geometry, new THREE.MeshPhysicalMaterial({
      color: 0x000000, roughness: 0.12, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.08,
      transparent: true, opacity: 0.35, depthWrite: false, normalMap: ripples, normalScale: new THREE.Vector2(0.25, 0.25),
      envMapIntensity: 0.5,
    }));
    surface.add(sheen);
    var volume = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1, true), new THREE.MeshBasicMaterial({
      color: DEEP, transparent: true, opacity: .14, depthWrite: false, side: THREE.BackSide,
    }));
    volume.rotation.x = Math.PI / 2;
    surface.renderOrder = volume.renderOrder = 5; sheen.renderOrder = 6;
    scene.add(surface, volume);
    return { surface: surface, volume: volume, ripples: ripples };
  }

  function buildForces(scene) {
    var f = {
      g: onTop(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: G_COLOR }))),
      b: onTop(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: B_COLOR }))),
      weight: onTop(new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 1, G_COLOR)),
      lift: onTop(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 1, B_COLOR)),
      gLine: line(G_COLOR, true), bLine: line(B_COLOR, true), lever: line(0x2b2520, false),
    };
    scene.add(f.g, f.b, f.weight, f.lift, f.gLine, f.bLine, f.lever);
    return f;
  }

  function makeMeshes(model, keelMm, clip) {
    return model.parts.map(function (p) {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(b64(p.verts, Float32Array), 3));
      g.setIndex(new THREE.BufferAttribute(b64(p.tris, Uint32Array), 1));
      g.translate(0, 0, -keelMm);
      g.computeVertexNormals();
      var mat = new THREE.MeshPhysicalMaterial(Object.assign({ side: THREE.DoubleSide, clippingPlanes: [clip], envMapIntensity: 1.2 },
                                                             materialFor(baseName(p.name))));
      var mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = true;
      return mesh;
    });
  }

  window.ScoutStage = function (el) {
    var s3 = buildScene(el), water = buildWater(s3.scene), reef = buildReef(s3.scene), forces = buildForces(s3.scene);
    var heel = new THREE.Group(), body = new THREE.Group();
    heel.add(body); s3.scene.add(heel);
    var clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e9);
    var tags = { g: overlay('xp-tag-g', 'G'), b: overlay('xp-tag-b', 'B'), gz: overlay('xp-tag-gz', '') };
    Object.keys(tags).forEach(function (k) { el.appendChild(tags[k]); });
    var cur = null, size = 1, home = null, visible = true, hasForces = false, lever = 0, ready = false;
    var spreadNow = 0, spreadTarget = 0, spreadAnim = 0;

    function placeParts(t) {
      spreadNow = t;
      body.children.forEach(function (m) { if (m.userData.spread) m.position.copy(m.userData.spread).multiplyScalar(t); });
    }
    function frame() {
      var c = new THREE.Vector3(0, 0, cur.midZ);
      s3.controls.target.copy(c);
      // A low eye, high enough to see the reef through the water and low enough to keep the horizon in the frame.
      s3.camera.position.set(size * 2.3, -size * 0.7, cur.midZ + size * 0.34);
      s3.camera.near = size / 100; s3.camera.far = size * 80; s3.camera.updateProjectionMatrix();
      s3.controls.minDistance = size * 0.8; s3.controls.maxDistance = size * 8;
      s3.controls.update();
      home = { p: s3.camera.position.clone(), t: c.clone() };
    }
    function project(v, tag) {
      var p = v.clone().project(s3.camera), w = el.clientWidth, h = el.clientHeight;
      tag.style.transform = 'translate(' + ((p.x + 1) / 2 * w).toFixed(1) + 'px,' + ((1 - p.y) / 2 * h).toFixed(1) + 'px)';
    }
    function placeTags() {
      Object.keys(tags).forEach(function (k) { tags[k].hidden = !hasForces; });
      tags.gz.hidden = !hasForces || Math.abs(lever) < 0.005;
      forces.lever.visible = !tags.gz.hidden;
      if (!hasForces) return;
      project(forces.g.position, tags.g);
      project(forces.b.position, tags.b);
      project(forces.lever.userData.mid, tags.gz);
    }
    function resize() {
      var w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      s3.renderer.setSize(w, h, false); s3.camera.aspect = w / h; s3.camera.updateProjectionMatrix();
    }
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function loop(now) {
      if (visible) {
        // The ripples drift slowly, so the surface reads as water; held still under reduced motion.
        if (!still) {
          water.ripples.offset.set((now || 0) * 0.000012, (now || 0) * 0.000007);
          reef.light.material.uniforms.t.value = (now || 0) / 1000;
        }
        s3.controls.update(); s3.renderer.render(s3.scene, s3.camera); placeTags();
      }
      requestAnimationFrame(loop);
    }
    new ResizeObserver(resize).observe(el);
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(el);
    resize(); requestAnimationFrame(loop);

    return {
      /* model: {bbox_mm, parts}; keelMm: keel height in the model frame; draftIn: waterline height above the keel. */
      show: function (model, keelMm, draftIn) {
        body.children.slice().forEach(function (m) { body.remove(m); m.geometry.dispose(); m.material.dispose(); });
        makeMeshes(model, keelMm, clip).forEach(function (m) { body.add(m); });
        heel.visible = true; ready = true;
        var lo = model.bbox_mm[0], hi = model.bbox_mm[1];
        // Spread each part away from the model centre in proportion to its distance from it, as the standalone
        // viewer does, so stacked parts separate; vertical gaps count double.
        var centre = new THREE.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2 - keelMm);
        body.children.forEach(function (m) {
          m.geometry.computeBoundingBox();
          var off = m.geometry.boundingBox.getCenter(new THREE.Vector3()).sub(centre); off.z *= 2;
          m.userData.spread = off.multiplyScalar(0.4);
        });
        // A model swapped in mid-animation keeps going where the last one was heading, not where it was cut off.
        cancelAnimationFrame(spreadAnim); placeParts(spreadNow);
        if (spreadNow !== spreadTarget) this.spread(spreadTarget, 700);
        size = new THREE.Vector3(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]).length();
        cur = { lowZ: lo[2] - keelMm, highZ: hi[2] - keelMm, midZ: 0 };
        this.float(draftIn);
        cur.midZ = (cur.lowZ + cur.highZ) / 2 - draftIn * IN;
        // The reef sits 0.6 of the model's size under its lowest point (the pod), level, whatever the hull does.
        var floor = cur.lowZ - draftIn * IN - size * 0.6;
        reef.group.scale.setScalar(size * REEF_SCALE); reef.group.position.z = floor;
        // The sun's shadow box covers the reef around the buoy, sized to this model.
        var sun = s3.sun, box = sun.shadow.camera, reach = size * 2.6;
        sun.position.copy(SUN).multiplyScalar(size * 6); sun.target.position.set(0, 0, floor);
        box.left = box.bottom = -reach; box.right = box.top = reach; box.near = size; box.far = size * 14;
        box.updateProjectionMatrix();
        var r = size * 30, depth = -floor;
        water.surface.scale.set(r, r, 1);
        water.ripples.repeat.set(r / (size * 0.3), r / (size * 0.3));
        water.volume.scale.set(size * 4, depth, size * 4); water.volume.position.z = -depth / 2;
        // The sea runs out to the haze: fog starts beyond the buoy and swallows the surface's far edge.
        s3.scene.fog.near = size * 4; s3.scene.fog.far = size * 32;
        s3.scene.children.forEach(function (o) { if (o.userData.sky) o.scale.setScalar(size * 35); });
        [forces.g, forces.b].forEach(function (m) { m.scale.setScalar(size * 0.016); });
        frame();
      },
      // A new draft (payload or ballast changed) sinks or lifts the same hull without moving the camera.
      float: function (draftIn) { body.position.z = -draftIn * IN; },
      /* deg: tilt; gzIn: righting lever at that tilt (in), positive = pushes back upright; kgIn, kbIn, draftIn: inches
         above the keel. The hull turns about the waterline centre; the true heave and sideways drift at large tilt
         are not modelled, so the forces are drawn where the simulator's lever puts them, not tracked in 3D. */
      tilt: function (deg, gzIn, kgIn, kbIn, draftIn) {
        heel.rotation.x = deg * Math.PI / 180;
        heel.updateMatrixWorld(true);
        hasForces = ready && kgIn != null; lever = gzIn;
        [forces.g, forces.b, forces.weight, forces.lift, forces.gLine, forces.bLine, forces.lever]
          .forEach(function (o) { o.visible = hasForces; });
        if (!hasForces) return;
        var g = body.localToWorld(new THREE.Vector3(0, 0, kgIn * IN));
        var by = g.y - gzIn * IN, bz = Math.min((kbIn - draftIn) * IN, -size * 0.02);
        var L = size * 0.28, span = size * 0.55;
        forces.g.position.copy(g);
        forces.b.position.set(0, by, bz);
        forces.weight.position.copy(g); forces.weight.setLength(L, L * 0.22, L * 0.14);
        forces.lift.position.set(0, by, bz); forces.lift.setLength(L, L * 0.22, L * 0.14);
        setLine(forces.gLine, new THREE.Vector3(0, g.y, g.z - span), new THREE.Vector3(0, g.y, g.z + span * 0.6));
        setLine(forces.bLine, new THREE.Vector3(0, by, bz - span * 0.6), new THREE.Vector3(0, by, bz + span));
        var lz = Math.max(g.z, bz) + span * 0.45, a = new THREE.Vector3(0, g.y, lz), b = new THREE.Vector3(0, by, lz);
        setLine(forces.lever, a, b);
        forces.lever.userData.mid = a.clone().add(b).multiplyScalar(0.5);
        tags.gz.textContent = 'GZ ' + Math.abs(gzIn).toFixed(2) + ' in';
      },
      cut: function (on) { clip.constant = on ? 0 : 1e9; },
      /* to: 0 assembled, 1 fully spread; ms: 0 to jump there. */
      spread: function (to, ms) {
        cancelAnimationFrame(spreadAnim);
        spreadTarget = to;
        if (!ms) { placeParts(to); return; }
        var from = spreadNow, t0 = performance.now();
        (function step(now) {
          var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
          placeParts(from + (to - from) * e);
          if (k < 1) spreadAnim = requestAnimationFrame(step);
        })(t0);
      },
      // While a model loads: no hull and no forces, until show() puts the new one in.
      hide: function () { ready = false; heel.visible = false; this.tilt(0, 0, null); },
      reset: function () { if (!home) return; s3.camera.position.copy(home.p); s3.controls.target.copy(home.t); s3.controls.update(); },
    };
  };
})();
