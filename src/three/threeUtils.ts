import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createStudioRenderer(
  container: HTMLElement,
  isSoftwareGl: boolean,
  alpha = true
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(container.clientWidth || 600, container.clientHeight || 500);
  return renderer;
}

export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): THREE.Texture {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  pmremGenerator.dispose();
  return envTexture;
}

export function addStudioThreePointLights(scene: THREE.Scene): void {
  const hemi = new THREE.HemisphereLight(0xfff5e0, 0x6b472b, 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe9bd, 1.9);
  keyLight.position.set(4.5, 7, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 25;
  const d = 4.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffc83d, 0.75);
  rimLight.position.set(-5, 4, -4);
  scene.add(rimLight);
}

export function createKraftPaperTexture(
  renderer: THREE.WebGLRenderer,
  baseHex = '#B98750'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle paper fibers
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const len = 2 + Math.random() * 6;
    const angle = Math.random() * Math.PI * 2;
    ctx.strokeStyle =
      Math.random() > 0.5 ? 'rgba(62, 39, 21, 0.07)' : 'rgba(255, 240, 209, 0.08)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

export function createDabbaLidCrestTexture(
  renderer: THREE.WebGLRenderer,
  variant: 'gold' | 'maroon' | 'kraft' = 'gold'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const bg = variant === 'maroon' ? '#65151D' : variant === 'kraft' ? '#B98750' : '#FFC83D';
  const border = variant === 'maroon' ? '#FFC83D' : '#981B27';
  const textMain = variant === 'maroon' ? '#FFC83D' : '#981B27';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Inner ornamental border
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, 928, 928);
  ctx.lineWidth = 3;
  ctx.strokeRect(68, 68, 888, 888);

  // Corner filigree dots
  const corners = [
    [94, 94],
    [930, 94],
    [94, 930],
    [930, 930],
  ];
  ctx.fillStyle = border;
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  // Circular emblem medallion
  ctx.save();
  ctx.beginPath();
  ctx.arc(512, 470, 290, 0, Math.PI * 2);
  ctx.fillStyle = '#FFC83D';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#981B27';
  ctx.stroke();
  ctx.restore();

  // Brand typography fallback while/alongside official PNG crest
  ctx.fillStyle = '#241A17';
  ctx.font = '600 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The', 345, 515);

  ctx.fillStyle = textMain === '#FFC83D' && variant === 'maroon' ? '#981B27' : '#981B27';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('MAGIC DABBA', 512, 575);

  ctx.fillStyle = '#241A17';
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText('Magic in Every Bite', 512, 625);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  // Overlay official Magic Dabba logo image cleanly once loaded
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = '/assets/aistudio/image_1ed2b1bc.png';
  img.onload = () => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(512, 512, 360, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, 142, 142, 740, 740);
    ctx.restore();
    texture.needsUpdate = true;
  };

  return texture;
}

export function createContactShadowPlane(width = 4.6, depth = 4.6, opacity = 0.34): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
  grad.addColorStop(0, `rgba(36, 26, 23, ${opacity})`);
  grad.addColorStop(0.55, `rgba(36, 26, 23, ${opacity * 0.45})`);
  grad.addColorStop(1, 'rgba(36, 26, 23, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(width, depth);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.82;
  return mesh;
}

export function createGoldenSpiceParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 240, 209, 1)');
  grad.addColorStop(0.4, 'rgba(255, 200, 61, 0.95)');
  grad.addColorStop(1, 'rgba(255, 200, 61, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reusable composite 3D culinary shapes
export function createLadduMesh(colorHex: number, radius = 0.24): THREE.Group {
  const group = new THREE.Group();
  const bodyGeo = new THREE.IcosahedronGeometry(radius, 3);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.78,
    metalness: 0.05,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  group.add(body);

  // Pistachio / cashew flecks
  const fleckGeo = new THREE.BoxGeometry(radius * 0.24, radius * 0.14, radius * 0.18);
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x667447, roughness: 0.6 });
  const cashewMat = new THREE.MeshStandardMaterial({ color: 0xfff0d1, roughness: 0.55 });

  for (let i = 0; i < 6; i++) {
    const fleck = new THREE.Mesh(fleckGeo, i % 2 === 0 ? greenMat : cashewMat);
    const phi = (i / 6) * Math.PI * 2;
    const theta = 0.55 + (i % 3) * 0.35;
    fleck.position.set(
      Math.sin(theta) * Math.cos(phi) * radius * 0.95,
      Math.cos(theta) * radius * 0.95,
      Math.sin(theta) * Math.sin(phi) * radius * 0.95
    );
    fleck.rotation.set(phi, theta, i);
    group.add(fleck);
  }
  return group;
}

export function createMurukuMesh(radius = 0.28): THREE.Mesh {
  const points: THREE.Vector3[] = [];
  const turns = 2.6;
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const r = radius * (0.18 + t * 0.82);
    points.push(new THREE.Vector3(Math.cos(angle) * r, Math.sin(t * Math.PI) * 0.04, Math.sin(angle) * r));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 52, 0.038, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd9922e,
    roughness: 0.68,
    metalness: 0.05,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function createPodiBowlMesh(powderHex = 0xb63e22): THREE.Group {
  const group = new THREE.Group();
  const bowlPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0.27, 0.2),
    new THREE.Vector2(0.24, 0.2),
    new THREE.Vector2(0.2, 0.08),
    new THREE.Vector2(0, 0.05),
  ];
  const bowlGeo = new THREE.LatheGeometry(bowlPoints, 24);
  const bowlMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d1,
    roughness: 0.35,
    metalness: 0.08,
  });
  const bowl = new THREE.Mesh(bowlGeo, bowlMat);
  bowl.castShadow = true;
  group.add(bowl);

  const moundGeo = new THREE.ConeGeometry(0.22, 0.14, 20);
  const moundMat = new THREE.MeshStandardMaterial({
    color: powderHex,
    roughness: 0.92,
    metalness: 0.02,
  });
  const mound = new THREE.Mesh(moundGeo, moundMat);
  mound.position.y = 0.17;
  group.add(mound);

  return group;
}

export function disposeSceneResources(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        for (const key of Object.keys(m)) {
          const val = (m as unknown as Record<string, unknown>)[key];
          if (val instanceof THREE.Texture) {
            val.dispose();
          }
        }
        m.dispose();
      });
    }
  });
}
