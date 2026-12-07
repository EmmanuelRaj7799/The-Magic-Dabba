import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Product } from '../types/commerce';
import {
  addStudioThreePointLights,
  applyStudioEnvironment,
  createContactShadowPlane,
  createDabbaLidCrestTexture,
  createKraftPaperTexture,
  createLadduMesh,
  createMurukuMesh,
  createPodiBowlMesh,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeSceneResources,
} from './threeUtils';

export type GiftBoxDesignId = 'kraft-classic' | 'royal-maroon' | 'golden-heritage';

interface GiftBox3DPreviewProps {
  boxDesign: GiftBoxDesignId;
  selectedItems: { product: Product; quantity: number }[];
}

export function GiftBox3DPreview({ boxDesign, selectedItems }: GiftBox3DPreviewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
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
    const aspect = w / h;
    const scale = aspect < 1 ? Math.min(1.45, 1.05 / Math.max(aspect, 0.6)) : 1;
    const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 30);
    camera.position.set(0, 3.1 * scale, 4.1 * scale);
    camera.lookAt(0, 0, 0);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.8;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.46;

    const boxGroup = new THREE.Group();
    scene.add(boxGroup);

    const baseHex =
      boxDesign === 'royal-maroon'
        ? '#65151D'
        : boxDesign === 'golden-heritage'
        ? '#D99E26'
        : '#B98750';
    const boxTex = createKraftPaperTexture(renderer, baseHex);
    const lidTex = createDabbaLidCrestTexture(
      renderer,
      boxDesign === 'royal-maroon' ? 'maroon' : 'gold'
    );

    const boxMat = new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.72 });
    const linerMat = new THREE.MeshStandardMaterial({ color: 0xfff0d1, roughness: 0.6 });
    const trimMat = new THREE.MeshPhysicalMaterial({
      color: boxDesign === 'royal-maroon' ? 0xffc83d : 0x981b27,
      roughness: 0.3,
      metalness: 0.4,
    });
    const lidLabelMat = new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.45 });

    const bw = 2.6;
    const bd = 2.2;
    const bh = 0.82;
    const wt = 0.08;

    const floor = new THREE.Mesh(new THREE.BoxGeometry(bw, wt, bd), boxMat);
    floor.position.y = -bh / 2 + wt / 2;
    floor.castShadow = true;
    boxGroup.add(floor);

    const liner = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.18, 0.03, bd - 0.18), linerMat);
    liner.position.y = -bh / 2 + wt + 0.015;
    boxGroup.add(liner);

    const fWall = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, wt), boxMat);
    fWall.position.set(0, 0, bd / 2 - wt / 2);
    boxGroup.add(fWall);

    const bWall = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, wt), boxMat);
    bWall.position.set(0, 0, -bd / 2 + wt / 2);
    boxGroup.add(bWall);

    const lWall = new THREE.Mesh(new THREE.BoxGeometry(wt, bh, bd - wt * 2), boxMat);
    lWall.position.set(-bw / 2 + wt / 2, 0, 0);
    boxGroup.add(lWall);

    const rWall = new THREE.Mesh(new THREE.BoxGeometry(wt, bh, bd - wt * 2), boxMat);
    rWall.position.set(bw / 2 - wt / 2, 0, 0);
    boxGroup.add(rWall);

    const bellyBand = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.03, 0.18, bd + 0.03), trimMat);
    bellyBand.position.y = -0.15;
    boxGroup.add(bellyBand);

    // Open propped lid behind the box
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, bh / 2, -bd / 2);
    lidGroup.rotation.x = -Math.PI * 0.58;
    const lidSlab = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.12, 0.14, bd + 0.12), boxMat);
    lidSlab.position.set(0, 0.06, bd / 2);
    lidGroup.add(lidSlab);
    const lidCrest = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.25, 0.02, bd - 0.25), lidLabelMat);
    lidCrest.position.set(0, 0.14, bd / 2);
    lidGroup.add(lidCrest);
    boxGroup.add(lidGroup);

    // Populate selected items neatly in grid inside box
    const slots: [number, number][] = [
      [-0.75, -0.48],
      [0, -0.48],
      [0.75, -0.48],
      [-0.75, 0.42],
      [0, 0.42],
      [0.75, 0.42],
    ];

    selectedItems.slice(0, 6).forEach((entry, idx) => {
      const [sx, sz] = slots[idx];
      const accentHex = parseInt(entry.product.accentHex.replace('#', ''), 16) || 0xe0a12b;
      const itemMesh =
        entry.product.category === 'savouries'
          ? createMurukuMesh(0.28)
          : entry.product.category === 'podis'
          ? createPodiBowlMesh(accentHex)
          : createLadduMesh(accentHex, 0.24);
      itemMesh.position.set(sx, entry.product.category === 'podis' ? -0.32 : -0.14, sz);
      boxGroup.add(itemMesh);
    });

    const shadow = createContactShadowPlane(4.4, 4.0, 0.3);
    shadow.position.y = -0.58;
    scene.add(shadow);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;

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

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const changed = controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty || changed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);
    const onResize = () => {
      if (!container) return;
      const rw = container.clientWidth || 500;
      const rh = container.clientHeight || 400;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
      requestRender();
    };
    window.addEventListener('resize', onResize);
    requestRender();
    const imgTimer = window.setTimeout(requestRender, 450);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      clearTimeout(imgTimer);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      disposeSceneResources(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, [boxDesign, selectedItems]);

  if (webglFailed) {
    return (
      <div className="rounded-2xl border border-[#B98750]/40 bg-[#FFF0D1] p-8 text-center">
        <p className="font-display text-2xl font-semibold text-[#981B27]">
          Your Custom Magic Dabba
        </p>
        <p className="text-sm text-[#241A17]/80 mt-2">
          {selectedItems.length} selection{selectedItems.length === 1 ? '' : 's'} packed in {boxDesign.replace('-', ' ')} finish.
        </p>
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl border border-[#B98750]/35 bg-gradient-to-b from-[#FFF8EB] to-[#FFF0D1] overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-[280px] sm:h-[340px] md:h-[420px] cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D custom gift box preview. Drag to rotate."
      />
      <div className="px-4 py-2.5 border-t border-[#B98750]/25 bg-[#FFF8EB] flex items-center justify-between text-xs text-[#241A17]/75">
        <span>Drag to rotate 3D gift box</span>
        <span className="tabular-nums font-medium text-[#981B27]">
          {selectedItems.length} item{selectedItems.length === 1 ? '' : 's'} packed
        </span>
      </div>
    </div>
  );
}
