(function () {
  /**
   * Approximate continental landmass test (lat/lon in degrees) so the 3D globe
   * clearly displays Earth's continents with radiant yellow glowing regions.
   */
  function isLand(lat, lon) {
    // North America
    if (lat > 15 && lat < 70 && lon > -165 && lon < -55) {
      if (lat < 30 && lon > -85) return false;
      return true;
    }
    // South America
    if (lat >= -55 && lat <= 12 && lon > -82 && lon < -34) {
      if (lat < -20 && lon < -72) return false;
      return true;
    }
    // Europe
    if (lat > 36 && lat < 70 && lon >= -10 && lon <= 45) return true;
    // Africa
    if (lat >= -35 && lat <= 35 && lon >= -18 && lon <= 50) {
      if (lat < 5 && lon < 8) return false;
      return true;
    }
    // Asia
    if (lat > 10 && lat < 74 && lon > 45 && lon < 148) {
      if (lat < 22 && lon > 110 && lon < 120) return false;
      return true;
    }
    // Australia
    if (lat > -40 && lat < -11 && lon > 112 && lon < 154) return true;
    return false;
  }

  function createGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(254, 240, 138, 0.9)');
    grad.addColorStop(0.65, 'rgba(250, 204, 21, 0.35)');
    grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  class Scene3Globe {
    constructor(container) {
      this.container = container;
      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.globeGroup = null;
      this.yellowPoints = null;
      this.elapsed = 0;
      this.dragging = false;
      this.prevX = 0;
      this.prevY = 0;
      this.rotVelX = 0;
      this.rotVelY = 0.0025;
      this.rafId = null;
      this.active = false;
    }

    init() {
      if (this.renderer) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color('#06040a');

      this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
      this.camera.position.set(0, 0.25, 3.65);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      this.globeGroup = new THREE.Group();
      this.scene.add(this.globeGroup);

      // Core dark sphere
      const coreGeo = new THREE.SphereGeometry(1.0, 48, 48);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0x0d0914,
      });
      this.globeGroup.add(new THREE.Mesh(coreGeo, coreMat));

      // Subtle wireframe latitude/longitude
      const wireGeo = new THREE.SphereGeometry(1.004, 24, 16);
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x3b2a4a,
        wireframe: true,
        transparent: true,
        opacity: 0.16,
      });
      this.globeGroup.add(new THREE.Mesh(wireGeo, wireMat));

      // Atmospheric golden halo
      const haloGeo = new THREE.SphereGeometry(1.16, 48, 48);
      const haloMat = new THREE.ShaderMaterial({
        uniforms: {},
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
            gl_FragColor = vec4(1.0, 0.82, 0.25, 1.0) * intensity * 0.75;
          }
        `,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      });
      this.globeGroup.add(new THREE.Mesh(haloGeo, haloMat));

      // Landmass & Bright Yellow Glowing Regions
      const dimPositions = [];
      const brightPositions = [];
      const brightSeeds = [];

      const totalSamples = 14000;
      for (let i = 0; i < totalSamples; i++) {
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2 * Math.PI;
        const phi = Math.acos(2 * v - 1);
        const lat = 90 - (phi * 180) / Math.PI;
        const lon = (theta * 180) / Math.PI - 180;

        if (!isLand(lat, lon)) continue;

        const r = 1.015;
        const x = -r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.cos(phi);
        const z = r * Math.sin(phi) * Math.sin(theta);

        // Create organic clusters of radiant yellow regions across the globe
        const cluster =
          Math.sin(lat * 0.14) * Math.cos(lon * 0.12) +
          Math.sin(lat * 0.23 + lon * 0.17) * 0.6;

        if (cluster > 0.15) {
          brightPositions.push(x, y, z);
          brightSeeds.push(Math.random() * Math.PI * 2);
        } else {
          dimPositions.push(x, y, z);
        }
      }

      const glowTex = createGlowTexture();

      // Base continent dots
      const dimGeo = new THREE.BufferGeometry();
      dimGeo.setAttribute('position', new THREE.Float32BufferAttribute(dimPositions, 3));
      const dimMat = new THREE.PointsMaterial({
        color: 0x93688f,
        size: 0.024,
        transparent: true,
        opacity: 0.52,
        sizeAttenuation: true,
      });
      this.globeGroup.add(new THREE.Points(dimGeo, dimMat));

      // Radiant bright yellow glowing areas across the globe
      const brightGeo = new THREE.BufferGeometry();
      brightGeo.setAttribute('position', new THREE.Float32BufferAttribute(brightPositions, 3));
      const brightMat = new THREE.PointsMaterial({
        color: 0xfef08a,
        map: glowTex,
        size: 0.068,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      });
      this.yellowPoints = new THREE.Points(brightGeo, brightMat);
      this.globeGroup.add(this.yellowPoints);

      // Subtle orbital ring
      const ringGeo = new THREE.RingGeometry(1.36, 1.372, 128);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.24,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.42;
      ring.rotation.y = Math.PI * 0.1;
      this.globeGroup.add(ring);

      // Deep space background stars
      const starPos = [];
      for (let i = 0; i < 900; i++) {
        starPos.push(
          (Math.random() - 0.5) * 28,
          (Math.random() - 0.5) * 28,
          (Math.random() - 0.5) * 28 - 4
        );
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0xfef9c3,
        size: 0.04,
        transparent: true,
        opacity: 0.55,
      });
      this.scene.add(new THREE.Points(starGeo, starMat));

      this.bindEvents();
    }

    bindEvents() {
      const onDown = (x, y) => {
        if (!this.active) return;
        this.dragging = true;
        this.prevX = x;
        this.prevY = y;
      };
      const onMove = (x, y) => {
        if (!this.active || !this.dragging) return;
        const dx = x - this.prevX;
        const dy = y - this.prevY;
        this.prevX = x;
        this.prevY = y;
        this.rotVelY = dx * 0.005;
        this.rotVelX = dy * 0.005;
      };
      const onUp = () => {
        this.dragging = false;
      };

      this.container.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
      window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
      window.addEventListener('mouseup', onUp);

      this.container.addEventListener('touchstart', (e) => {
        if (e.touches[0]) onDown(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      window.addEventListener('touchmove', (e) => {
        if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      window.addEventListener('touchend', onUp);
    }

    mount() {
      this.init();
      this.active = true;
      this.elapsed = 0;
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
      this.elapsed += 0.016;

      if (!this.dragging) {
        this.rotVelY = this.rotVelY * 0.96 + 0.0028 * 0.04;
        this.rotVelX *= 0.94;
      }

      this.globeGroup.rotation.y += this.rotVelY;
      this.globeGroup.rotation.x = Math.max(-0.55, Math.min(0.55, this.globeGroup.rotation.x + this.rotVelX));

      // Gentle pulsing of the radiant yellow areas
      if (this.yellowPoints) {
        this.yellowPoints.material.size = 0.064 + Math.sin(this.elapsed * 2.2) * 0.008;
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.RomisaaApp = window.RomisaaApp || {};
  window.RomisaaApp.Scene3Globe = Scene3Globe;
})();
