(function () {
  const SPARK_CHARS = ['*', '+', ':', '.', '|', '·', '`'];
  const PALETTES = [
    ['#fef08a', '#fbbf24', '#f59e0b'], // Gold
    ['#fda4af', '#fb7185', '#e11d48'], // Crimson/Rose
    ['#86efac', '#4ade80', '#22c55e'], // Emerald
    ['#93c5fd', '#60a5fa', '#3b82f6'], // Sapphire
    ['#fde68a', '#f9a8d4', '#c4b5fd'], // Pastel Mix
  ];

  /**
   * Scene 2: ASCII Night Sky + Falling Christmas Snow + City Skyline & Two
   * Suspension Bridges with Water Reflection + Ascending & Bursting ASCII
   * Fireworks that reveal the glowing name "Romisaa" in the sky.
   */
  class Scene2Fireworks {
    constructor(sound) {
      this.sound = sound;
      this.elapsed = 0;
      this.stars = [];
      this.snow = [];
      this.rockets = [];
      this.sparks = [];
      this.nameAlpha = 0;
      this.nextLaunch = 0.6;
      this.firstBurstDone = false;
      this.cityBuildings = [];
      this.initEnvironment();
    }

    initEnvironment() {
      this.stars = [];
      for (let i = 0; i < 110; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random() * 0.72,
          ch: Math.random() > 0.7 ? '*' : '.',
          phase: Math.random() * Math.PI * 2,
          speed: 1.5 + Math.random() * 2.5,
        });
      }

      // Christmas snowfall behind the fireworks
      this.snow = [];
      for (let i = 0; i < 95; i++) {
        this.snow.push({
          x: Math.random(),
          y: Math.random() * 0.85,
          vy: 0.025 + Math.random() * 0.04,
          vx: (Math.random() - 0.5) * 0.015,
          ch: Math.random() > 0.75 ? '*' : '·',
          alpha: 0.25 + Math.random() * 0.5,
          size: 10 + Math.random() * 5,
        });
      }

      // Procedural city skyline heights
      this.cityBuildings = [];
      for (let i = 0; i < 72; i++) {
        const u = i / 71;
        const centerDist = Math.abs(u - 0.5);
        const h = (0.04 + Math.random() * 0.09) * (1.25 - centerDist * 0.7);
        this.cityBuildings.push({ u, h, w: 1 / 72 });
      }
    }

    reset() {
      this.elapsed = 0;
      this.rockets = [];
      this.sparks = [];
      this.nameAlpha = 0;
      this.nextLaunch = 0.5;
      this.firstBurstDone = false;
      const footer = document.getElementById('scene2-footer');
      if (footer) footer.classList.add('hidden');
    }

    launchRocket(isMain = false) {
      this.rockets.push({
        x: isMain ? 0.5 : 0.22 + Math.random() * 0.56,
        y: 0.78,
        targetY: isMain ? 0.31 : 0.22 + Math.random() * 0.22,
        vy: isMain ? -0.26 : -(0.22 + Math.random() * 0.08),
        isMain,
        trail: [],
      });
    }

    explode(rx, ry, isMain) {
      this.sound.playFireworkPop();
      if (isMain && !this.firstBurstDone) {
        this.firstBurstDone = true;
        setTimeout(() => {
          const footer = document.getElementById('scene2-footer');
          if (footer) footer.classList.remove('hidden');
        }, 2200);
      }

      const count = isMain ? 220 : 120;
      const palette = isMain ? PALETTES[0] : PALETTES[Math.floor(Math.random() * PALETTES.length)];

      // Primary chrysanthemum burst
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
        const speed = (isMain ? 0.14 : 0.1) * (0.35 + Math.random() * 0.85);
        this.sparks.push({
          x: rx,
          y: ry,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 1.45,
          life: 1.0,
          decay: 0.22 + Math.random() * 0.22,
          color: palette[Math.floor(Math.random() * palette.length)],
          ch: SPARK_CHARS[Math.floor(Math.random() * SPARK_CHARS.length)],
          willow: true,
        });
      }

      // Colored satellite rings (like Video 2)
      const satCount = isMain ? 4 : 2;
      for (let s = 0; s < satCount; s++) {
        const sa = (s / satCount) * Math.PI * 2 + Math.random() * 0.5;
        const sx = rx + Math.cos(sa) * 0.09;
        const sy = ry + Math.sin(sa) * 0.12;
        const satPal = PALETTES[(s + 1) % PALETTES.length];
        for (let i = 0; i < 42; i++) {
          const a = (i / 42) * Math.PI * 2;
          const sp = 0.05 + Math.random() * 0.04;
          this.sparks.push({
            x: sx,
            y: sy,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp * 1.4,
            life: 0.9,
            decay: 0.32 + Math.random() * 0.2,
            color: satPal[Math.floor(Math.random() * satPal.length)],
            ch: '*',
            willow: false,
          });
        }
      }
    }

    update(dt) {
      this.elapsed += dt;

      // Snow update
      for (const s of this.snow) {
        s.x += s.vx * dt + Math.sin(this.elapsed * 1.2 + s.y * 10) * 0.004 * dt;
        s.y += s.vy * dt;
        if (s.y > 0.8) {
          s.y = -0.03;
          s.x = Math.random();
        }
        if (s.x < 0) s.x = 1;
        if (s.x > 1) s.x = 0;
      }

      // Launch schedule
      if (this.elapsed >= this.nextLaunch) {
        const isMain = !this.firstBurstDone;
        this.launchRocket(isMain);
        this.nextLaunch = this.elapsed + (isMain ? 3.2 : 2.1 + Math.random() * 1.4);
      }

      // Update rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.y += r.vy * dt;
        r.trail.push({ x: r.x, y: r.y, alpha: 1 });
        if (r.trail.length > 14) r.trail.shift();
        for (const t of r.trail) t.alpha *= 0.9;

        if (r.y <= r.targetY) {
          this.explode(r.x, r.y, r.isMain);
          this.rockets.splice(i, 1);
        }
      }

      // Update firework sparks (gravity + air drag for willow cascade)
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.vx *= Math.pow(0.28, dt);
        p.vy *= Math.pow(0.28, dt);
        p.vy += (p.willow ? 0.055 : 0.035) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0 || p.y > 0.82) {
          this.sparks.splice(i, 1);
        }
      }

      if (this.firstBurstDone && this.nameAlpha < 1) {
        this.nameAlpha = Math.min(1, this.nameAlpha + dt * 0.65);
      }
    }

    drawBridge(ctx, w, horizonY, cx, spanW, towerH) {
      const leftTowerX = cx - spanW * 0.3;
      const rightTowerX = cx + spanW * 0.3;

      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.font = '600 10px "Fira Code", monospace';
      ctx.textAlign = 'center';

      // Towers
      for (const tx of [leftTowerX, rightTowerX]) {
        for (let y = horizonY - towerH; y < horizonY; y += 9) {
          ctx.fillText('||', tx, y);
        }
      }

      // Parabolic suspension cables & vertical hangers
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = cx - spanW * 0.5 + u * spanW;
        let cableY;
        if (x < leftTowerX) {
          const t = (x - (cx - spanW * 0.5)) / (leftTowerX - (cx - spanW * 0.5));
          cableY = horizonY - Math.pow(t, 1.5) * towerH;
        } else if (x > rightTowerX) {
          const t = (cx + spanW * 0.5 - x) / (cx + spanW * 0.5 - rightTowerX);
          cableY = horizonY - Math.pow(t, 1.5) * towerH;
        } else {
          const t = ((x - cx) / (spanW * 0.3));
          cableY = horizonY - towerH * (0.22 + 0.78 * t * t);
        }

        ctx.fillStyle = 'rgba(253, 224, 71, 0.8)';
        ctx.fillText('.', x, cableY);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
        ctx.fillText('-', x, horizonY - 4);

        if (i % 2 === 0) {
          for (let hy = cableY + 8; hy < horizonY - 6; hy += 9) {
            ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
            ctx.fillText(':', x, hy);
          }
        }
      }
    }

    render(ctx, w, h, time) {
      // Night sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#020308');
      skyGrad.addColorStop(0.75, '#070a14');
      skyGrad.addColorStop(1, '#030408');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      const horizonY = h * 0.78;

      // Twinkling ASCII stars
      ctx.font = '400 11px "Fira Code", monospace';
      ctx.textAlign = 'center';
      for (const st of this.stars) {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * st.speed + st.phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${a})`;
        ctx.fillText(st.ch, st.x * w, st.y * h);
      }

      // Christmas snow falling BEHIND the fireworks
      for (const sn of this.snow) {
        ctx.font = `400 ${sn.size}px "Fira Code", monospace`;
        ctx.fillStyle = `rgba(241, 245, 249, ${sn.alpha})`;
        ctx.fillText(sn.ch, sn.x * w, sn.y * h);
      }

      // Fireworks rockets & trails
      ctx.font = '600 12px "Fira Code", monospace';
      for (const r of this.rockets) {
        for (let i = 0; i < r.trail.length; i++) {
          const t = r.trail[i];
          ctx.fillStyle = `rgba(253, 224, 71, ${t.alpha * 0.8})`;
          ctx.fillText(i % 2 === 0 ? '|' : ':', t.x * w, t.y * h);
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillText('*', r.x * w, r.y * h);
      }

      // Fireworks sparks
      for (const p of this.sparks) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillText(p.ch, p.x * w, p.y * h);
      }
      ctx.globalAlpha = 1;

      // Glowing "Romisaa" in the sky when fireworks burst
      if (this.nameAlpha > 0.01) {
        ctx.save();
        const nameY = h * 0.31;
        const fontSize = Math.max(34, Math.min(w * 0.08, 68));
        ctx.font = `700 ${fontSize}px "Fira Code", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = this.nameAlpha;
        ctx.shadowColor = 'rgba(251, 191, 36, 0.95)';
        ctx.shadowBlur = 28;
        ctx.fillStyle = '#fef9c3';
        ctx.textAlign = 'left';
        let nx = w / 2 - ctx.measureText('Romisaa').width / 2;
        [...'Romisaa'].forEach((ch, i) => {
          ctx.globalAlpha = Math.max(0, Math.min(1, this.nameAlpha * 8 - i));
          ctx.fillText(ch, nx, nameY + Math.sin(time * 2.4 + i * 0.7) * 6);
          nx += ctx.measureText(ch).width;
        });
        ctx.restore();
      }

      // ASCII City Skyline
      ctx.font = '600 9px "Fira Code", monospace';
      ctx.textAlign = 'center';
      for (const b of this.cityBuildings) {
        const bx = b.u * w;
        const bh = b.h * h;
        for (let y = horizonY - bh; y < horizonY; y += 9) {
          const lit = Math.sin(b.u * 130 + y * 0.7) > -0.2;
          ctx.fillStyle = lit ? 'rgba(251, 191, 36, 0.55)' : 'rgba(148, 163, 184, 0.16)';
          ctx.fillText(lit ? '#' : ':', bx, y);
        }
      }

      // Two Suspension Bridges (Left & Right)
      this.drawBridge(ctx, w, horizonY, w * 0.2, w * 0.32, h * 0.13);
      this.drawBridge(ctx, w, horizonY, w * 0.8, w * 0.32, h * 0.13);

      // Water Reflection below horizon
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, w, h - horizonY);
      ctx.clip();

      ctx.fillStyle = 'rgba(3, 6, 15, 0.78)';
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Reflected golden city & firework shimmer on water
      ctx.font = '400 9px "Fira Code", monospace';
      for (let row = 0; row < 18; row++) {
        const ry = horizonY + 8 + row * 10;
        if (ry > h) break;
        const fade = Math.max(0.05, 0.55 - row * 0.03);
        const wave = Math.sin(time * 2.5 + row * 0.8) * 6;
        for (let col = 0; col < 56; col++) {
          const rx = (col / 55) * w + wave;
          const isFireworkCol = Math.abs(col / 55 - 0.5) < 0.2 && this.sparks.length > 10;
          ctx.fillStyle = isFireworkCol
            ? `rgba(253, 224, 71, ${fade * 0.9})`
            : `rgba(251, 191, 36, ${fade * 0.5})`;
          ctx.fillText(row % 2 === 0 ? '~' : '.', rx, ry);
        }
      }
      ctx.restore();
    }
  }

  window.RomisaaApp = window.RomisaaApp || {};
  window.RomisaaApp.Scene2Fireworks = Scene2Fireworks;
})();
