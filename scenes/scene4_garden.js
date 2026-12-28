(function () {
  const FLOATING_MESSAGES = [
    'وجودك محلي ايامي',
    'ضحكتك احلى حاجة في يومي',
    'لو الدنيا كلها زحمة انا شايفك انتي',
    'بحب تفاصيلك كلها حتى زعلك',
    'انتي المكان اللي برتاحله',
    'سيبي الموبايل وارجعي ذاكري بعد الجملة دي',
    'انتي اشطر مما انتي فاكرة',
    'تعبك ده مش هيروح على الفاضي',
    'مش مطلوب تبقي مثالية كفاية تحاولي',
    'خطوتك الصغيرة النهاردة ليها قيمة',
    'انا سامعك ومش هزهق',
    'متشيليش كل ده لوحدك',
    'مش لازم تبقي قوية طول الوقت',
    'احكيلي حتى لو الحاجة صغيرة',
    'يومك مكانش حلو بكرة فرصة جديدة',
    'متقارنيش نفسك بحد انتي ليكي طريقتك',
  ];

  /**
   * Procedurally paints 6 distinct flower varieties (Rose, Peony, Marigold,
   * Lily, Cosmos, Lavender) into a 3x2 texture atlas so the garden looks lush
   * and painterly with zero external image dependencies.
   */
  function createFlowerAtlas() {
    const size = 1024;
    const cell = size / 3;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = (size / 3) * 2;
    const ctx = c.getContext('2d');

    const palettes = [
      ['#9f1239', '#e11d48', '#fda4af'], // Deep Crimson Rose
      ['#be185d', '#f472b6', '#fbcfe8'], // Pink Peony
      ['#c2410c', '#f97316', '#fde047'], // Warm Marigold
      ['#e2e8f0', '#ffffff', '#fef08a'], // White Lily
      ['#db2777', '#fb7185', '#fef08a'], // Magenta Cosmos
      ['#6d28d9', '#a78bfa', '#ede9fe'], // Lavender Bloom
    ];

    for (let idx = 0; idx < 6; idx++) {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = col * cell + cell / 2;
      const cy = row * cell + cell / 2;
      const [dark, mid, light] = palettes[idx];

      ctx.save();
      ctx.translate(cx, cy);

      // Soft outer glow
      const glow = ctx.createRadialGradient(0, 0, cell * 0.05, 0, 0, cell * 0.44);
      glow.addColorStop(0, mid);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, cell * 0.44, 0, Math.PI * 2);
      ctx.fill();

      // Layered petals
      const rings = 3;
      for (let r = rings; r >= 1; r--) {
        const count = 6 + r * 3;
        const radius = cell * (0.11 * r + 0.06);
        for (let p = 0; p < count; p++) {
          const ang = (p / count) * Math.PI * 2 + r * 0.4;
          ctx.save();
          ctx.rotate(ang);
          const pGrad = ctx.createLinearGradient(0, 0, radius, 0);
          pGrad.addColorStop(0, dark);
          pGrad.addColorStop(0.55, mid);
          pGrad.addColorStop(1, light);
          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.ellipse(radius * 0.55, 0, radius * 0.48, radius * 0.28, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Golden center
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, cell * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createFireflyTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.3, 'rgba(254, 240, 138, 0.9)');
    grad.addColorStop(0.7, 'rgba(244, 114, 182, 0.35)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  /**
   * Samples points from "for you" + 3 heart outlines on a 2D canvas so
   * fireflies can swarm into the exact starry sky formation from Video 4.
   */
  function sampleSkyTextTargets(count) {
    const c = document.createElement('canvas');
    c.width = 700;
    c.height = 280;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.fillStyle = '#fff';
    ctx.font = 'italic 700 104px "Fira Code", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('for you', 350, 175);

    // Draw 3 small heart outlines above
    const drawHeartOutline = (hx, hy, sc) => {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3) * sc + hx;
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * sc + hy;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    };
    drawHeartOutline(140, 82, 1.8);
    drawHeartOutline(320, 56, 2.2);
    drawHeartOutline(540, 92, 1.7);

    const img = ctx.getImageData(0, 0, c.width, c.height).data;
    const lit = [];
    for (let y = 0; y < c.height; y += 2) {
      for (let x = 0; x < c.width; x += 2) {
        if (img[(y * c.width + x) * 4] > 128) {
          lit.push([
            ((x / c.width) - 0.5) * 14,
            ((1 - y / c.height) - 0.5) * 5.6 + 4.8,
          ]);
        }
      }
    }

    const targets = [];
    for (let i = 0; i < count; i++) {
      const pick = lit[Math.floor(Math.random() * lit.length)] || [0, 5];
      targets.push(new THREE.Vector3(pick[0], pick[1], -10.5 + (Math.random() - 0.5) * 0.6));
    }
    return targets;
  }

  class Scene4Garden {
    constructor(container, sound) {
      this.container = container;
      this.sound = sound;
      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.skyMat = null;
      this.grassMat = null;
      this.flowerMat = null;
      this.fireflies = null;
      this.fireflyTargets = [];
      this.fireflyStarts = [];
      this.elapsed = 0;
      this.rafId = null;
      this.active = false;
      this.messagesShown = false;
      this.openedSet = new Set();
    }

    init() {
      if (this.renderer) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(54, w / h, 0.1, 160);
      this.camera.position.set(0, 26, 22);

      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // 1. Dynamic Sky Dome (Golden Hour -> Sunset -> Starry Night + Moon)
      const skyGeo = new THREE.SphereGeometry(90, 32, 24);
      this.skyMat = new THREE.ShaderMaterial({
        uniforms: {
          uDusk: { value: 0 },
          uNight: { value: 0 },
          uTime: { value: 0 },
        },
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vDir;
          uniform float uDusk;
          uniform float uNight;
          uniform float uTime;

          float hash(vec3 p) {
            p = fract(p * 0.3183099 + 0.1);
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }

          void main() {
            float h = clamp(vDir.y, 0.0, 1.0);
            vec3 goldenTop = vec3(0.45, 0.35, 0.32);
            vec3 goldenHor = vec3(0.92, 0.64, 0.38);
            vec3 goldenSky = mix(goldenHor, goldenTop, pow(h, 0.6));

            vec3 sunsetTop = vec3(0.16, 0.10, 0.25);
            vec3 sunsetHor = vec3(0.95, 0.42, 0.36);
            vec3 sunsetSky = mix(sunsetHor, sunsetTop, pow(h, 0.55));

            vec3 nightTop = vec3(0.02, 0.03, 0.08);
            vec3 nightHor = vec3(0.09, 0.08, 0.18);
            vec3 nightSky = mix(nightHor, nightTop, pow(h, 0.65));

            vec3 col = mix(goldenSky, sunsetSky, uDusk);
            col = mix(col, nightSky, uNight);

            // Stars at night
            if (uNight > 0.05 && vDir.y > 0.02) {
              float s = hash(floor(vDir * 240.0));
              if (s > 0.9945) {
                float twinkle = 0.6 + 0.4 * sin(uTime * 3.0 + s * 100.0);
                col += vec3(0.9, 0.93, 1.0) * uNight * twinkle;
              }
            }

            // Rising Full Moon
            vec3 moonDir = normalize(vec3(0.32, mix(-0.1, 0.38, uNight), -0.88));
            float mDist = distance(normalize(vDir), moonDir);
            float moonDisc = smoothstep(0.048, 0.041, mDist);
            float moonGlow = exp(-mDist * 14.0) * 0.45;
            col += vec3(1.0, 0.97, 0.88) * (moonDisc + moonGlow) * uNight;

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      this.scene.add(new THREE.Mesh(skyGeo, this.skyMat));

      // 2. Lush Ground Plane
      const groundGeo = new THREE.CircleGeometry(45, 48);
      groundGeo.rotateX(-Math.PI / 2);
      const groundMat = new THREE.MeshBasicMaterial({ color: 0x101c0b });
      this.scene.add(new THREE.Mesh(groundGeo, groundMat));

      // 3. Swaying Instanced Grass (~14,000 blades)
      const bladeGeo = new THREE.PlaneGeometry(0.06, 0.72, 1, 3);
      bladeGeo.translate(0, 0.36, 0);
      const grassCount = 14000;
      this.grassMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uNight: { value: 0 },
        },
        side: THREE.DoubleSide,
        vertexShader: `
          varying float vY;
          uniform float uTime;
          void main() {
            vY = position.y / 0.72;
            vec4 worldBase = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            vec3 pos = position;
            float sway = sin(uTime * 1.6 + worldBase.x * 0.5 + worldBase.z * 0.4) * 0.14 * vY * vY;
            pos.x += sway;
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          varying float vY;
          uniform float uNight;
          void main() {
            vec3 dayCol = mix(vec3(0.08, 0.24, 0.06), vec3(0.45, 0.62, 0.20), vY);
            vec3 nightCol = mix(vec3(0.02, 0.06, 0.04), vec3(0.12, 0.28, 0.18), vY);
            gl_FragColor = vec4(mix(dayCol, nightCol, uNight), 1.0);
          }
        `,
      });
      const grassMesh = new THREE.InstancedMesh(bladeGeo, this.grassMat, grassCount);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < grassCount; i++) {
        const r = Math.sqrt(Math.random()) * 24;
        const a = Math.random() * Math.PI * 2;
        dummy.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        dummy.rotation.y = Math.random() * Math.PI;
        dummy.scale.set(1, 0.65 + Math.random() * 0.9, 1);
        dummy.updateMatrix();
        grassMesh.setMatrixAt(i, dummy.matrix);
      }
      this.scene.add(grassMesh);

      // 4. 650 Glowing Day-to-Night Flowers
      const atlas = createFlowerAtlas();
      const flowerCount = 650;
      const fPositions = [];
      const fSeeds = [];
      const fTypes = [];

      for (let i = 0; i < flowerCount; i++) {
        const r = 0.8 + Math.sqrt(Math.random()) * 21;
        const a = Math.random() * Math.PI * 2;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const y = 0.45 + Math.random() * 0.55;
        fPositions.push(x, y, z);
        fSeeds.push(Math.random());
        fTypes.push(Math.floor(Math.random() * 6));
      }

      const fGeo = new THREE.BufferGeometry();
      fGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPositions, 3));
      fGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(fSeeds, 1));
      fGeo.setAttribute('aType', new THREE.Float32BufferAttribute(fTypes, 1));

      this.flowerMat = new THREE.ShaderMaterial({
        uniforms: {
          uAtlas: { value: atlas },
          uNight: { value: 0 },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: `
          attribute float aSeed;
          attribute float aType;
          varying float vType;
          varying float vSeed;
          uniform float uTime;
          void main() {
            vType = aType;
            vSeed = aSeed;
            vec3 p = position;
            p.x += sin(uTime * 1.4 + aSeed * 12.0) * 0.06;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = (220.0 + aSeed * 110.0) / -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform sampler2D uAtlas;
          uniform float uNight;
          varying float vType;
          varying float vSeed;
          void main() {
            float colIdx = mod(vType, 3.0);
            float rowIdx = floor(vType / 3.0);
            vec2 uv = vec2(
              (colIdx + gl_PointCoord.x) / 3.0,
              (rowIdx + (1.0 - gl_PointCoord.y)) / 2.0
            );
            vec4 tex = texture2D(uAtlas, uv);
            if (tex.a < 0.08) discard;

            float k = smoothstep(0.0, 1.0, clamp((uNight - vSeed * 0.35) / 0.65, 0.0, 1.0));
            vec3 glowCol = tex.rgb * (1.25 + 0.65 * k) + vec3(0.18, 0.05, 0.14) * k;
            gl_FragColor = vec4(mix(tex.rgb, glowCol, k), tex.a);
          }
        `,
      });
      this.scene.add(new THREE.Points(fGeo, this.flowerMat));

      // 5. Fireflies swarming into "for you" + Hearts in the night sky
      const ffCount = 900;
      this.fireflyTargets = sampleSkyTextTargets(ffCount);
      const ffPos = new Float32Array(ffCount * 3);
      this.fireflyStarts = [];
      for (let i = 0; i < ffCount; i++) {
        const sx = (Math.random() - 0.5) * 24;
        const sy = 0.4 + Math.random() * 4.5;
        const sz = (Math.random() - 0.5) * 18 - 3;
        this.fireflyStarts.push(new THREE.Vector3(sx, sy, sz));
        ffPos[i * 3] = sx;
        ffPos[i * 3 + 1] = sy;
        ffPos[i * 3 + 2] = sz;
      }

      const ffGeo = new THREE.BufferGeometry();
      ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
      const ffMat = new THREE.PointsMaterial({
        map: createFireflyTexture(),
        color: 0xfef08a,
        size: 0.22,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.fireflies = new THREE.Points(ffGeo, ffMat);
      this.scene.add(this.fireflies);

      this.buildFloatingMessageOrbs();
    }

    buildFloatingMessageOrbs() {
      const layer = document.getElementById('floating-messages-layer');
      if (!layer) return;
      layer.innerHTML = '';

      // Organic non-overlapping scatter across the sky & upper garden
      const positions = [
        [14, 24], [27, 19], [41, 22], [58, 20], [72, 23], [86, 26],
        [18, 40], [33, 36], [49, 38], [66, 35], [82, 41],
        [15, 56], [31, 52], [52, 55], [69, 51], [85, 57],
      ];

      FLOATING_MESSAGES.forEach((text, i) => {
        const [px, py] = positions[i];
        const env = document.createElement('div');
        env.className = 'air-envelope';
        env.setAttribute('role', 'button');
        env.setAttribute('tabindex', '0');
        env.setAttribute('aria-label', `Open floating letter ${i + 1}`);
        env.style.left = `${px + (Math.random() - 0.5) * 4}%`;
        env.style.top = `${py + (Math.random() - 0.5) * 4}%`;
        env.style.setProperty('--dur', `${4 + Math.random() * 2.5}s`);
        env.style.setProperty('--del', `${-Math.random() * 4}s`);

        env.innerHTML = `
          <div class="env-paper" dir="rtl" lang="ar">${text}</div>
          <div class="env-body">
            <div class="env-flap"></div>
            <div class="env-seal"></div>
          </div>
        `;

        env.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleAirEnvelope(i, env);
        });
        layer.appendChild(env);
      });
    }

    toggleAirEnvelope(idx, envEl) {
      const wasOpen = envEl.classList.contains('open');
      // Close any other currently open envelope so the sky stays clean
      document.querySelectorAll('.air-envelope.open').forEach((el) => {
        if (el !== envEl) el.classList.remove('open');
      });

      if (wasOpen) {
        envEl.classList.remove('open');
      } else {
        this.sound.playSparkle();
        envEl.classList.add('open', 'opened');
        this.openedSet.add(idx);
        this.updateCounter();
      }
    }

    updateCounter() {
      const el = document.getElementById('msg-counter');
      if (el) el.textContent = `${this.openedSet.size} / ${FLOATING_MESSAGES.length}`;
    }

    mount() {
      this.init();
      this.active = true;
      this.elapsed = 0;
      this.messagesShown = false;
      this.openedSet.clear();
      this.updateCounter();

      const intro = document.getElementById('garden-intro');
      const layer = document.getElementById('floating-messages-layer');
      const prompt = document.getElementById('garden-prompt');
      const footer = document.getElementById('garden-footer');
      if (intro) intro.classList.remove('fade-away');
      if (layer) layer.classList.add('hidden');
      if (prompt) prompt.classList.add('hidden');
      if (footer) footer.classList.add('hidden');

      this.buildFloatingMessageOrbs();
      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);
      this.onResize();
      this.loop();
    }

    unmount() {
      this.active = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    onResize() {
      if (!this.renderer || !this.camera) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    loop() {
      if (!this.active) return;
      this.rafId = requestAnimationFrame(() => this.loop());
      const now = performance.now();
      this.elapsed += Math.min(0.05, (now - (this.last || now)) / 1000);
      this.last = now;
      const t = this.elapsed;

      // Fade out intro title after spiral descent
      if (t > 4.2) {
        const intro = document.getElementById('garden-intro');
        if (intro && !intro.classList.contains('fade-away')) {
          intro.classList.add('fade-away');
        }
      }

      // Camera choreography: Spiral descent -> Orbit bouquet -> Gaze up at night sky
      if (t < 4.8) {
        const k = t / 4.8;
        const ease = 1 - Math.pow(1 - k, 3);
        const angle = (1 - ease) * 1.4;
        const dist = 20 * (1 - ease) + 6.5 * ease;
        this.camera.position.set(
          Math.sin(angle) * dist,
          24 * (1 - ease) + 1.55 * ease,
          Math.cos(angle) * dist
        );
        this.camera.lookAt(0, 1.0, 0);
      } else if (t < 10.5) {
        const k = (t - 4.8) / 5.7;
        const ang = k * 1.1;
        this.camera.position.set(
          Math.sin(ang) * 6.2,
          1.45 + Math.sin(k * Math.PI) * 0.35,
          Math.cos(ang) * 6.2
        );
        this.camera.lookAt(0, 1.15, -2.0);
      } else {
        const k = Math.min(1, (t - 10.5) / 4.5);
        const sway = 0;
        this.camera.position.set(sway, 1.45, 6.2 - k * 0.8);
        this.camera.lookAt(0, 1.3 + k * 2.5, -8.5);
      }

      // Sky & flower lighting transitions
      const dusk = Math.max(0, Math.min(1, (t - 5.5) / 4.0));
      const night = Math.max(0, Math.min(1, (t - 9.0) / 4.5));

      this.skyMat.uniforms.uDusk.value = dusk;
      this.skyMat.uniforms.uNight.value = night;
      this.skyMat.uniforms.uTime.value = t;
      this.grassMat.uniforms.uTime.value = t;
      this.grassMat.uniforms.uNight.value = night;
      this.flowerMat.uniforms.uTime.value = t;
      this.flowerMat.uniforms.uNight.value = night;

      // Fireflies swarm into "for you" & hearts
      const ffAppear = Math.max(0, Math.min(1, (t - 11.0) / 2.5));
      const ffForm = Math.max(0, Math.min(1, (t - 12.2) / 3.8));
      const formEase = 1 - Math.pow(1 - ffForm, 3);
      this.fireflies.material.opacity = ffAppear * 0.92;

      const posAttr = this.fireflies.geometry.attributes.position;
      for (let i = 0; i < this.fireflyTargets.length; i++) {
        const st = this.fireflyStarts[i];
        const tg = this.fireflyTargets[i];
        const wander = (1 - formEase) * 0.4 + 0.04;
        posAttr.setXYZ(
          i,
          st.x + (tg.x - st.x) * formEase + Math.sin(t * 1.8 + i) * wander,
          st.y + (tg.y - st.y) * formEase + Math.cos(t * 1.5 + i * 0.7) * wander,
          st.z + (tg.z - st.z) * formEase
        );
      }
      posAttr.needsUpdate = true;

      // Show floating clickable Arabic messages after fireflies settle
      if (t > 15.8 && !this.messagesShown) {
        this.messagesShown = true;
        const layer = document.getElementById('floating-messages-layer');
        const prompt = document.getElementById('garden-prompt');
        const footer = document.getElementById('garden-footer');
        if (layer) layer.classList.remove('hidden');
        if (prompt) prompt.classList.remove('hidden');
        if (footer) footer.classList.remove('hidden');
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.RomisaaApp = window.RomisaaApp || {};
  window.RomisaaApp.Scene4Garden = Scene4Garden;
})();
