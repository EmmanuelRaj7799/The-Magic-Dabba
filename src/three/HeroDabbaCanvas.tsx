import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BRAND_IMAGES } from '../data/catalogSeed';
import {
  addStudioThreePointLights,
  applyStudioEnvironment,
  createContactShadowPlane,
  createDabbaLidCrestTexture,
  createGoldenSpiceParticleTexture,
  createKraftPaperTexture,
  createLadduMesh,
  createMurukuMesh,
  createPodiBowlMesh,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeSceneResources,
} from './threeUtils';

interface HeroDabbaCanvasProps {
  scrollProgress: number; // 0 (closed/hero) -> 1 (open/delights floating out)
}

const _targetRot = new THREE.Vector2();

export function HeroDabbaCanvas({ scrollProgress }: HeroDabbaCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(scrollProgress);
  const [webglFailed, setWebglFailed] = useState(false);

  progressRef.current = scrollProgress;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;
    try {
      isSoftwareGl = detectSoftwareWebGL();
      renderer = createStudioRenderer(container, isSoftwareGl, true);
    } catch {
      setWebglFailed(true);
      return;
    }

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const envTex = applyStudioEnvironment(renderer, scene);
    addStudioThreePointLights(scene);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;
    const initialAspect = width / height;
    const getAspectScale = (aspect: number) =>
      aspect < 1 ? Math.min(1.65, 1.08 / Math.max(aspect, 0.55)) : 1;
    let aspectScale = getAspectScale(initialAspect);

    const camera = new THREE.PerspectiveCamera(36, initialAspect, 0.1, 40);
    camera.position.set(0, 2.35 * aspectScale, 5.4 * aspectScale);
    camera.lookAt(0, 0.15, 0);

    // Composite Multi-Part Magic Dabba Assembly
    const dabbaGroup = new THREE.Group();
    scene.add(dabbaGroup);

    const kraftTex = createKraftPaperTexture(renderer, '#B98750');
    const lidCrestTex = createDabbaLidCrestTexture(renderer, 'gold');

    const kraftMat = new THREE.MeshStandardMaterial({
      map: kraftTex,
      roughness: 0.78,
      metalness: 0.04,
    });
    const innerCreamMat = new THREE.MeshStandardMaterial({
      color: 0xfff0d1,
      roughness: 0.65,
      metalness: 0.02,
    });
    const maroonRibbonMat = new THREE.MeshStandardMaterial({
      color: 0x981b27,
      roughness: 0.38,
      metalness: 0.18,
    });
    const goldTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xffc83d,
      roughness: 0.22,
      metalness: 0.85,
      clearcoat: 0.6,
    });
    const lidLabelMat = new THREE.MeshStandardMaterial({
      map: lidCrestTex,
      roughness: 0.42,
      metalness: 0.08,
    });

    // 1. Base Box Shell (hollowed illusion via base plate + 4 bevelled walls)
    const boxW = 2.35;
    const boxD = 2.35;
    const boxH = 1.05;
    const wallT = 0.08;

    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(boxW, wallT, boxD), kraftMat);
    floorMesh.position.y = -boxH / 2 + wallT / 2;
    floorMesh.castShadow = true;
    floorMesh.receiveShadow = true;
    dabbaGroup.add(floorMesh);

    const linerFloor = new THREE.Mesh(
      new THREE.BoxGeometry(boxW - 0.18, 0.03, boxD - 0.18),
      innerCreamMat
    );
    linerFloor.position.y = -boxH / 2 + wallT + 0.015;
    dabbaGroup.add(linerFloor);

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), kraftMat);
    frontWall.position.set(0, 0, boxD / 2 - wallT / 2);
    frontWall.castShadow = true;
    dabbaGroup.add(frontWall);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), kraftMat);
    backWall.position.set(0, 0, -boxD / 2 + wallT / 2);
    backWall.castShadow = true;
    dabbaGroup.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD - wallT * 2), kraftMat);
    leftWall.position.set(-boxW / 2 + wallT / 2, 0, 0);
    leftWall.castShadow = true;
    dabbaGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD - wallT * 2), kraftMat);
    rightWall.position.set(boxW / 2 - wallT / 2, 0, 0);
    rightWall.castShadow = true;
    dabbaGroup.add(rightWall);

    // Royal Maroon Belly Band around base
    const band = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.025, 0.24, boxD + 0.025), maroonRibbonMat);
    band.position.y = -0.15;
    dabbaGroup.add(band);

    // Gold brass accent trim along base seam
    const goldSeam = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.03, 0.035, boxD + 0.03), goldTrimMat);
    goldSeam.position.y = -0.02;
    dabbaGroup.add(goldSeam);

    // 2. Articulated Hinged Lid Group (pivots along back edge)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, boxH / 2, -boxD / 2);
    dabbaGroup.add(lidPivot);

    const lidBody = new THREE.Group();
    lidBody.position.set(0, 0.08, boxD / 2);
    lidPivot.add(lidBody);

    const lidTop = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.14, 0.16, boxD + 0.14), kraftMat);
    lidTop.castShadow = true;
    lidBody.add(lidTop);

    const lidRim = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.16, 0.04, boxD + 0.16), maroonRibbonMat);
    lidRim.position.y = -0.07;
    lidBody.add(lidRim);

    const lidLabel = new THREE.Mesh(
      new THREE.BoxGeometry(boxW - 0.14, 0.02, boxD - 0.14),
      lidLabelMat
    );
    lidLabel.position.y = 0.085;
    lidBody.add(lidLabel);

    // 3. Interior Delights (Laddus, Murukus, Podi Bowls)
    const itemsGroup = new THREE.Group();
    dabbaGroup.add(itemsGroup);

    const laddu1 = createLadduMesh(0xe0a12b, 0.25);
    laddu1.position.set(-0.55, -0.15, 0.42);
    const laddu2 = createLadduMesh(0xd96b1b, 0.24);
    laddu2.position.set(0.02, -0.15, 0.5);
    const muruku1 = createMurukuMesh(0.28);
    muruku1.position.set(0.56, -0.2, 0.35);
    const muruku2 = createMurukuMesh(0.25);
    muruku2.position.set(-0.48, -0.2, -0.35);
    const podi1 = createPodiBowlMesh(0xb63e22);
    podi1.position.set(0.45, -0.35, -0.38);
    const podi2 = createPodiBowlMesh(0x4f6d3a);
    podi2.position.set(-0.02, -0.35, -0.1);

    const floatingItems = [
      { obj: laddu1, base: laddu1.position.clone(), floatOffset: new THREE.Vector3(-0.45, 1.15, 0.45) },
      { obj: laddu2, base: laddu2.position.clone(), floatOffset: new THREE.Vector3(0.05, 1.38, 0.55) },
      { obj: muruku1, base: muruku1.position.clone(), floatOffset: new THREE.Vector3(0.58, 1.05, 0.3) },
      { obj: muruku2, base: muruku2.position.clone(), floatOffset: new THREE.Vector3(-0.55, 0.95, -0.25) },
      { obj: podi1, base: podi1.position.clone(), floatOffset: new THREE.Vector3(0.48, 0.85, -0.35) },
      { obj: podi2, base: podi2.position.clone(), floatOffset: new THREE.Vector3(-0.04, 0.92, -0.05) },
    ];
    floatingItems.forEach(({ obj }) => itemsGroup.add(obj));

    // 4. Golden Spice Particles
    const particleCount = 72;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 3.2;
      particlePositions[i * 3 + 1] = -0.2 + Math.random() * 2.2;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
      particleSeeds[i] = Math.random() * Math.PI * 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleTex = createGoldenSpiceParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.14,
      map: particleTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Contact shadow plane
    const shadowPlane = createContactShadowPlane(4.8, 4.8, 0.34);
    scene.add(shadowPlane);

    // Pointer parallax listener
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / (rect.width || 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / (rect.height || 1)) * 2 - 1;
      _targetRot.set(nx * 0.24, ny * 0.12);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      const aspect = w / h;
      aspectScale = getAspectScale(aspect);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let currentP = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      const targetP = prefersReducedMotion ? 0.35 : progressRef.current;
      currentP = THREE.MathUtils.damp(currentP, targetP, 5, delta);

      // Gentle float & pointer response
      const bob = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.06;
      dabbaGroup.position.y = bob;
      dabbaGroup.rotation.y = THREE.MathUtils.damp(
        dabbaGroup.rotation.y,
        0.35 + _targetRot.x + currentP * 0.65,
        4,
        delta
      );
      dabbaGroup.rotation.x = THREE.MathUtils.damp(
        dabbaGroup.rotation.x,
        _targetRot.y * 0.6,
        4,
        delta
      );

      // Camera softly approaches on scroll while preserving mobile portrait framing
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        (5.4 - currentP * 1.15) * aspectScale,
        4,
        delta
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        (2.35 + currentP * 0.25) * aspectScale,
        4,
        delta
      );
      camera.lookAt(0, 0.2 + currentP * 0.25, 0);

      // Hinged lid opens smoothly up to 108 deg
      const lidAngle = THREE.MathUtils.lerp(0, -Math.PI * 0.62, Math.min(1, currentP * 1.35 + 0.12));
      lidPivot.rotation.x = lidAngle;

      // Floating delights rise & spin out of the open dabba
      const itemFactor = Math.max(0, (currentP - 0.1) / 0.9);
      floatingItems.forEach((entry, i) => {
        entry.obj.position.set(
          entry.base.x + entry.floatOffset.x * itemFactor,
          entry.base.y + entry.floatOffset.y * itemFactor + Math.sin(elapsed * 1.8 + i) * 0.04 * itemFactor,
          entry.base.z + entry.floatOffset.z * itemFactor
        );
        entry.obj.rotation.y = elapsed * (0.4 + i * 0.08) * itemFactor;
      });

      // Animate golden spice particles
      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const seed = particleSeeds[i];
        const yBase = posAttr.getY(i);
        let nextY = yBase + delta * (0.14 + currentP * 0.22);
        if (nextY > 2.2) nextY = -0.3;
        posAttr.setY(i, nextY);
        posAttr.setX(i, posAttr.getX(i) + Math.sin(elapsed + seed) * 0.002);
      }
      posAttr.needsUpdate = true;
      particleMat.opacity = 0.35 + currentP * 0.55;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      disposeSceneResources(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="relative w-full h-full flex items-center justify-center p-6">
        <div className="relative max-w-md w-full rounded-2xl overflow-hidden border border-[#B98750]/40 bg-[#FFF0D1] shadow-xl">
          <img
            src={BRAND_IMAGES.gifts}
            alt="The Magic Dabba handcrafted festive gift box"
            referrerPolicy="no-referrer"
            className="w-full h-80 object-cover"
          />
          <div className="p-4 flex items-center justify-between bg-[#FFF8EB]">
            <span className="font-display text-xl font-semibold text-[#981B27]">
              The Magic Dabba Signature Box
            </span>
            <img
              src={BRAND_IMAGES.logo}
              alt="The Magic Dabba Crest"
              className="w-12 h-12 rounded-full object-cover border border-[#981B27]/30"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full min-h-[280px] sm:min-h-[380px] md:min-h-[480px] touch-pan-y"
      aria-label="Interactive 3D Magic Dabba gift box showcase"
    />
  );
}
