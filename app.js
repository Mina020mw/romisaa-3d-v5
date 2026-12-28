(function () {
  const {
    SoundEngine,
    Scene1Envelope,
    Scene2Fireworks,
    Scene3Globe,
    Scene4Garden,
  } = window.RomisaaApp;

  const SUBTITLES = [
    'I · A Letter For You',
    'II · Christmas Fireworks',
    'III · The World',
    'IV · Her Garden',
  ];

  const canvas2d = document.getElementById('canvas-2d');
  const ctx2d = canvas2d.getContext('2d');
  const container3d = document.getElementById('canvas-3d');
  const veil = document.getElementById('transition-veil');

  const sound = new SoundEngine();
  const scene1 = new Scene1Envelope(sound);
  const scene2 = new Scene2Fireworks(sound);
  const scene3 = new Scene3Globe(container3d);
  const scene4 = new Scene4Garden(container3d, sound);

  let currentScene = 0; // 0: Envelope, 1: Fireworks, 2: Globe, 3: Garden
  let transitioning = false;
  let lastTime = performance.now();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas2d.width = w * dpr;
    canvas2d.height = h * dpr;
    canvas2d.style.width = `${w}px`;
    canvas2d.style.height = `${h}px`;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

    scene3.onResize();
    scene4.onResize();
  }

  function hideAllOverlays() {
    document.getElementById('scene1-hint')?.classList.add('hidden');
    document.getElementById('scene1-letter-overlay')?.classList.add('hidden');
    document.getElementById('scene2-footer')?.classList.add('hidden');
    document.getElementById('scene3-overlay')?.classList.add('hidden');
    document.getElementById('scene4-overlay')?.classList.add('hidden');
    document.getElementById('air-message-modal')?.classList.add('hidden');
    document.getElementById('ending-overlay')?.classList.add('hidden');
  }

  function goToScene(index, useZoom = true) {
    if (transitioning) return;
    transitioning = true;
    sound.start();

    if (useZoom) {
      canvas2d.style.transform = 'scale(1.14)';
      container3d.style.transform = 'scale(1.14)';
      veil.classList.add('active');
    }

    setTimeout(() => {
      // Unmount previous 3D scene if any
      scene3.unmount();
      scene4.unmount();
      hideAllOverlays();

      currentScene = index;
      document.getElementById('scene-subtitle').textContent = SUBTITLES[index] || '';
      document.querySelectorAll('.scene-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
      });

      if (index === 0) {
        container3d.classList.remove('active');
        canvas2d.style.opacity = '1';
        scene1.reset();
      } else if (index === 1) {
        container3d.classList.remove('active');
        canvas2d.style.opacity = '1';
        scene2.reset();
      } else if (index === 2) {
        canvas2d.style.opacity = '0';
        container3d.classList.add('active');
        scene3.mount();
        document.getElementById('scene3-overlay')?.classList.remove('hidden');
      } else if (index === 3) {
        canvas2d.style.opacity = '0';
        container3d.classList.add('active');
        scene4.mount();
        document.getElementById('scene4-overlay')?.classList.remove('hidden');
      }

      canvas2d.style.transform = 'scale(1)';
      container3d.style.transform = 'scale(1)';

      setTimeout(() => {
        veil.classList.remove('active');
        transitioning = false;
      }, 150);
    }, useZoom ? 650 : 0);
  }

  // Click / Tap for Scene 1 Envelope & audio unlock
  canvas2d.addEventListener('click', (e) => {
    sound.start();
    if (currentScene === 0) {
      scene1.handleClick(e.clientX, e.clientY, window.innerWidth, window.innerHeight);
    }
  });

  // Navigation buttons
  document.getElementById('btn-to-scene2')?.addEventListener('click', () => goToScene(1, true));
  document.getElementById('btn-to-scene3')?.addEventListener('click', () => goToScene(2, true));
  document.getElementById('btn-to-scene4')?.addEventListener('click', () => goToScene(3, true));

  document.getElementById('btn-to-ending')?.addEventListener('click', () => {
    sound.playSparkle();
    document.getElementById('ending-overlay')?.classList.remove('hidden');
  });

  document.getElementById('btn-replay-all')?.addEventListener('click', () => {
    goToScene(0, true);
  });

  document.getElementById('btn-replay')?.addEventListener('click', () => {
    goToScene(currentScene, true);
  });

  document.querySelectorAll('.scene-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.scene);
      if (idx !== currentScene) goToScene(idx, true);
    });
  });

  // Sound toggle
  document.getElementById('btn-sound')?.addEventListener('click', () => {
    sound.start();
    const muted = sound.toggleMute();
    document.getElementById('sound-label').textContent = muted ? 'Sound Off' : 'Sound On';
    document.getElementById('sound-icon').textContent = muted ? '✕' : '♪';
  });

  // Close mid-air message modal
  document.getElementById('btn-close-air-msg')?.addEventListener('click', () => {
    document.getElementById('air-message-modal')?.classList.add('hidden');
  });
  document.getElementById('air-message-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'air-message-modal') {
      document.getElementById('air-message-modal')?.classList.add('hidden');
    }
  });

  // 2D Render Loop (for Scene 1 & Scene 2)
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = now / 1000;

    if (currentScene === 0) {
      scene1.update(dt);
      scene1.render(ctx2d, window.innerWidth, window.innerHeight, t);
    } else if (currentScene === 1) {
      scene2.update(dt);
      scene2.render(ctx2d, window.innerWidth, window.innerHeight, t);
    }
  }

  window.addEventListener('resize', resize);
  resize();
  goToScene(0, false);
  requestAnimationFrame(tick);
})();
