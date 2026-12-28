(function () {
  const ASCII_CHARS = ['.', ':', '-', '=', '+', '*', '#'];

  /**
   * Scene 1: ASCII-textured envelope sealed with a normal 3D crimson heart,
   * surrounded by drifting red rose petals. Clicking opens the flap and reveals
   * the Arabic letter + natural photo overlay.
   */
  class Scene1Envelope {
    constructor(sound) {
      this.sound = sound;
      this.opened = false;
      this.openProgress = 0; // 0 = closed, 1 = flap open
      this.petals = [];
      this.envelopeGrid = [];
      this.initPetals();
    }

    initPetals() {
      this.petals = [];
      for (let i = 0; i < 38; i++) {
        this.petals.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.018,
          vy: 0.015 + Math.random() * 0.025,
          size: 4 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 1.4,
          alpha: 0.25 + Math.random() * 0.55,
        });
      }
    }

    reset() {
      this.opened = false;
      this.openProgress = 0;
      const hint = document.getElementById('scene1-hint');
      const letter = document.getElementById('scene1-letter-overlay');
      if (hint) {
        hint.classList.remove('hidden', 'fade-out');
      }
      if (letter) {
        letter.classList.add('hidden');
      }
    }

    triggerOpen() {
      if (this.opened) return;
      this.opened = true;
      this.sound.playEnvelopeOpen();

      const hint = document.getElementById('scene1-hint');
      if (hint) hint.classList.add('fade-out');

      setTimeout(() => {
        const letter = document.getElementById('scene1-letter-overlay');
        if (letter) letter.classList.remove('hidden');
      }, 650);
    }

    handleClick(nx, ny, w, h) {
      if (this.opened) return;
      const cx = w / 2;
      const cy = h / 2 + 12;
      const envW = Math.min(w * 0.72, 400);
      const envH = envW * 0.68;
      if (
        Math.abs(nx - cx) <= envW * 0.6 &&
        Math.abs(ny - cy) <= envH * 0.65
      ) {
        this.triggerOpen();
      }
    }

    update(dt) {
      if (this.opened && this.openProgress < 1) {
        this.openProgress = Math.min(1, this.openProgress + dt * 1.45);
      }
      for (const p of this.petals) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > 1.06) {
          p.y = -0.06;
          p.x = Math.random();
        }
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
      }
    }

    drawAsciiPolygon(ctx, points, cellSize, time, brightnessOffset = 0) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [px, py] of points) {
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
      }
      ctx.closePath();
      ctx.clip();

      ctx.font = `600 ${cellSize}px "Fira Code", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let y = minY; y <= maxY; y += cellSize * 0.92) {
        for (let x = minX; x <= maxX; x += cellSize * 0.66) {
          const n = Math.sin(x * 0.17 + y * 0.13) * Math.cos(x * 0.07 - y * 0.19);
          const idx = Math.floor(((n + 1) * 0.5) * (ASCII_CHARS.length - 1));
          const ch = ASCII_CHARS[Math.max(0, Math.min(ASCII_CHARS.length - 1, idx))];
          const shade = Math.floor(155 + brightnessOffset + n * 45);
          ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 8})`;
          ctx.fillText(ch, x, y);
        }
      }
      ctx.restore();
    }

    drawNormalHeart(ctx, cx, cy, scale, time, alpha) {
      if (alpha <= 0.01) return;
      const pulse = 1 + Math.sin(time * 3.2) * 0.05;
      const s = scale * pulse;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);

      // Soft outer crimson glow
      const glow = ctx.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 2.2);
      glow.addColorStop(0, 'rgba(225, 29, 72, 0.55)');
      glow.addColorStop(1, 'rgba(225, 29, 72, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, s * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Normal 3D shaded heart (never splits)
      ctx.beginPath();
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const px = hx * (s / 16);
        const py = hy * (s / 16);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      const grad = ctx.createRadialGradient(-s * 0.28, -s * 0.28, s * 0.1, 0, 0, s * 1.25);
      grad.addColorStop(0, '#ff6b8b');
      grad.addColorStop(0.45, '#e11d48');
      grad.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(225, 29, 72, 0.8)';
      ctx.shadowBlur = 18;
      ctx.fill();

      // Specular highlight
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.34, -s * 0.28, s * 0.18, s * 0.1, -0.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    render(ctx, w, h, time) {
      // Deep dark background
      ctx.fillStyle = '#060407';
      ctx.fillRect(0, 0, w, h);

      // Drifting red rose petals
      for (const p of this.petals) {
        ctx.save();
        ctx.translate(p.x * w, p.y * h);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(190, 24, 58, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const cx = w / 2;
      const cy = h / 2 + 12;
      const envW = Math.min(w * 0.72, 400);
      const envH = envW * 0.66;
      const left = cx - envW / 2;
      const right = cx + envW / 2;
      const top = cy - envH / 2;
      const bottom = cy + envH / 2;
      const cell = Math.max(8, Math.round(envW / 44));

      // Dim the envelope slightly once letter is open
      const envAlpha = this.opened ? Math.max(0.28, 1 - this.openProgress * 0.72) : 1;
      ctx.save();
      ctx.globalAlpha = envAlpha;
      ctx.translate(cx, cy + Math.sin(time * 1.4) * 9);
      ctx.rotate((this.tx || 0) * 0.07);
      ctx.transform(1, 0, 0, 1 - (this.ty || 0) * 0.05, 0, 0);
      ctx.translate(-cx, -cy);

      // Dark interior when flap opens
      const openEase = 1 - Math.pow(1 - this.openProgress, 3);
      const flapTipY = (cy + envH * 0.08) * (1 - openEase) + (top - envH * 0.44) * openEase;

      if (openEase > 0.02) {
        ctx.fillStyle = '#120b10';
        ctx.beginPath();
        ctx.moveTo(left, top);
        ctx.lineTo(right, top);
        ctx.lineTo(cx, flapTipY);
        ctx.closePath();
        ctx.fill();
      }

      // Envelope body (base ASCII)
      ctx.fillStyle = '#161317';
      ctx.fillRect(left, top, envW, envH);

      // Left, Right, and Bottom flaps in ASCII
      this.drawAsciiPolygon(ctx, [[left, top], [cx, cy], [left, bottom]], cell, time, -10);
      this.drawAsciiPolygon(ctx, [[right, top], [cx, cy], [right, bottom]], cell, time, -18);
      this.drawAsciiPolygon(ctx, [[left, bottom], [cx, cy - 6], [right, bottom]], cell, time, 6);

      // Top flap (opens upward)
      this.drawAsciiPolygon(ctx, [[left, top], [right, top], [cx, flapTipY]], cell, time, 18);

      // Subtle envelope outline
      ctx.strokeStyle = 'rgba(255, 225, 230, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(left, top, envW, envH);

      // Normal 3D Heart Seal (fades gently as flap opens, never splits)
      const heartAlpha = Math.max(0, 1 - openEase * 1.3);
      this.drawNormalHeart(ctx, cx, cy + envH * 0.03, envW * 0.085, time, heartAlpha);

      ctx.restore();
    }
  }

  window.RomisaaApp = window.RomisaaApp || {};
  window.RomisaaApp.Scene1Envelope = Scene1Envelope;
})();
