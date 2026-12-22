import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

type ViewMode = 'exterior' | 'xlr' | 'usb' | 'interior';

export function TouchLightGlbViewer() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [view, setView] = useState<ViewMode>('exterior');
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.005,
      50,
    );
    camera.position.set(0.14, 0.11, 0.16);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(0.4, 0.6, 0.5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xffb37a, 0.6);
    fillLight.position.set(-0.4, -0.2, -0.3);
    scene.add(fillLight);

    const loader = new GLTFLoader();
    const modelUrl = `${import.meta.env.BASE_URL}models/TouchLight.glb`;

    let rafId = 0;
    let disposed = false;

    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        scene.add(model);
        rootRef.current = model;
        controls.target.set(0, 0, 0);
        controls.update();
      },
      undefined,
      () => {
        if (!disposed) setError('Não foi possível carregar TouchLight.glb.');
      },
    );

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    const model = rootRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!model || !camera || !controls) return;

    const tampa = model.getObjectByName('Tampa');
    const logo = model.getObjectByName('TouchLight');

    if (view === 'interior') {
      if (tampa) tampa.visible = false;
      if (logo) logo.visible = false;
      camera.position.set(0, 0.16, 0.04);
    } else {
      if (tampa) tampa.visible = true;
      if (logo) logo.visible = true;
      if (view === 'xlr') camera.position.set(0, 0.04, 0.18);
      else if (view === 'usb') camera.position.set(0, 0.04, -0.18);
      else camera.position.set(0.14, 0.11, 0.16);
    }
    controls.update();
  }, [view]);

  return (
    <div className="relative w-full h-[460px] rounded-2xl overflow-hidden bg-neutral-900/60">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-black/70 px-3 py-2 rounded-full">
        {(['exterior', 'xlr', 'usb', 'interior'] as ViewMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setView(mode)}
            className={`px-3 py-1 rounded-full text-sm capitalize ${
              view === mode ? 'bg-orange-500 text-white' : 'text-neutral-200'
            }`}
          >
            {mode === 'usb' ? 'USB-C' : mode}
          </button>
        ))}
      </div>
      {error && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-red-300 bg-black/80">
          {error}
        </div>
      )}
    </div>
  );
}
