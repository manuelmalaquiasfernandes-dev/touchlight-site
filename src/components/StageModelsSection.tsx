import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODELS = [
  { file: 'electric-guitar.glb', label: 'Guitarra elétrica' },
  { file: 'acoustic-guitar.glb', label: 'Guitarra acústica' },
  { file: 'bass-guitar.glb', label: 'Baixo' },
  { file: 'drum-kit.glb', label: 'Bateria' },
  { file: 'grand-piano.glb', label: 'Piano de cauda' },
  { file: 'keyboard.glb', label: 'Teclado' },
] as const;

function disposeModel(object: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  object.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    geometries.add(node.geometry);
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(material);
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) textures.add(value);
      }
    }
  });
  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
  geometries.forEach((geometry) => geometry.dispose());
}

export function StageModelsSection() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<(typeof MODELS)[number]>(MODELS[0]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let active = true;
    let model: THREE.Object3D | undefined;
    let frame = 0;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#151c27');
    const camera = new THREE.PerspectiveCamera(42, 1, 0.01, 100);
    scene.add(new THREE.HemisphereLight('#e4efff', '#475569', 2.3));
    const key = new THREE.DirectionalLight('#fff0d6', 3);
    key.position.set(3, 5, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#76b8d7', 1.5);
    rim.position.set(-4, 3, -3);
    scene.add(rim);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    } catch {
      setStatus('error');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 0.2;
    controls.maxDistance = 15;
    controls.enablePan = false;
    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();
    const render = () => {
      frame = requestAnimationFrame(render);
      controls.update();
      renderer.render(scene, camera);
    };
    render();
    setStatus('loading');
    const base = import.meta.env.BASE_URL || '/';
    const url = `${base.endsWith('/') ? base : `${base}/`}stage-preview/${selected.file}`;
    new GLTFLoader().load(url, (gltf) => {
      if (!active) { disposeModel(gltf.scene); return; }
      model = gltf.scene;
      const bounds = new THREE.Box3().setFromObject(model);
      if (bounds.isEmpty()) { setStatus('error'); disposeModel(model); model = undefined; return; }
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      model.position.sub(center);
      scene.add(model);
      const radius = Math.max(size.length() * 0.5, 0.3);
      camera.position.set(radius * 1.4, radius * 0.7, radius * 2.5);
      camera.near = Math.max(0.01, radius / 100);
      camera.far = Math.max(100, radius * 20);
      camera.updateProjectionMatrix();
      controls.target.set(0, 0, 0);
      controls.update();
      setStatus('ready');
    }, undefined, () => { if (active) setStatus('error'); });

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      if (model) disposeModel(model);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [selected]);

  return (
    <section className="py-16 sm:py-22 border-b border-white/[0.06]" aria-labelledby="modelos-palco-title">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-medium text-cyan-300 tracking-wide mb-3">MODELOS 3D INCLUÍDOS</p>
        <h2 id="modelos-palco-title" className="text-2xl sm:text-4xl font-bold text-white">Vê os instrumentos de palco</h2>
        <p className="mt-3 text-neutral-300 max-w-2xl">Seleciona um modelo e arrasta para rodar. Estes são os instrumentos GLB incluídos no TouchLight 3.3.19. Os músicos completos e novos modelos de truss e line array continuam em desenvolvimento.</p>
        <div className="mt-7 grid gap-5 lg:grid-cols-[230px_1fr]">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2" aria-label="Selecionar instrumento">
            {MODELS.map((item) => <button key={item.file} type="button" onClick={() => setSelected(item)} aria-pressed={selected.file === item.file} className={`min-h-11 rounded-lg px-3 py-2 text-left text-sm border transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${selected.file === item.file ? 'border-amber-400 bg-amber-400/15 text-white' : 'border-white/10 bg-[#121a25] text-neutral-300 hover:bg-[#1e293b]'}`}>{item.label}</button>)}
          </div>
          <div className="relative h-[360px] sm:h-[480px] rounded-xl overflow-hidden border border-cyan-300/20 bg-[#151c27]">
            <div ref={mountRef} className="w-full h-full touch-none" aria-label={`Modelo 3D: ${selected.label}`} />
            {status !== 'ready' && <p role="status" className="absolute inset-0 grid place-items-center text-sm text-neutral-200 pointer-events-none">{status === 'loading' ? 'A carregar modelo…' : 'Não foi possível mostrar este modelo neste dispositivo.'}</p>}
          </div>
        </div>
        <p className="mt-4 text-xs text-neutral-400">Modelos de <a href="/creditos-modelos.html" className="text-amber-300 underline underline-offset-2">vinish.dev, licença CC BY 4.0</a>. A pré-visualização mostra cada instrumento isolado.</p>
      </div>
    </section>
  );
}
