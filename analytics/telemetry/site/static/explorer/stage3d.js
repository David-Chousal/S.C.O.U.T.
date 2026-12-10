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
  var ZENITH = 0xa9c8d4, HORIZON = 0xeef2f1, DEEP = 0x0d3a42, SEA = 0x14525b;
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
    scene.environment = studioEnv(renderer);
    scene.background = new THREE.Color(HORIZON);
    scene.fog = new THREE.Fog(HORIZON, 1, 2);       // distances set per model in show()
    scene.add(skyDome());
    // The key light from the camera's side and above, as a studio would set it for this view.
    var key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(900, -900, 1100); scene.add(key);
    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.enablePan = false;
    return { renderer: renderer, scene: scene, camera: camera, controls: controls };
  }

  // The renders' studio: a dim room with soft-box panels, prefiltered for reflections (render.html's studioEnv).
  function studioEnv(renderer) {
    var env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x1a1d22, side: THREE.BackSide })));
    function panel(w, h, pos, rot, k) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) }));
      m.position.set(pos[0], pos[1], pos[2]); m.rotation.set(rot[0], rot[1], rot[2]); env.add(m);
    }
    panel(10, 6, [0, 9.5, 0], [Math.PI / 2, 0, 0], 3.2);
    panel(6, 8, [-9.5, 2, 2], [0, Math.PI / 2, 0], 1.6);
    panel(4, 8, [9.5, 1, -3], [0, -Math.PI / 2, 0], 0.9);
    panel(8, 2, [0, 0, -9.5], [0, 0, 0], 2.2);
    return new THREE.PMREMGenerator(renderer).fromScene(env, 0.04).texture;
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
  /* The sea: a glassy surface that tints what is under it, ripples catching the studio light, and its edge lost in the
     haze; under it a faint body of water so the hull below the waterline reads as submerged from any angle. */
  function buildWater(scene) {
    var ripples = rippleTexture();
    var surface = new THREE.Mesh(new THREE.CircleGeometry(1, 128), new THREE.MeshPhysicalMaterial({
      color: SEA, roughness: 0.18, metalness: 0.0, clearcoat: 0.6, clearcoatRoughness: 0.12,
      transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide,
      normalMap: ripples, normalScale: new THREE.Vector2(0.22, 0.22), envMapIntensity: 0.45,
    }));
    var volume = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1, true), new THREE.MeshBasicMaterial({
      color: DEEP, transparent: true, opacity: .14, depthWrite: false, side: THREE.BackSide,
    }));
    volume.rotation.x = Math.PI / 2;
    surface.renderOrder = volume.renderOrder = 5;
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
      var mat = new THREE.MeshPhysicalMaterial(Object.assign({ side: THREE.DoubleSide, clippingPlanes: [clip], envMapIntensity: 1.4 },
                                                             materialFor(baseName(p.name))));
      return new THREE.Mesh(g, mat);
    });
  }

  window.ScoutStage = function (el) {
    var s3 = buildScene(el), water = buildWater(s3.scene), forces = buildForces(s3.scene);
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
      // A low, near-level eye, so the horizon and the sky sit in the frame behind the buoy.
      s3.camera.position.set(size * 2.3, -size * 0.7, cur.midZ + size * 0.24);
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
        if (!still) water.ripples.offset.set((now || 0) * 0.000012, (now || 0) * 0.000007);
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
        var r = size * 30, depth = Math.max(draftIn * IN - cur.lowZ, 0) + size * 0.35;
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
