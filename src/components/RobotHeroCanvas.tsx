import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, Pause, Play, Compass, Hand } from 'lucide-react';
import { AqvornLogo } from './AqvornLogo';

interface RobotHeroCanvasProps {
  reducedMotion: boolean;
}

interface AssemblyPart {
  object: THREE.Object3D;
  restPos: THREE.Vector3;
  offset: THREE.Vector3;
}

const _tmpColor = new THREE.Color();

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c8d2df';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const y = (i / 420) * 512;
      const alpha = 0.04 + Math.random() * 0.08;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(30,45,70,${alpha})`;
      ctx.fillRect(0, y, 512, 1 + Math.random() * 1.5);
    }
    ctx.strokeStyle = 'rgba(20,40,70,0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 476, 476);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createChestBrandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#0a162c');
    grad.addColorStop(0.5, '#071122');
    grad.addColorStop(1, '#040914');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle hex grid lines
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
    ctx.lineWidth = 1.5;
    for (let x = 24; x < 512; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, 484, 228);

    // Glowing AQVORN wordmark
    ctx.font = '700 66px Oxanium, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText('AQVORN', 256, 128);

    ctx.shadowBlur = 0;
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillStyle = '#67e8f9';
    ctx.fillText('INNOVATION LAB', 256, 186);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHoloPlanetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#03152e';
    ctx.fillRect(0, 0, 512, 256);

    // Latitude / Longitude hologram lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.lineWidth = 1.2;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 0; y <= 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Stylized glowing continent clusters
    const blobs = [
      [110, 95, 42, 28], [150, 120, 26, 36], [130, 165, 22, 32],
      [250, 82, 46, 26], [268, 128, 34, 42], [295, 160, 22, 22],
      [350, 92, 58, 30], [412, 162, 30, 20], [385, 125, 28, 18],
    ];
    ctx.fillStyle = 'rgba(34, 211, 238, 0.58)';
    blobs.forEach(([bx, by, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(bx, by, rx, ry, 0.25, 0, Math.PI * 2);
      ctx.fill();
    });

    // Data node specks
    ctx.fillStyle = '#e0f2fe';
    for (let i = 0; i < 65; i++) {
      const px = (Math.sin(i * 41.3) * 0.5 + 0.5) * 512;
      const py = (Math.cos(i * 27.9) * 0.5 + 0.5) * 256;
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 120);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.48)');
    grad.addColorStop(0.45, 'rgba(29, 78, 216, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildRobotHand(
  silverMat: THREE.Material,
  darkJointMat: THREE.Material,
  cyanGlowMat: THREE.Material,
  openPalm: boolean,
): THREE.Group {
  const hand = new THREE.Group();

  // Wrist ring
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.082, 0.09, 18), darkJointMat);
  hand.add(wrist);

  const wristLed = new THREE.Mesh(new THREE.TorusGeometry(0.089, 0.008, 10, 24), cyanGlowMat);
  wristLed.rotation.x = Math.PI / 2;
  wristLed.position.y = 0.01;
  hand.add(wristLed);

  // Palm armor plate
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.075), silverMat);
  palm.position.set(0, -0.11, 0);
  hand.add(palm);

  const palmCore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 16), cyanGlowMat);
  palmCore.rotation.x = Math.PI / 2;
  palmCore.position.set(0, -0.11, 0.036);
  hand.add(palmCore);

  // 4 articulated fingers
  const fingerX = [-0.072, -0.025, 0.024, 0.07];
  const fingerLen = [0.082, 0.095, 0.088, 0.072];
  fingerX.forEach((fx, idx) => {
    const fGroup = new THREE.Group();
    fGroup.position.set(fx, -0.19, 0);
    fGroup.rotation.x = openPalm ? -0.35 + idx * 0.04 : 0.42;
    fGroup.rotation.z = openPalm ? (idx - 1.5) * -0.08 : 0;

    const knuc = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), darkJointMat);
    fGroup.add(knuc);

    const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, fingerLen[idx] * 0.55, 6, 10), silverMat);
    seg1.position.y = -fingerLen[idx] * 0.42;
    fGroup.add(seg1);

    const midJ = new THREE.Group();
    midJ.position.set(0, -fingerLen[idx] * 0.8, 0);
    midJ.rotation.x = openPalm ? -0.45 : 0.65;
    const j2 = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), darkJointMat);
    midJ.add(j2);

    const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, fingerLen[idx] * 0.45, 6, 10), silverMat);
    seg2.position.y = -fingerLen[idx] * 0.34;
    midJ.add(seg2);

    fGroup.add(midJ);
    hand.add(fGroup);
  });

  // Articulated thumb
  const thumb = new THREE.Group();
  thumb.position.set(0.105, -0.11, 0.01);
  thumb.rotation.z = openPalm ? -0.85 : -0.45;
  thumb.rotation.x = openPalm ? -0.35 : 0.3;
  const thumbJoint = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), darkJointMat);
  thumb.add(thumbJoint);
  const thumbBone = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.075, 6, 10), silverMat);
  thumbBone.position.y = -0.055;
  thumb.add(thumbBone);
  hand.add(thumb);

  return hand;
}

export function RobotHeroCanvas({ reducedMotion }: RobotHeroCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [assemblyProgress, setAssemblyProgress] = useState(0);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [gyroAvailable, setGyroAvailable] = useState(false);

  const autoRotateRef = useRef(autoRotate);
  const reducedMotionRef = useRef(reducedMotion);
  const replayTriggerRef = useRef<(() => void) | null>(null);
  const gyroRef = useRef<{ beta: number; gamma: number }>({ beta: 0, gamma: 0 });
  const gyroEnabledRef = useRef(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    gyroEnabledRef.current = gyroEnabled;
  }, [gyroEnabled]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      setGyroAvailable(true);
    }
  }, []);

  const handleToggleGyro = async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }
    try {
      const doe = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof doe.requestPermission === 'function') {
        const res = await doe.requestPermission();
        if (res !== 'granted') return;
      }
      setGyroEnabled(true);
    } catch {
      setGyroEnabled(false);
    }
  };

  useEffect(() => {
    if (!gyroEnabled) return;
    const onOrientation = (e: DeviceOrientationEvent) => {
      gyroRef.current.gamma = THREE.MathUtils.clamp((e.gamma ?? 0) / 35, -1, 1);
      gyroRef.current.beta = THREE.MathUtils.clamp(((e.beta ?? 45) - 45) / 35, -1, 1);
    };
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [gyroEnabled]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect WebGL support & software renderer
    let isSoftwareGl = false;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) {
        setWebglFallback(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setWebglFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 580;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D AQVORN humanoid robot holding a holographic planet');

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050b18, 0.052);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0.35, 1.55, 6.2);
    camera.lookAt(0, 1.0, 0);

    // Three-point + cyan laboratory lighting rig
    const hemiLight = new THREE.HemisphereLight(0x88ccff, 0x0b162a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xeef6ff, 2.3);
    keyLight.position.set(3.5, 5.8, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const cyanRimLight = new THREE.DirectionalLight(0x22d3ee, 2.1);
    cyanRimLight.position.set(-4.2, 3.2, -3.5);
    scene.add(cyanRimLight);

    const blueFillLight = new THREE.DirectionalLight(0x2563eb, 1.25);
    blueFillLight.position.set(4.0, 1.2, -2.5);
    scene.add(blueFillLight);

    const planetPointLight = new THREE.PointLight(0x38bdf8, 2.4, 5.5, 2);
    planetPointLight.position.set(1.18, 2.02, 1.05);
    scene.add(planetPointLight);

    // Procedural PBR textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const brushedMetalTex = createBrushedMetalTexture();
    brushedMetalTex.anisotropy = maxAniso;
    const chestBrandTex = createChestBrandTexture();
    chestBrandTex.anisotropy = maxAniso;
    const holoPlanetTex = createHoloPlanetTexture();
    holoPlanetTex.anisotropy = maxAniso;
    const contactShadowTex = createContactShadowTexture();

    // Shared PBR materials
    const silverArmorMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4dde8,
      map: brushedMetalTex,
      metalness: 0.9,
      roughness: 0.24,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    });

    const darkTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x1a2436,
      metalness: 0.85,
      roughness: 0.42,
    });

    const carbonJointMat = new THREE.MeshStandardMaterial({
      color: 0x0b101b,
      metalness: 0.35,
      roughness: 0.68,
    });

    const visorGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x030812,
      metalness: 0.2,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const eyeGlowMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.1,
      roughness: 0.15,
      metalness: 0.1,
    });

    const ledStripMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.1,
      roughness: 0.2,
      metalness: 0.2,
    });

    const chestPlateMat = new THREE.MeshStandardMaterial({
      map: chestBrandTex,
      emissive: 0x0284c7,
      emissiveMap: chestBrandTex,
      emissiveIntensity: 0.1,
      metalness: 0.55,
      roughness: 0.3,
    });

    // Root stage group (turntable + pointer rotation)
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, -0.32, 0);
    scene.add(stageGroup);

    // Laboratory glowing pedestal base
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -0.92, 0);
    stageGroup.add(pedestalGroup);

    const basePlate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.68, 0.14, 8),
      darkTitaniumMat,
    );
    basePlate.receiveShadow = true;
    pedestalGroup.add(basePlate);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.018, 12, 48),
      ledStripMat,
    );
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.075;
    pedestalGroup.add(innerRing);

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.008, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.45 }),
    );
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.02;
    pedestalGroup.add(outerRing);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.8),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.082;
    pedestalGroup.add(shadowPlane);

    // Hero Humanoid Robot Group
    const robotGroup = new THREE.Group();
    stageGroup.add(robotGroup);

    const assemblyParts: AssemblyPart[] = [];
    const registerPart = (obj: THREE.Object3D, offset: THREE.Vector3) => {
      assemblyParts.push({ object: obj, restPos: obj.position.clone(), offset });
    };

    // Lower torso & upper legs anchored neatly to pedestal
    const lowerGroup = new THREE.Group();
    robotGroup.add(lowerGroup);
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.28, 12), darkTitaniumMat);
    pelvis.position.set(0, 0.34, 0);
    lowerGroup.add(pelvis);

    const beltArmor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.46), silverArmorMat);
    beltArmor.position.set(0, 0.44, 0.02);
    lowerGroup.add(beltArmor);

    [-0.28, 0.28].forEach((lx) => {
      const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), carbonJointMat);
      hipBall.position.set(lx, 0.18, 0);
      lowerGroup.add(hipBall);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.92, 16), silverArmorMat);
      thigh.position.set(lx * 1.12, -0.34, 0);
      thigh.castShadow = !isSoftwareGl;
      lowerGroup.add(thigh);

      const thighTrim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.62, 0.28), ledStripMat);
      thighTrim.position.set(lx > 0 ? lx * 1.12 + 0.155 : lx * 1.12 - 0.155, -0.32, 0);
      lowerGroup.add(thighTrim);

      const ankleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.14, 14), darkTitaniumMat);
      ankleBase.position.set(lx * 1.12, -0.82, 0);
      lowerGroup.add(ankleBase);
    });
    registerPart(lowerGroup, new THREE.Vector3(0, -0.8, 0));

    // Segmented abdominal core
    const abdomen = new THREE.Group();
    abdomen.position.set(0, 0.72, 0);
    robotGroup.add(abdomen);
    const abCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.56, 14), carbonJointMat);
    abdomen.add(abCore);
    for (let i = 0; i < 3; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.31 + i * 0.02, 0.028, 10, 22), darkTitaniumMat);
      rib.rotation.x = Math.PI / 2;
      rib.position.y = -0.14 + i * 0.14;
      abdomen.add(rib);
    }
    [-0.22, 0.22].forEach((px) => {
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 10), silverArmorMat);
      piston.position.set(px, 0, 0.18);
      piston.rotation.z = px > 0 ? -0.16 : 0.16;
      abdomen.add(piston);
    });
    registerPart(abdomen, new THREE.Vector3(0, -0.25, -0.9));

    // Upper Torso / Chest Cuirass
    const torso = new THREE.Group();
    torso.position.set(0, 1.38, 0);
    robotGroup.add(torso);

    const chassis = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.36, 0.88, 10), darkTitaniumMat);
    chassis.scale.set(1.12, 1, 0.76);
    chassis.castShadow = !isSoftwareGl;
    torso.add(chassis);

    // Sculpted silver pectoral plates
    [-0.3, 0.3].forEach((cx) => {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.32), silverArmorMat);
      plate.position.set(cx, 0.12, 0.24);
      plate.rotation.y = cx > 0 ? -0.22 : 0.22;
      plate.rotation.z = cx > 0 ? 0.08 : -0.08;
      plate.castShadow = !isSoftwareGl;
      torso.add(plate);

      const ledLine = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.024, 0.02), ledStripMat);
      ledLine.position.set(cx * 1.05, 0.28, 0.4);
      ledLine.rotation.y = cx > 0 ? -0.22 : 0.22;
      torso.add(ledLine);
    });

    // Chest reactor core & AQVORN branded display panel
    const brandPanel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.33, 0.05), chestPlateMat);
    brandPanel.position.set(0, 0.06, 0.415);
    torso.add(brandPanel);

    const coreBezel = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 12, 24), silverArmorMat);
    coreBezel.position.set(0, -0.22, 0.38);
    torso.add(coreBezel);

    const chestCore = new THREE.Mesh(new THREE.CircleGeometry(0.095, 24), eyeGlowMat);
    chestCore.position.set(0, -0.22, 0.388);
    torso.add(chestCore);

    // Rear thruster / spine fins
    const backPack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.26), silverArmorMat);
    backPack.position.set(0, 0.1, -0.34);
    torso.add(backPack);
    [-0.22, 0.22].forEach((bx) => {
      const spineFin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.14), ledStripMat);
      spineFin.position.set(bx, 0.1, -0.45);
      torso.add(spineFin);
    });

    // Collar armor
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 12, 24), silverArmorMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.46, 0);
    torso.add(collar);
    registerPart(torso, new THREE.Vector3(0, 0.5, 0.85));

    // Neck & Head Assembly (tracks pointer slightly)
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 1.94, 0);
    robotGroup.add(neckPivot);

    const neckCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.22, 16), carbonJointMat);
    neckPivot.add(neckCyl);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.34, 0.03);
    neckPivot.add(headGroup);

    // Helmet cranium
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 24), silverArmorMat);
    cranium.scale.set(0.92, 1.12, 1.05);
    cranium.castShadow = !isSoftwareGl;
    headGroup.add(cranium);

    // Sleek jaw guard
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.26), silverArmorMat);
    jaw.position.set(0, -0.17, 0.1);
    jaw.rotation.x = 0.18;
    headGroup.add(jaw);

    // Recessed obsidian face visor
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 18, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.28, Math.PI * 0.42), visorGlassMat);
    visor.position.set(0, 0.01, 0.085);
    visor.scale.set(0.96, 1.02, 1.08);
    headGroup.add(visor);

    // Glowing electric-blue eyes
    [-0.085, 0.085].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.028, 0.02), eyeGlowMat);
      eye.position.set(ex, 0.035, 0.305);
      eye.rotation.z = ex > 0 ? 0.12 : -0.12;
      headGroup.add(eye);
    });

    // Ear telemetry pods
    [-0.27, 0.27].forEach((ex) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 16), darkTitaniumMat);
      pod.rotation.z = Math.PI / 2;
      pod.position.set(ex, 0.01, -0.02);
      headGroup.add(pod);

      const podRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 8, 20), ledStripMat);
      podRing.rotation.y = Math.PI / 2;
      podRing.position.set(ex > 0 ? ex + 0.032 : ex - 0.032, 0.01, -0.02);
      headGroup.add(podRing);
    });

    // Crown fin crest
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.08, 0.34), ledStripMat);
    crest.position.set(0, 0.28, -0.04);
    headGroup.add(crest);
    registerPart(neckPivot, new THREE.Vector3(0, 1.35, 0));

    // Left Arm (poised sentinel stance)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.78, 1.72, 0);
    robotGroup.add(leftArm);

    const lPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.65), silverArmorMat);
    lPauldron.rotation.z = 0.45;
    leftArm.add(lPauldron);

    const lShoulderLed = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 8, 24), ledStripMat);
    lShoulderLed.rotation.y = Math.PI / 2;
    lShoulderLed.position.set(-0.08, 0.03, 0);
    leftArm.add(lShoulderLed);

    const lJoint = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), carbonJointMat);
    lJoint.position.set(0, -0.06, 0);
    leftArm.add(lJoint);

    const lUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.108, 0.62, 16), silverArmorMat);
    lUpperArm.position.set(-0.08, -0.38, 0);
    lUpperArm.rotation.z = -0.14;
    leftArm.add(lUpperArm);

    const lElbow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), carbonJointMat);
    lElbow.position.set(-0.13, -0.72, 0.02);
    leftArm.add(lElbow);

    const lForearm = new THREE.Group();
    lForearm.position.set(-0.13, -0.72, 0.02);
    lForearm.rotation.set(-0.36, 0, 0.12);
    const lForeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.082, 0.58, 16), silverArmorMat);
    lForeMesh.position.y = -0.29;
    lForearm.add(lForeMesh);
    const lHand = buildRobotHand(silverArmorMat, carbonJointMat, eyeGlowMat, false);
    lHand.position.set(0, -0.58, 0);
    lForearm.add(lHand);
    leftArm.add(lForearm);
    registerPart(leftArm, new THREE.Vector3(-1.35, 0.3, 0.25));

    // Right Arm (gracefully raised holding the glowing holographic planet!)
    const rightArm = new THREE.Group();
    rightArm.position.set(0.78, 1.72, 0);
    robotGroup.add(rightArm);

    const rPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.65), silverArmorMat);
    rPauldron.rotation.z = -0.45;
    rightArm.add(rPauldron);

    const rShoulderLed = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 8, 24), ledStripMat);
    rShoulderLed.rotation.y = Math.PI / 2;
    rShoulderLed.position.set(0.08, 0.03, 0);
    rightArm.add(rShoulderLed);

    const rJoint = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), carbonJointMat);
    rJoint.position.set(0, -0.06, 0);
    rightArm.add(rJoint);

    const rUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.108, 0.62, 16), silverArmorMat);
    rUpperArm.position.set(0.16, -0.34, 0.14);
    rUpperArm.rotation.z = 0.32;
    rUpperArm.rotation.x = -0.35;
    rightArm.add(rUpperArm);

    const rElbow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), carbonJointMat);
    rElbow.position.set(0.27, -0.62, 0.28);
    rightArm.add(rElbow);

    const rForearm = new THREE.Group();
    rForearm.position.set(0.27, -0.62, 0.28);
    rForearm.rotation.set(-1.35, -0.1, -0.25);
    const rForeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.082, 0.62, 16), silverArmorMat);
    rForeMesh.position.y = -0.31;
    rForearm.add(rForeMesh);

    const rHand = buildRobotHand(silverArmorMat, carbonJointMat, eyeGlowMat, true);
    rHand.position.set(0, -0.62, 0);
    rHand.rotation.x = Math.PI / 2;
    rHand.rotation.z = 0.25;
    rForearm.add(rHand);
    rightArm.add(rForearm);
    registerPart(rightArm, new THREE.Vector3(1.35, 0.3, 0.25));

    // Holographic blue planet floating above the right open palm
    const holoGroup = new THREE.Group();
    holoGroup.position.set(1.22, 1.85, 0.92);
    robotGroup.add(holoGroup);

    const planetMat = new THREE.MeshStandardMaterial({
      map: holoPlanetTex,
      emissive: 0x0ea5e9,
      emissiveMap: holoPlanetTex,
      emissiveIntensity: 1.35,
      transparent: true,
      opacity: 0,
      roughness: 0.25,
      metalness: 0.1,
    });
    const planetMesh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), planetMat);
    holoGroup.add(planetMesh);

    const wireShellMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const wireShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), wireShellMat);
    holoGroup.add(wireShell);

    const holoRingMat1 = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const holoRing1 = new THREE.Mesh(new THREE.RingGeometry(0.49, 0.525, 48), holoRingMat1);
    holoRing1.rotation.x = Math.PI * 0.42;
    holoGroup.add(holoRing1);

    const holoRingMat2 = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const holoRing2 = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.6, 48), holoRingMat2);
    holoRing2.rotation.x = -Math.PI * 0.34;
    holoRing2.rotation.y = Math.PI * 0.25;
    holoGroup.add(holoRing2);

    const satNode1 = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.032, 0),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe }),
    );
    satNode1.position.set(0.51, 0, 0);
    holoRing1.add(satNode1);

    // Subtle floating projection cone between palm and planet
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const projCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 24, 1, true), coneMat);
    projCone.rotation.x = Math.PI;
    projCone.position.set(0, -0.35, 0);
    holoGroup.add(projCone);

    // Subtle laboratory particle field
    const particleCount = window.innerWidth < 768 ? 70 : 140;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.6 + Math.random() * 3.6;
      const theta = Math.random() * Math.PI * 2;
      pPositions[i * 3] = Math.cos(theta) * r;
      pPositions[i * 3 + 1] = -0.8 + Math.random() * 4.4;
      pPositions[i * 3 + 2] = Math.sin(theta) * r - 0.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 0.04,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Interaction state
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let lastDragX = 0;
    let userYaw = -0.22;
    let currentYaw = -0.22;
    let assemblyT = reducedMotionRef.current ? 1 : 0;
    let lastReportedPct = reducedMotionRef.current ? 100 : 0;
    if (reducedMotionRef.current) setAssemblyProgress(100);

    replayTriggerRef.current = () => {
      assemblyT = 0;
      lastReportedPct = 0;
      setAssemblyProgress(0);
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastDragX = e.clientX;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (isDragging) {
        const dx = e.clientX - lastDragX;
        lastDragX = e.clientX;
        userYaw += dx * 0.0085;
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };
    const onWindowMouse = (e: MouseEvent) => {
      if (isDragging) return;
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('mousemove', onWindowMouse, { passive: true });

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 580;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software WebGL afterDraw pacing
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
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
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
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Advance assembly sequence (~1.6s cinematic build)
      if (assemblyT < 1) {
        assemblyT = Math.min(1, assemblyT + (reducedMotionRef.current ? 1 : dt * 0.68));
        const pct = Math.round(assemblyT * 100);
        if (pct !== lastReportedPct && (pct % 10 === 0 || pct === 100)) {
          lastReportedPct = pct;
          setAssemblyProgress(pct);
        }
      }

      // Eased assembly curve
      const easeOut = 1 - Math.pow(1 - assemblyT, 3);
      for (let i = 0; i < assemblyParts.length; i++) {
        const part = assemblyParts[i];
        const inv = 1 - easeOut;
        part.object.position.set(
          part.restPos.x + part.offset.x * inv,
          part.restPos.y + part.offset.y * inv,
          part.restPos.z + part.offset.z * inv,
        );
      }

      // Ignite eyes, chest, LED strips & holographic planet after assembly begins settling
      const ignite = THREE.MathUtils.smoothstep(assemblyT, 0.55, 1.0);
      eyeGlowMat.emissiveIntensity = 0.1 + ignite * (2.6 + (reducedMotionRef.current ? 0 : Math.sin(elapsed * 2.4) * 0.25));
      ledStripMat.emissiveIntensity = 0.1 + ignite * 1.9;
      chestPlateMat.emissiveIntensity = 0.08 + ignite * 1.35;

      planetMat.opacity = ignite * 0.88;
      wireShellMat.opacity = ignite * 0.28;
      holoRingMat1.opacity = ignite * 0.72;
      holoRingMat2.opacity = ignite * 0.5;
      coneMat.opacity = ignite * 0.12;
      planetPointLight.intensity = ignite * (2.6 + Math.sin(elapsed * 3) * 0.3);

      // Continuous rotation & pointer parallax
      if (autoRotateRef.current && !isDragging && !reducedMotionRef.current) {
        userYaw += dt * 0.24;
      }

      const tiltX = gyroEnabledRef.current ? gyroRef.current.gamma : pointerX;
      const tiltY = gyroEnabledRef.current ? gyroRef.current.beta : pointerY;

      currentYaw = THREE.MathUtils.damp(currentYaw, userYaw + tiltX * 0.18, 4.5, dt);
      stageGroup.rotation.y = currentYaw;

      if (!reducedMotionRef.current) {
        robotGroup.position.y = Math.sin(elapsed * 1.35) * 0.045;
        holoGroup.position.y = 1.85 + Math.sin(elapsed * 2.1) * 0.04;
        planetMesh.rotation.y = elapsed * 0.55;
        wireShell.rotation.y = -elapsed * 0.32;
        wireShell.rotation.z = elapsed * 0.14;
        holoRing1.rotation.z = elapsed * 0.95;
        holoRing2.rotation.z = -elapsed * 0.72;
        particles.rotation.y = elapsed * 0.04;
        // Subtle head tracking toward pointer
        headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, tiltX * 0.32, 5.0, dt);
        headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, -tiltY * 0.18, 5.0, dt);
        // Subtle camera breathing sway
        camera.position.x = THREE.MathUtils.damp(camera.position.x, 0.35 + tiltX * 0.35, 3.0, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.55 + tiltY * 0.2, 3.0, dt);
        camera.lookAt(0, 1.0, 0);
      }

      // Gentle cyan hue modulation on outer ring
      _tmpColor.setHSL(0.52 + Math.sin(elapsed * 0.5) * 0.025, 0.9, 0.58);
      (outerRing.material as THREE.MeshBasicMaterial).color.copy(_tmpColor);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('mousemove', onWindowMouse);
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      brushedMetalTex.dispose();
      chestBrandTex.dispose();
      holoPlanetTex.dispose();
      contactShadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglFallback) {
    return (
      <div className="relative w-full h-[460px] md:h-[580px] flex flex-col items-center justify-center rounded-xl aq-glass-card overflow-hidden p-8 text-center">
        <div className="absolute inset-0 aq-radial-glow pointer-events-none" />
        <AqvornLogo className="w-24 h-24 mb-5 relative z-10" glow />
        <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-white mb-2 relative z-10">
          AQVORN Humanoid Core
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm relative z-10">
          Interactive 3D WebGL preview is unavailable on this browser configuration. Enable hardware acceleration to inspect the live robot model.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[620px] flex items-center justify-center select-none">
      {/* Ambient radial studio glow behind canvas */}
      <div className="absolute inset-0 aq-radial-glow pointer-events-none" />

      {/* Dedicated WebGL canvas mount node (no backdrop-blur over WebGL) */}
      <div ref={mountRef} className="relative w-full h-full cursor-grab active:cursor-grabbing z-10" />

      {/* Sleek compact bottom control dock (solid rgba surface, no backdrop-filter) */}
      <div
        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-cyan-400/25"
        style={{ backgroundColor: 'rgba(5, 12, 26, 0.88)' }}
      >
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-cyan-300 transition-colors rounded focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0"
          aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
        >
          {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{autoRotate ? 'Rotate' : 'Paused'}</span>
        </button>

        <span className="h-3.5 w-px bg-cyan-400/20" aria-hidden="true" />

        <button
          type="button"
          onClick={() => replayTriggerRef.current?.()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-cyan-300 transition-colors rounded focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0"
          aria-label="Replay robot assembly animation"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Assemble</span>
        </button>

        {gyroAvailable && (
          <>
            <span className="h-3.5 w-px bg-cyan-400/20 hidden sm:inline-block" aria-hidden="true" />
            <button
              type="button"
              onClick={handleToggleGyro}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-colors rounded focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0 ${
                gyroEnabled ? 'text-cyan-300 bg-cyan-500/15' : 'text-slate-200 hover:text-cyan-300'
              }`}
              aria-label="Toggle device motion tilt"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Tilt</span>
            </button>
          </>
        )}

        <span className="h-3.5 w-px bg-cyan-400/20 hidden sm:inline-block" aria-hidden="true" />
        <span className="hidden sm:inline-flex items-center gap-1 px-2 text-xs text-slate-400 font-mono-tech whitespace-nowrap shrink-0">
          <Hand className="w-3 h-3 text-cyan-400" />
          {assemblyProgress < 100 ? `${assemblyProgress}%` : 'Drag 360°'}
        </span>
      </div>
    </div>
  );
}
