import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  addStudioThreePointLights,
  applyStudioEnvironment,
  createContactShadowPlane,
  createDabbaLidCrestTexture,
  createKraftPaperTexture,
  createLadduMesh,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeSceneResources,
} from './threeUtils';

interface Unboxing3DCanvasProps {
  mode: 'unboxing' | 'sustainable';
}

export function Unboxing3DCanvas({ mode }: Unboxing3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(true);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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

    const w = container.clientWidth || 500;
    const h = container.clientHeight || 400;
    const initAspect = w / h;
    const getScale = (aspect: number) =>
      aspect < 1 ? Math.min(1.45, 1.05 / Math.max(aspect, 0.6)) : 1;
    const initScale = getScale(initAspect);
    const camera = new THREE.PerspectiveCamera(35, initAspect, 0.1, 30);
    camera.position.set(0.5 * initScale, 2.5 * initScale, 4.6 * initScale);
    camera.lookAt(0, 0.2, 0);

    const root = new THREE.Group();
    scene.add(root);

    const kraftTex = createKraftPaperTexture(renderer, '#B98750');
    const lidTex = createDabbaLidCrestTexture(renderer, 'gold');

    const kraftMat = new THREE.MeshStandardMaterial({ map: kraftTex, roughness: 0.78 });
    const maroonMat = new THREE.MeshStandardMaterial({ color: 0x981b27, roughness: 0.4 });
    const labelMat = new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.45 });

    // Thank-you & story card texture
    const cardCanvas = document.createElement('canvas');
    cardCanvas.width = 512;
    cardCanvas.height = 340;
    const cctx = cardCanvas.getContext('2d')!;
    cctx.fillStyle = '#FFF0D1';
    cctx.fillRect(0, 0, 512, 340);
    cctx.strokeStyle = '#981B27';
    cctx.lineWidth = 8;
    cctx.strokeRect(18, 18, 476, 304);
    cctx.fillStyle = '#981B27';
    cctx.font = 'bold 42px Georgia, serif';
    cctx.textAlign = 'center';
    cctx.fillText('THANK YOU', 256, 118);
    cctx.fillStyle = '#241A17';
    cctx.font = '600 28px Georgia, serif';
    cctx.fillText('THE MAGIC DABBA', 256, 174);
    cctx.fillStyle = '#65151D';
    cctx.font = 'italic 24px Georgia, serif';
    cctx.fillText('Magic in Every Bite', 256, 224);

    const cardTex = new THREE.CanvasTexture(cardCanvas);
    cardTex.colorSpace = THREE.SRGBColorSpace;
    cardTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Base box
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.8, 2.1), kraftMat);
    box.position.y = -0.2;
    box.castShadow = true;
    root.add(box);

    const band = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.2, 2.14), maroonMat);
    band.position.y = -0.2;
    root.add(band);

    // Lid pivot
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.2, -1.05);
    root.add(lidPivot);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 2.2), kraftMat);
    lidMesh.position.set(0, 0.07, 1.05);
    lidPivot.add(lidMesh);
    const lidArt = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.02, 1.85), labelMat);
    lidArt.position.set(0, 0.15, 1.05);
    lidPivot.add(lidArt);

    // Rising Thank You Card + Ingredient Story Card + Reusable Jar/Sample
    const thankCard = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.98, 0.03),
      new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.65 })
    );
    thankCard.position.set(-0.15, 0.35, 0.1);
    root.add(thankCard);

    const oliveCard = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.78, 0.025),
      new THREE.MeshStandardMaterial({ color: mode === 'sustainable' ? 0x667447 : 0xffc83d, roughness: 0.6 })
    );
    oliveCard.position.set(0.32, 0.22, -0.25);
    oliveCard.rotation.y = -0.18;
    root.add(oliveCard);

    const miniSample = createLadduMesh(0xe0a12b, 0.2);
    miniSample.position.set(0.65, 0.28, 0.45);
    root.add(miniSample);

    const shadow = createContactShadowPlane(4.2, 4.2, 0.3);
    shadow.position.y = -0.65;
    scene.add(shadow);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let openVal = 1;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const t = clock.getElapsedTime();

      const target = isOpenRef.current ? 1 : 0;
      openVal = THREE.MathUtils.damp(openVal, target, 5, delta);

      lidPivot.rotation.x = THREE.MathUtils.lerp(0, -Math.PI * 0.62, openVal);
      thankCard.position.y = THREE.MathUtils.lerp(-0.1, 0.88, openVal) + Math.sin(t * 1.4) * 0.03 * openVal;
      oliveCard.position.y = THREE.MathUtils.lerp(-0.15, 0.68, openVal);
      miniSample.position.y = THREE.MathUtils.lerp(-0.1, 0.48, openVal) + Math.cos(t * 1.6) * 0.03 * openVal;
      root.rotation.y = Math.sin(t * 0.35) * 0.22;

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }
    tick();

    const onResize = () => {
      if (!container) return;
      const rw = container.clientWidth || 500;
      const rh = container.clientHeight || 400;
      const aspect = rw / rh;
      const s = getScale(aspect);
      camera.aspect = aspect;
      camera.position.set(0.5 * s, 2.5 * s, 4.6 * s);
      camera.lookAt(0, 0.2, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      disposeSceneResources(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, [mode]);

  return (
    <div className="relative rounded-2xl border border-[#B98750]/35 bg-[#FFF8EB] overflow-hidden">
      {webglFailed ? (
        <div className="p-8 text-center bg-[#FFF0D1] min-h-[320px] flex flex-col items-center justify-center">
          <p className="font-display text-3xl font-bold text-[#981B27]">THANK YOU</p>
          <p className="font-display text-xl text-[#241A17] mt-1">THE MAGIC DABBA</p>
          <p className="text-sm italic text-[#65151D] mt-1">Magic in Every Bite</p>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-[280px] sm:h-[320px] md:h-[380px] touch-pan-y" />
      )}
      <div className="px-4 py-3 border-t border-[#B98750]/25 bg-[#FFF8EB] flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#241A17]/75">
          {mode === 'sustainable'
            ? 'Recyclable Kraft & Reusable Jar Concept'
            : 'Thank-You & Ingredient Story Unboxing'}
        </span>
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold bg-[#981B27] text-[#FFF8EB] hover:bg-[#65151D] transition-colors whitespace-nowrap shrink-0"
        >
          {isOpen ? 'Close Dabba' : 'Open Dabba'}
        </button>
      </div>
    </div>
  );
}
