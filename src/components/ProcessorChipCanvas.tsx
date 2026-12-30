import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Cpu } from 'lucide-react';

interface ProcessorChipCanvasProps {
  reducedMotion: boolean;
}

function createChipTopTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#0f1c32');
    grad.addColorStop(0.5, '#091224');
    grad.addColorStop(1, '#12223d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle concentric circuit lines
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 456, 456);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.strokeRect(56, 56, 400, 400);

    // Corner micro-pads
    ctx.fillStyle = '#38bdf8';
    [[44, 44], [468, 44], [44, 468], [468, 468]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Geometric A mark
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(256, 128);
    ctx.lineTo(192, 260);
    ctx.moveTo(256, 128);
    ctx.lineTo(320, 260);
    ctx.moveTo(212, 224);
    ctx.lineTo(300, 224);
    ctx.stroke();

    // AQVORN laser etching
    ctx.font = '700 62px Oxanium, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText('AQVORN', 256, 336);

    ctx.shadowBlur = 0;
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('COMPUTE CORE ARCHITECTURE', 256, 392);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ProcessorChipCanvas({ reducedMotion }: ProcessorChipCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [fallback, setFallback] = useState(false);

  // Lazy mount when Services section approaches viewport
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: '220px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const container = mountRef.current;
    if (!container) return;

    let isSoftwareGl = false;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) {
        setFallback(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true });
    } catch {
      setFallback(true);
      return;
    }

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 380;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Floating 3D AQVORN processor chip');

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 3.3, 5.2);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0x93c5fd, 0x0a1426, 0.9));
    const key = new THREE.DirectionalLight(0xe0f2fe, 2.2);
    key.position.set(4, 6, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x22d3ee, 2.0);
    rim.position.set(-4, 2, -4);
    scene.add(rim);

    const chipGroup = new THREE.Group();
    scene.add(chipGroup);

    const topTex = createChipTopTexture();
    topTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Substrate PCB base
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x081326,
      metalness: 0.45,
      roughness: 0.48,
    });
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.6), pcbMat);
    chipGroup.add(pcb);

    // Metallic titanium heatspreader
    const metalMat = new THREE.MeshPhysicalMaterial({
      color: 0xbac7d8,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.7,
    });
    const ihs = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 1.9), metalMat);
    ihs.position.y = 0.16;
    chipGroup.add(ihs);

    // Branded top plate
    const plateMat = new THREE.MeshStandardMaterial({
      map: topTex,
      emissive: 0x0284c7,
      emissiveMap: topTex,
      emissiveIntensity: 0.85,
      metalness: 0.55,
      roughness: 0.25,
    });
    const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 1.76), plateMat);
    topPlate.rotation.x = -Math.PI / 2;
    topPlate.position.y = 0.254;
    chipGroup.add(topPlate);

    // Instanced gold edge contact pins around all 4 sides
    const pinGeo = new THREE.BoxGeometry(0.05, 0.06, 0.22);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.94,
      roughness: 0.2,
    });
    const pinsPerSide = 14;
    const pinInst = new THREE.InstancedMesh(pinGeo, pinMat, pinsPerSide * 4);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < pinsPerSide; i++) {
        const offset = -1.04 + (i / (pinsPerSide - 1)) * 2.08;
        if (side === 0) {
          dummy.position.set(offset, -0.02, 1.38);
          dummy.rotation.set(0, 0, 0);
        } else if (side === 1) {
          dummy.position.set(offset, -0.02, -1.38);
          dummy.rotation.set(0, 0, 0);
        } else if (side === 2) {
          dummy.position.set(1.38, -0.02, offset);
          dummy.rotation.set(0, Math.PI / 2, 0);
        } else {
          dummy.position.set(-1.38, -0.02, offset);
          dummy.rotation.set(0, Math.PI / 2, 0);
        }
        dummy.updateMatrix();
        pinInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    pinInst.instanceMatrix.needsUpdate = true;
    pinInst.computeBoundingSphere();
    chipGroup.add(pinInst);

    // Glowing cyan radiating circuit conduits
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.78,
    });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const trace = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.015, 0.9), glowMat);
      trace.position.set(Math.sin(angle) * 1.65, -0.05, Math.cos(angle) * 1.65);
      trace.rotation.y = angle;
      chipGroup.add(trace);

      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), glowMat);
      node.position.set(Math.sin(angle) * 2.15, -0.05, Math.cos(angle) * 2.15);
      chipGroup.add(node);
    }

    // Orbiting telemetry ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.12, 48), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.18;
    chipGroup.add(ring);

    let pointerX = 0;
    let pointerY = 0;
    const onMove = (e: MouseEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      if (!reducedMotion) {
        chipGroup.rotation.y = elapsed * 0.42 + pointerX * 0.35;
        chipGroup.rotation.x = 0.25 + Math.sin(elapsed * 0.9) * 0.08 - pointerY * 0.2;
        chipGroup.position.y = Math.sin(elapsed * 1.4) * 0.14;
        ring.rotation.z = -elapsed * 0.55;
        glowMat.opacity = 0.55 + Math.sin(elapsed * 2.8) * 0.25;
      } else {
        chipGroup.rotation.y = 0.65;
        chipGroup.rotation.x = 0.25;
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
      topTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [inView, reducedMotion]);

  return (
    <div
      ref={wrapperRef}
      className="relative w-full h-[320px] sm:h-[360px] lg:h-[400px] flex items-center justify-center rounded-xl aq-glass-card overflow-hidden"
    >
      <div className="absolute inset-0 aq-radial-glow pointer-events-none" />
      {fallback ? (
        <div className="flex flex-col items-center gap-3 text-center p-6">
          <Cpu className="w-16 h-16 text-cyan-400" />
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            AQVORN Compute Architecture
          </p>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full relative z-10" />
      )}
    </div>
  );
}
