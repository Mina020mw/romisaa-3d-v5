/* fx.js: extra animation and interaction layered over the original scenes */
(function () {
  const A = window.RomisaaApp, rnd = Math.random, $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, down: false, trail: 0 };
  const style = document.createElement('style');
  style.textContent = `canvas{touch-action:none}
  .letter-line{opacity:1;transform:none;animation:none}.w{opacity:0;animation:fadeLineIn .5s ease forwards}
  .letter-card{transition:transform .25s ease}
  .air-envelope{animation:floatOrb var(--dur,5s) ease-in-out var(--del,0s) infinite alternate,arrive .9s cubic-bezier(.2,1.6,.4,1) var(--in,0s) backwards}
  .env-paper{display:none}
  .air-message-modal{z-index:48;padding:72px 20px 28px;background:rgba(6,4,7,.72);animation:letterSlideUp 1s cubic-bezier(.22,1,.36,1) both}
  .air-message-card{max-width:880px;width:100%;height:min(475px,74vh);display:flex;align-items:center;justify-content:center;padding:30px 34px;overflow-y:auto;border:0;border-radius:10px;background:#f5efe6;box-shadow:0 24px 70px rgba(0,0,0,.75),0 0 0 1px rgba(255,255,255,.35),inset 0 0 40px rgba(180,150,120,.16);animation:none;transition:transform .25s ease}
  .air-card-glow{display:none}
  .air-message-text{color:#231815;text-shadow:none;text-align:center;margin:auto;font-size:clamp(34px,4vw,48px);line-height:1.8}
  .air-close-btn{width:34px;height:34px;font-size:14px;color:#241a18;background:transparent;border-color:rgba(36,26,24,.3)}
  @keyframes arrive{from{opacity:0;scale:0;rotate:-90deg}}`;
  document.head.appendChild(style);

  // Heart trail and bursts on every touch
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60';
  document.body.appendChild(cv);
  let parts = [], last = 0;
  function burst(x, y, n, power) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28, s = power * (0.3 + rnd());
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - power * 0.5, life: 1, size: 8 + rnd() * 14,
        color: ['#e11d48', '#fb7185', '#fda4af', '#fbbf24'][(rnd() * 4) | 0] });
    }
  }
  (function draw(now) {
    requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
    g.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter((p) => (p.life -= dt * 0.9) > 0);
    for (const p of parts) {
      p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.globalAlpha = p.life; g.fillStyle = p.color; g.font = `${p.size}px serif`; g.fillText('♥', p.x, p.y);
    }
  })(0);
  addEventListener('pointerdown', (e) => { Object.assign(ptr, { x: e.clientX, y: e.clientY, down: true }); burst(ptr.x, ptr.y, 6, 90); }, true);
  addEventListener('pointerup', () => (ptr.down = false), true);
  addEventListener('pointercancel', () => (ptr.down = false), true);
  addEventListener('pointermove', (e) => {
    ptr.x = e.clientX; ptr.y = e.clientY;
    if (ptr.down && performance.now() - ptr.trail > 45) { ptr.trail = performance.now(); burst(ptr.x, ptr.y, 1, 30); }
    for (const card of [$('#letter-card'), $('#air-message-card')])
      card.style.transform = `perspective(900px) rotateY(${(ptr.x / innerWidth - 0.5) * 9}deg) rotateX(${(0.5 - ptr.y / innerHeight) * 7}deg)`;
  }, true);

  // Scene 1: tilting envelope, petals that dodge the finger, word by word letter
  let word = 0;
  document.querySelectorAll('.letter-line').forEach((line) => {
    line.innerHTML = line.textContent.trim().split(/\s+/)
      .map((w) => `<span class="w" style="animation-delay:${(0.4 + word++ * 0.09).toFixed(2)}s">${w}</span>`).join(' ');
  });
  $('.letter-photo').addEventListener('click', (e) => burst(e.clientX, e.clientY, 40, 220));
  const s1 = A.Scene1Envelope.prototype, up1 = s1.update, open1 = s1.triggerOpen;
  s1.update = function (dt) {
    up1.call(this, dt);
    this.tx = (this.tx || 0) + ((ptr.x / innerWidth - 0.5) * 2 - (this.tx || 0)) * 0.06;
    this.ty = (this.ty || 0) + ((ptr.y / innerHeight - 0.5) * 2 - (this.ty || 0)) * 0.06;
    for (const p of this.petals) {
      const dx = p.x * innerWidth - ptr.x, dy = p.y * innerHeight - ptr.y, d = Math.hypot(dx, dy);
      if (ptr.down && d < 110 && d > 1) { p.x += (dx / d) * dt * 0.5; p.y += (dy / d) * dt * 0.3; p.rot += dt * 6; }
    }
  };
  s1.triggerOpen = function () { if (!this.opened) burst(innerWidth / 2, innerHeight / 2, 70, 300); open1.call(this); };

  // Scene 2: tap the sky to launch a firework, plus shooting stars
  let show = null, seen = 0;
  const s2 = A.Scene2Fireworks.prototype, r2 = s2.render;
  s2.render = function (ctx, w, h, t) {
    show = this; seen = performance.now(); r2.call(this, ctx, w, h, t);
    const k = (t % 4) / 0.8;
    if (k < 1) {
      const x = w * (0.15 + ((Math.floor(t / 4) * 0.37) % 0.6)) + k * w * 0.3, y = h * 0.08 + k * h * 0.12;
      const line = ctx.createLinearGradient(x - 70, y - 28, x, y);
      line.addColorStop(0, 'transparent'); line.addColorStop(1, `rgba(255,255,255,${1 - k})`);
      ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 70, y - 28); ctx.lineTo(x, y); ctx.stroke();
    }
  };
  $('#canvas-2d').addEventListener('click', (e) => {
    if (show && performance.now() - seen < 100)
      show.rockets.push({ x: e.clientX / innerWidth, y: 0.78, targetY: Math.min(0.66, e.clientY / innerHeight), vy: -0.55, isMain: false, trail: [] });
  });

  function heartTexture(color) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); x.font = '96px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = color; x.shadowBlur = 24; x.fillStyle = color; x.fillText('♥', 64, 68);
    return new THREE.CanvasTexture(c);
  }

  // Scene 3: globe grows in, heart on Egypt, orbiting heart, pinch or wheel zoom
  const s3 = A.Scene3Globe.prototype, init3 = s3.init, mount3 = s3.mount, loop3 = s3.loop;
  s3.init = function () {
    if (this.renderer) return;
    init3.call(this);
    const mat = new THREE.SpriteMaterial({ map: heartTexture('#ff2d55'), transparent: true });
    const theta = ((31 + 180) * Math.PI) / 180, phi = ((90 - 28) * Math.PI) / 180, r = 1.09;
    this.home = new THREE.Sprite(mat);
    this.home.position.set(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
    this.moon = new THREE.Sprite(mat);
    this.globeGroup.add(this.home); this.scene.add(this.moon);
    this.zoom = 1; let pinch = 0;
    const setZoom = (v) => (this.zoom = clamp(v, 0.6, 1.4));
    this.container.addEventListener('wheel', (e) => setZoom(this.zoom + e.deltaY * 0.001), { passive: true });
    this.container.addEventListener('touchmove', (e) => {
      if (e.touches.length < 2) return;
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (pinch) setZoom((this.zoom * pinch) / d);
      pinch = d;
    }, { passive: true });
    this.container.addEventListener('touchend', () => (pinch = 0));
  };
  s3.mount = function () { this.born = performance.now(); mount3.call(this); };
  s3.loop = function () {
    if (this.active) {
      const t = (performance.now() - this.born) / 1000, k = 1 - Math.pow(1 - Math.min(1, t / 2), 3);
      this.globeGroup.scale.setScalar(0.1 + 0.9 * k);
      // keeps the whole globe on narrow phone screens
      this.camera.position.z = Math.max(3.65, 3 / this.camera.aspect) * this.zoom;
      this.home.scale.setScalar(0.14 + Math.abs(Math.sin(t * 3)) * 0.05);
      this.moon.position.set(Math.cos(t * 0.8) * 1.36, Math.sin(t * 0.8) * 0.35, Math.sin(t * 0.8) * 1.36);
      this.moon.scale.setScalar(0.18);
    }
    loop3.call(this);
  };

  // Scene 4: butterflies, tap to release more, drag to look around
  function wingMaterial() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), grad = x.createRadialGradient(0, 64, 4, 0, 64, 125);
    grad.addColorStop(0, '#3b0010'); grad.addColorStop(0.4, '#e11d48'); grad.addColorStop(0.85, '#fb7185'); grad.addColorStop(1, '#4c0519');
    x.fillStyle = grad; x.beginPath(); x.moveTo(0, 60);
    x.bezierCurveTo(40, -5, 135, -5, 118, 40); x.bezierCurveTo(108, 66, 60, 64, 4, 66);
    x.bezierCurveTo(80, 66, 118, 90, 90, 118); x.bezierCurveTo(62, 134, 20, 110, 0, 70); x.fill();
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), alphaTest: 0.4, side: THREE.DoubleSide });
  }
  const s4 = A.Scene4Garden.prototype, init4 = s4.init, mount4 = s4.mount, loop4 = s4.loop,
    build4 = s4.buildFloatingMessageOrbs, toggle4 = s4.toggleAirEnvelope;
  s4.addButterfly = function (from) {
    const geo = this.wingGeo, b = new THREE.Group();
    const right = new THREE.Mesh(geo, this.wingMat), left = new THREE.Mesh(geo, this.wingMat);
    left.scale.x = -1; b.add(right, left);
    b.userData = { right, left, seed: rnd() };
    if (from) b.position.copy(from);
    else b.position.set((rnd() - 0.5) * 10, 1 + rnd() * 2, (rnd() - 0.5) * 8);
    this.scene.add(b); this.flock.push(b);
    if (this.flock.length > 40) this.scene.remove(this.flock.shift());
  };
  s4.init = function () {
    if (this.renderer) return;
    init4.call(this);
    this.wingGeo = new THREE.PlaneGeometry(0.28, 0.32); this.wingGeo.translate(0.14, 0, 0);
    this.wingMat = wingMaterial(); this.flock = [];
    for (let i = 0; i < 16; i++) this.addButterfly();
    let start = null;
    this.container.addEventListener('pointerdown', (e) => { if (this.active) start = { x: e.clientX, y: e.clientY, moved: 0 }; });
    addEventListener('pointermove', (e) => {
      if (!start || !this.active) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      start.x = e.clientX; start.y = e.clientY; start.moved += Math.abs(dx) + Math.abs(dy);
    });
    addEventListener('pointerup', (e) => {
      if (start && this.active && start.moved < 10) {
        const p = new THREE.Vector3((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5)
          .unproject(this.camera).sub(this.camera.position).normalize().multiplyScalar(5).add(this.camera.position);
        for (let i = 0; i < 4; i++) this.addButterfly(p);
        this.sound.playSparkle();
      }
      start = null;
    });
  };
  s4.mount = function () { this.last = 0; mount4.call(this); };
  s4.loop = function () {
    if (this.active) {
      const t = performance.now() / 1000;
      for (const b of this.flock) {
        const k = b.userData.seed, a = k * 40 + t * (0.3 + k * 0.4);
        b.position.lerp(new THREE.Vector3(Math.cos(a) * (2 + k * 4), 1.1 + k * 2 + Math.sin(t * 2 + k * 9) * 0.3, Math.sin(a) * (2 + k * 4) - 2), 0.012);
        b.quaternion.copy(this.camera.quaternion); b.rotateX(-0.6); b.rotateZ(Math.sin(t + k * 20) * 0.6);
        const flap = 0.2 + Math.abs(Math.sin(t * 9 + k * 50));
        b.userData.right.rotation.y = -flap; b.userData.left.rotation.y = flap;
      }
    }
    loop4.call(this);
  };
  s4.buildFloatingMessageOrbs = function () {
    build4.call(this);
    document.querySelectorAll('.air-envelope').forEach((env, i) => {
      env.style.setProperty('--in', `${i * 0.09}s`);
      if (innerWidth < 740) { env.style.left = `${14 + (i % 4) * 24}%`; env.style.top = `${23 + Math.floor(i / 4) * 15}%`; }
    });
  };
  const closeLetter = (e) => {
    if (e.target.id === 'air-message-modal' || e.target.closest('#btn-close-air-msg'))
      document.querySelectorAll('.air-envelope.open').forEach((el) => el.classList.remove('open'));
  };
  $('#air-message-modal').addEventListener('click', closeLetter);
  s4.toggleAirEnvelope = function (i, env) {
    const before = this.openedSet.size;
    toggle4.call(this, i, env);
    if (!env.classList.contains('open')) return;
    // full screen letter, same paper as scene 1
    $('#air-message-text').innerHTML = env.querySelector('.env-paper').textContent.trim().split(/\s+/)
      .map((w, n) => `<span class="w" style="animation-delay:${(0.35 + n * 0.12).toFixed(2)}s">${w}</span>`).join(' ');
    $('#air-message-modal').classList.remove('hidden');
    if (before < 16 && this.openedSet.size === 16)
      for (let n = 0; n < 8; n++) setTimeout(() => burst(rnd() * innerWidth, rnd() * innerHeight * 0.6, 40, 240), n * 250);
  };
})();
