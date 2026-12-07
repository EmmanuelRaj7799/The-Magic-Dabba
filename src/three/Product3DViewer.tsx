import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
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

export type PackagingMode = 'box' | 'jar' | 'pouch';

interface Product3DViewerProps {
  product: Product;
}

export function Product3DViewer({ product }: Product3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const [packMode, setPackMode] = useState<PackagingMode>(
    product.category === 'podis' ? 'jar' : 'box'
  );
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    setPackMode(product.category === 'podis' ? 'jar' : 'box');
  }, [product.id, product.category]);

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
    const h = container.clientHeight || 420;
    const initAspect = w / h;
    const scale = initAspect < 1 ? Math.min(1.45, 1.05 / Math.max(initAspect, 0.6)) : 1;
    const camera = new THREE.PerspectiveCamera(35, initAspect, 0.1, 30);
    camera.position.set(2.8 * scale, 2.3 * scale, 3.6 * scale);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.4;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 0.15, 0);
    controlsRef.current = controls;

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const kraftTex = createKraftPaperTexture(renderer, '#B98750');
    const lidTex = createDabbaLidCrestTexture(renderer, 'gold');

    const kraftMat = new THREE.MeshStandardMaterial({ map: kraftTex, roughness: 0.78 });
    const maroonMat = new THREE.MeshStandardMaterial({ color: 0x981b27, roughness: 0.4, metalness: 0.15 });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xffc83d,
      roughness: 0.25,
      metalness: 0.8,
      clearcoat: 0.5,
    });
    const labelMat = new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.42 });

    const accentColor = parseInt(product.accentHex.replace('#', ''), 16) || 0xe0a12b;

    if (packMode === 'box') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.78, 1.9), kraftMat);
      base.position.y = -0.18;
      base.castShadow = true;
      rootGroup.add(base);

      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.22, 1.94), maroonMat);
      ribbon.position.y = -0.18;
      rootGroup.add(ribbon);

      const lid = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.18, 2.0), kraftMat);
      lid.position.y = 0.28;
      lid.castShadow = true;
      rootGroup.add(lid);

      const crest = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.03, 1.65), labelMat);
      crest.position.y = 0.38;
      rootGroup.add(crest);

      // Decorative product sample resting beside box
      const sample =
        product.category === 'savouries'
          ? createMurukuMesh(0.28)
          : product.category === 'podis'
          ? createPodiBowlMesh(accentColor)
          : createLadduMesh(accentColor, 0.22);
      sample.position.set(1.25, -0.35, 0.75);
      rootGroup.add(sample);
    } else if (packMode === 'jar') {
      // Reusable Glass Storage Jar with Kraft/Gold Lid & Inner Contents
      const jarProfile = [
        new THREE.Vector2(0, -0.55),
        new THREE.Vector2(0.55, -0.55),
        new THREE.Vector2(0.62, -0.45),
        new THREE.Vector2(0.62, 0.42),
        new THREE.Vector2(0.5, 0.55),
        new THREE.Vector2(0.5, 0.65),
      ];
      const glassGeo = new THREE.LatheGeometry(jarProfile, 32);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.08,
        metalness: 0,
        transmission: isSoftwareGl ? 0 : 0.88,
        transparent: true,
        opacity: isSoftwareGl ? 0.36 : 1,
        ior: 1.52,
        thickness: 0.4,
        depthWrite: false,
      });
      const glassJar = new THREE.Mesh(glassGeo, glassMat);
      glassJar.renderOrder = 2;
      rootGroup.add(glassJar);

      // Inner product fill
      if (product.category === 'podis') {
        const fill = new THREE.Mesh(
          new THREE.CylinderGeometry(0.54, 0.54, 0.75, 24),
          new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.92 })
        );
        fill.position.y = -0.14;
        rootGroup.add(fill);
      } else {
        for (let i = 0; i < 4; i++) {
          const item =
            product.category === 'savouries'
              ? createMurukuMesh(0.22)
              : createLadduMesh(accentColor, 0.18);
          item.position.set(
            Math.cos((i * Math.PI) / 2) * 0.22,
            -0.25 + i * 0.16,
            Math.sin((i * Math.PI) / 2) * 0.22
          );
          rootGroup.add(item);
        }
      }

      // Metallic Gold Cap
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.16, 32), goldMat);
      lid.position.y = 0.7;
      lid.castShadow = true;
      rootGroup.add(lid);

      // Wrap-around Magic Dabba Belly Label
      const labelBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.635, 0.635, 0.42, 32, 1, true),
        labelMat
      );
      labelBand.position.y = -0.02;
      labelBand.renderOrder = 3;
      rootGroup.add(labelBand);
    } else {
      // Eco Kraft Stand-Up Refill Pouch
      const pouchGeo = new THREE.BoxGeometry(1.35, 1.75, 0.45, 4, 4, 2);
      const pos = pouchGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const taper = THREE.MathUtils.mapLinear(y, -0.875, 0.875, 1.15, 0.15);
        pos.setZ(i, z * taper);
      }
      pouchGeo.computeVertexNormals();
      const pouch = new THREE.Mesh(pouchGeo, kraftMat);
      pouch.position.y = 0.15;
      pouch.castShadow = true;
      rootGroup.add(pouch);

      const frontSticker = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), labelMat);
      frontSticker.position.set(0, 0.18, 0.2);
      frontSticker.rotation.x = -0.11;
      rootGroup.add(frontSticker);

      const sealStrip = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 0.08), maroonMat);
      sealStrip.position.set(0, 0.95, 0);
      rootGroup.add(sealStrip);
    }

    const shadowPlane = createContactShadowPlane(3.8, 3.8, 0.3);
    shadowPlane.position.y = -0.62;
    scene.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced on-demand rendering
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
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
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
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);
    const onResize = () => {
      if (!container) return;
      const rw = container.clientWidth || 500;
      const rh = container.clientHeight || 420;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Initial render + redraw once PNG emblem finishes loading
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
  }, [packMode, product.accentHex, product.category]);

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    const nextDist = THREE.MathUtils.clamp(offset.length() * factor, 2.4, 7.5);
    offset.setLength(nextDist);
    cam.position.copy(ctrl.target).add(offset);
    requestRenderRef.current();
  };

  const handleReset = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const scale = cam.aspect < 1 ? Math.min(1.45, 1.05 / Math.max(cam.aspect, 0.6)) : 1;
    cam.position.set(2.8 * scale, 2.3 * scale, 3.6 * scale);
    ctrl.target.set(0, 0.15, 0);
    ctrl.update();
    requestRenderRef.current();
  };

  if (webglFailed) {
    return (
      <div className="relative rounded-2xl overflow-hidden border border-[#B98750]/30 bg-[#FFF0D1] aspect-[4/3]">
        <img
          src={product.images[0]}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl border border-[#B98750]/30 bg-gradient-to-b from-[#FFF8EB] to-[#FFF0D1] overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-[290px] sm:h-[360px] md:h-[420px] cursor-grab active:cursor-grabbing"
        aria-label={`3D packaging viewer for ${product.name}. Drag to rotate.`}
      />

      {/* Compact control dock */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 sm:py-3 border-t border-[#B98750]/25 bg-[#FFF8EB]/95">
        <div className="flex items-center gap-1 bg-[#FFF0D1] p-1 rounded-lg border border-[#B98750]/30 overflow-x-auto max-w-full">
          {(
            [
              { id: 'box', label: 'Kraft Box' },
              { id: 'jar', label: 'Glass Jar' },
              { id: 'pouch', label: 'Refill Pouch' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setPackMode(mode.id)}
              className={`px-2.5 sm:px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                packMode === mode.id
                  ? 'bg-[#981B27] text-[#FFF8EB]'
                  : 'text-[#241A17] hover:bg-[#FFC83D]/30'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={() => handleZoom(0.84)}
            aria-label="Zoom in 3D packaging"
            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border border-[#B98750]/40 text-[#241A17] hover:bg-[#FFC83D]/30 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1.18)}
            aria-label="Zoom out 3D packaging"
            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border border-[#B98750]/40 text-[#241A17] hover:bg-[#FFC83D]/30 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset 3D view"
            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border border-[#B98750]/40 text-[#241A17] hover:bg-[#FFC83D]/30 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
