import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Box, Cpu, Plug, RefreshCw, RotateCcw, Usb } from 'lucide-react';

type ViewId = 'exterior' | 'xlr' | 'usbc' | 'interior';
type ViewerStatus = 'loading' | 'ready' | 'error' | 'no-webgl';

interface CameraAnchor {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

interface LidNodeEntry {
  object: THREE.Object3D;
  initialVisible: boolean;
}

const VIEW_BUTTONS: { id: ViewId; label: string }[] = [
  { id: 'exterior', label: 'Exterior' },
  { id: 'xlr', label: 'XLR' },
  { id: 'usbc', label: 'USB-C' },
  { id: 'interior', label: 'Interior' },
];

const MODEL_RELATIVE_PATH = 'models/TouchLight.glb';
const LID_NODE_PATTERN = /(tampa|touchlight|lid|cover|top_shell|top_plate|topo)/i;

function getModelUrl(): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${MODEL_RELATIVE_PATH}`;
}

function getResourceBaseUrl(): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}models/`;
}

function detectWebGLSupport(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

function hasGlbMagicHeader(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 12) return false;
  const bytes = new Uint8Array(buffer, 0, 4);
  // Cabeçalho binário oficial glTF ("glTF")
  return bytes[0] === 0x67 && bytes[1] === 0x6c && bytes[2] === 0x54 && bytes[3] === 0x46;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 26, 256, 256, 238);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.68)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function disposeObject3D(object: THREE.Object3D): void {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry?.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const mat of materials) {
      if (!mat) continue;
      for (const value of Object.values(mat)) {
        if (value instanceof THREE.Texture) {
          value.dispose();
        }
      }
      mat.dispose();
    }
  });
}

function computeViewAnchors(box: THREE.Box3): Record<ViewId, CameraAnchor> {
  const center = box.getCenter(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const radius = Math.max(sphere.radius, 0.5);
  const dist = radius * 2.65;

  return {
    exterior: {
      position: new THREE.Vector3(
        center.x + dist * 0.68,
        center.y + dist * 0.48,
        center.z + dist * 0.72
      ),
      target: center.clone(),
    },
    xlr: {
      position: new THREE.Vector3(
        center.x,
        center.y + dist * 0.08,
        center.z + dist * 1.02
      ),
      target: center.clone(),
    },
    usbc: {
      position: new THREE.Vector3(
        center.x,
        center.y + dist * 0.08,
        center.z - dist * 1.02
      ),
      target: center.clone(),
    },
    interior: {
      position: new THREE.Vector3(
        center.x + dist * 0.56,
        center.y + dist * 0.92,
        center.z + dist * 0.56
      ),
      target: center.clone(),
    },
  };
}

export function TouchLightGlbViewer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [status, setStatus] = useState<ViewerStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [activeView, setActiveView] = useState<ViewId>('exterior');
  const [reloadToken, setReloadToken] = useState(0);

  const controllerRef = useRef<{
    selectView: (viewId: ViewId) => void;
  } | null>(null);

  const handleRetry = useCallback(() => {
    setErrorMessage('');
    setActiveView('exterior');
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    const containerEl = containerRef.current;
    if (!mountEl || !containerEl) return;

    let disposed = false;
    const abortController = new AbortController();
    let cleanupScene: (() => void) | null = null;

    const initViewer = async () => {
      setStatus('loading');
      setErrorMessage('');

      const { supported, isSoftwareGl } = detectWebGLSupport();
      if (!supported) {
        if (!disposed) {
          setStatus('no-webgl');
          setErrorMessage(
            'WebGL indisponível neste navegador. Ative a aceleração gráfica para visualizar o modelo 3D.'
          );
        }
        return;
      }

      const modelUrl = getModelUrl();
      let glbBuffer: ArrayBuffer;

      try {
        const response = await fetch(modelUrl, {
          method: 'GET',
          cache: 'no-cache',
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? `Modelo 3D não encontrado (HTTP 404) em ${MODEL_RELATIVE_PATH}.`
              : `Falha ao transferir o modelo 3D (HTTP ${response.status}).`
          );
        }

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('text/html')) {
          throw new Error(
            `Ficheiro ${MODEL_RELATIVE_PATH} ainda não foi publicado no diretório public/models/.`
          );
        }

        const buffer = await response.arrayBuffer();
        if (!hasGlbMagicHeader(buffer)) {
          throw new Error(
            `O ficheiro em ${MODEL_RELATIVE_PATH} não é um modelo binário .glb válido.`
          );
        }

        glbBuffer = buffer;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!disposed) {
          const message =
            err instanceof Error
              ? err.message
              : `Não foi possível carregar ${MODEL_RELATIVE_PATH}.`;
          setErrorMessage(message);
          setStatus('error');
        }
        return;
      }

      if (disposed) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        setStatus('no-webgl');
        setErrorMessage('Não foi possível inicializar o contexto WebGL neste dispositivo.');
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'none';

      mountEl.innerHTML = '';
      mountEl.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b0f17);
      scene.fog = new THREE.FogExp2(0x0b0f17, 0.042);

      const initWidth = Math.max(1, mountEl.clientWidth || containerEl.clientWidth);
      const initHeight = Math.max(1, mountEl.clientHeight || containerEl.clientHeight);
      const camera = new THREE.PerspectiveCamera(35, initWidth / initHeight, 0.05, 100);
      camera.position.set(3.2, 2.2, 3.4);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      pmremGenerator.dispose();

      // Iluminação equilibrada de estúdio (quente/frio + contorno âmbar)
      const hemiLight = new THREE.HemisphereLight(0xc8dcf8, 0x161922, 0.95);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff4df, 2.15);
      keyLight.position.set(4.5, 6.4, 5.0);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 22;
        keyLight.shadow.camera.left = -4;
        keyLight.shadow.camera.right = 4;
        keyLight.shadow.camera.top = 4;
        keyLight.shadow.camera.bottom = -4;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.25);
      rimLight.position.set(-4.2, 3.0, -4.4);
      scene.add(rimLight);

      const shadowTex = createContactShadowTexture();
      const shadowGeo = new THREE.PlaneGeometry(5.2, 4.8);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.7,
      });
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.002;
      scene.add(shadowPlane);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enablePan = false;
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.065;
      controls.rotateSpeed = 0.82;
      controls.zoomSpeed = 0.85;
      controls.minDistance = 1.4;
      controls.maxDistance = 10.0;
      controls.minPolarAngle = 0.12;
      controls.maxPolarAngle = Math.PI * 0.58;
      controls.autoRotate = !isSoftwareGl && !prefersReducedMotion;
      controls.autoRotateSpeed = 0.68;
      controls.update();

      let loadedModel: THREE.Object3D | null = null;
      let lidNodes: LidNodeEntry[] = [];
      let viewAnchors: Record<ViewId, CameraAnchor> = computeViewAnchors(
        new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1, 1))
      );

      const desiredCamPos = camera.position.clone();
      const desiredTarget = controls.target.clone();
      let transitioningCamera = false;

      let isVisible = true;
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let lastTimestamp = performance.now();

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext();
        if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) return;
            const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
        } else {
          frameId = window.setTimeout(cb, 80);
        }
      }

      function stepFrame(now: number) {
        if (disposed) return;
        renderDirty = false;

        const delta = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
        lastTimestamp = now;

        if (transitioningCamera) {
          if (isSoftwareGl || prefersReducedMotion) {
            camera.position.copy(desiredCamPos);
            controls.target.copy(desiredTarget);
            transitioningCamera = false;
          } else {
            const lambda = 7.2;
            camera.position.x = THREE.MathUtils.damp(
              camera.position.x,
              desiredCamPos.x,
              lambda,
              delta
            );
            camera.position.y = THREE.MathUtils.damp(
              camera.position.y,
              desiredCamPos.y,
              lambda,
              delta
            );
            camera.position.z = THREE.MathUtils.damp(
              camera.position.z,
              desiredCamPos.z,
              lambda,
              delta
            );
            controls.target.x = THREE.MathUtils.damp(
              controls.target.x,
              desiredTarget.x,
              lambda,
              delta
            );
            controls.target.y = THREE.MathUtils.damp(
              controls.target.y,
              desiredTarget.y,
              lambda,
              delta
            );
            controls.target.z = THREE.MathUtils.damp(
              controls.target.z,
              desiredTarget.z,
              lambda,
              delta
            );

            if (
              camera.position.distanceToSquared(desiredCamPos) < 0.0004 &&
              controls.target.distanceToSquared(desiredTarget) < 0.0004
            ) {
              camera.position.copy(desiredCamPos);
              controls.target.copy(desiredTarget);
              transitioningCamera = false;
            }
          }
        }

        const controlsChanged = controls.update();
        renderer.render(scene, camera);

        const keepAnimating =
          isVisible &&
          (transitioningCamera ||
            (controls.autoRotate && !isSoftwareGl) ||
            (controlsChanged && !isSoftwareGl));

        const done = () => {
          if (disposed) return;
          renderBusy = false;
          if (renderDirty || keepAnimating) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      }

      function requestRender() {
        if (disposed || !isVisible) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = window.requestAnimationFrame(stepFrame);
      }

      function applyLidVisibility(showInterior: boolean) {
        for (const entry of lidNodes) {
          entry.object.visible = showInterior ? false : entry.initialVisible;
        }
      }

      const handleControlsStart = () => {
        transitioningCamera = false;
        if (controls.autoRotate) {
          controls.autoRotate = false;
        }
        requestRender();
      };

      const handleControlsChange = () => {
        requestRender();
      };

      controls.addEventListener('start', handleControlsStart);
      controls.addEventListener('change', handleControlsChange);

      const handleContextLost = (event: Event) => {
        event.preventDefault();
        setErrorMessage('O contexto gráfico WebGL foi interrompido pelo navegador.');
        setStatus('no-webgl');
      };

      const handleContextRestored = () => {
        setErrorMessage('');
        setStatus('ready');
        requestRender();
      };

      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      const resizeObserver = new ResizeObserver((entries) => {
        if (disposed) return;
        for (const entry of entries) {
          const w = Math.max(1, Math.floor(entry.contentRect.width));
          const h = Math.max(1, Math.floor(entry.contentRect.height));
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
          requestRender();
        }
      });
      resizeObserver.observe(mountEl);

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (isVisible) {
            lastTimestamp = performance.now();
            requestRender();
          }
        },
        { threshold: 0.05 }
      );
      intersectionObserver.observe(containerEl);

      controllerRef.current = {
        selectView: (viewId: ViewId) => {
          const anchor = viewAnchors[viewId];
          applyLidVisibility(viewId === 'interior');
          desiredCamPos.copy(anchor.position);
          desiredTarget.copy(anchor.target);
          transitioningCamera = true;
          controls.autoRotate =
            viewId === 'exterior' && !isSoftwareGl && !prefersReducedMotion;
          lastTimestamp = performance.now();
          requestRender();
        },
      };

      cleanupScene = () => {
        controllerRef.current = null;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        controls.removeEventListener('start', handleControlsStart);
        controls.removeEventListener('change', handleControlsChange);
        controls.dispose();
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        if (loadedModel) {
          disposeObject3D(loadedModel);
          scene.remove(loadedModel);
        }
        shadowGeo.dispose();
        shadowMat.dispose();
        shadowTex.dispose();
        envTarget.dispose();
        renderer.dispose();
        if (renderer.domElement.parentElement === mountEl) {
          mountEl.removeChild(renderer.domElement);
        }
      };

      // Parse do ficheiro binário TouchLight.glb com GLTFLoader e enquadramento automático via Box3
      const loader = new GLTFLoader();
      loader.parse(
        glbBuffer,
        getResourceBaseUrl(),
        (gltf) => {
          if (disposed) {
            disposeObject3D(gltf.scene);
            return;
          }

          const model = gltf.scene;
          const detectedLidNodes: LidNodeEntry[] = [];

          model.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = !isSoftwareGl;
              child.receiveShadow = !isSoftwareGl;
            }
            if (child.name && LID_NODE_PATTERN.test(child.name)) {
              detectedLidNodes.push({
                object: child,
                initialVisible: child.visible,
              });
            }
          });

          // Normalizar escala e centrar automaticamente via Box3, assente em y = 0
          const rawBox = new THREE.Box3().setFromObject(model);
          const rawSize = rawBox.getSize(new THREE.Vector3());
          const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
          const targetScale = 3.2 / maxDim;
          model.scale.setScalar(targetScale);

          model.updateMatrixWorld(true);
          const scaledBox = new THREE.Box3().setFromObject(model);
          const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
          model.position.x -= scaledCenter.x;
          model.position.z -= scaledCenter.z;
          model.position.y -= scaledBox.min.y;

          model.updateMatrixWorld(true);
          const finalBox = new THREE.Box3().setFromObject(model);
          const finalSphere = finalBox.getBoundingSphere(new THREE.Sphere());

          lidNodes = detectedLidNodes;
          viewAnchors = computeViewAnchors(finalBox);

          camera.position.copy(viewAnchors.exterior.position);
          controls.target.copy(viewAnchors.exterior.target);
          controls.minDistance = Math.max(1.2, finalSphere.radius * 1.15);
          controls.maxDistance = Math.max(6.5, finalSphere.radius * 4.8);
          controls.update();

          loadedModel = model;
          scene.add(model);

          renderer.setSize(
            Math.max(1, mountEl.clientWidth || containerEl.clientWidth),
            Math.max(1, mountEl.clientHeight || containerEl.clientHeight),
            false
          );
          if (!isSoftwareGl) {
            renderer.compile(scene, camera);
          }

          setStatus('ready');
          lastTimestamp = performance.now();
          requestRender();
        },
        () => {
          if (!disposed) {
            setErrorMessage(
              `Ocorreu um erro ao interpretar a geometria de ${MODEL_RELATIVE_PATH}.`
            );
            setStatus('error');
          }
        }
      );
    };

    void initViewer();

    return () => {
      disposed = true;
      abortController.abort();
      cleanupScene?.();
    };
  }, [reloadToken]);

  const handleSelectView = (viewId: ViewId) => {
    setActiveView(viewId);
    controllerRef.current?.selectView(viewId);
  };

  const renderViewIcon = (id: ViewId) => {
    switch (id) {
      case 'exterior':
        return <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'xlr':
        return <Plug className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'usbc':
        return <Usb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'interior':
        return <Cpu className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[340px] sm:min-h-[390px] lg:min-h-[440px] rounded-xl overflow-hidden border border-white/[0.09] bg-[#0b0f17] select-none flex flex-col"
      aria-label="Interface DMX e Visualizador 3D"
    >
      {/* Cabeçalho discreto sobre o viewport 3D */}
      <div className="pointer-events-none absolute top-3.5 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
        <span className="font-medium text-neutral-200">
          Interface DMX e Visualizador 3D
        </span>
        {status === 'ready' && (
          <span className="text-neutral-400">
            Arraste para rodar · Scroll para aproximar
          </span>
        )}
      </div>

      {/* Contentor isolado do canvas WebGL */}
      <div
        ref={canvasMountRef}
        className={`flex-1 w-full h-full cursor-grab active:cursor-grabbing ${
          status === 'ready' ? 'block' : 'hidden'
        }`}
      />

      {/* Estado de carregamento */}
      {status === 'loading' && (
        <div className="flex-1 w-full min-h-[300px] flex flex-col items-center justify-center p-6 text-center">
          <RefreshCw className="w-5 h-5 text-[#f59e0b] animate-spin mb-3" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-neutral-300">
            A carregar modelo 3D{' '}
            <code className="font-mono text-neutral-100">{MODEL_RELATIVE_PATH}</code>…
          </p>
        </div>
      )}

      {/* Fallback visível para erro de rede (404) ou contexto WebGL */}
      {(status === 'error' || status === 'no-webgl') && (
        <div
          role="alert"
          className="flex-1 w-full min-h-[300px] flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-[radial-gradient(ellipse_75%_60%_at_50%_45%,rgba(245,158,11,0.05),transparent_72%)]"
        >
          <Box className="w-7 h-7 text-[#f59e0b] mb-3.5" aria-hidden="true" />
          <p className="text-sm font-medium text-white">
            {status === 'no-webgl'
              ? 'Visualizador 3D indisponível neste navegador'
              : 'Não foi possível carregar o modelo 3D'}
          </p>
          <p className="mt-2.5 text-xs sm:text-[13px] text-neutral-400 max-w-sm leading-relaxed">
            {errorMessage ||
              `Verifique se o ficheiro ${MODEL_RELATIVE_PATH} está disponível em public/models/TouchLight.glb.`}
          </p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-5 inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] text-xs font-medium text-neutral-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.11] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#f59e0b]" aria-hidden="true" />
            Tentar novamente
          </button>
        </div>
      )}

      {/* Barra inferior fixa de seleção de vistas (sem sobreposição nem corte de botões) */}
      {status === 'ready' && (
        <div className="relative z-10 border-t border-white/[0.08] bg-[#0d1118] px-2.5 py-2.5 sm:px-3">
          <div
            role="group"
            aria-label="Vistas do modelo 3D TouchLight"
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-1.5"
          >
            {VIEW_BUTTONS.map((btn) => {
              const isActive = activeView === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleSelectView(btn.id)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] ${
                    isActive
                      ? 'bg-[#f59e0b] text-[#080a0f] font-semibold'
                      : 'text-neutral-200 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08]'
                  }`}
                >
                  {renderViewIcon(btn.id)}
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
