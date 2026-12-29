import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Box, Plug, RefreshCw, RotateCcw, Usb } from 'lucide-react';

type ViewMode = 'exterior' | 'xlr' | 'usbc';
type ViewerStatus = 'loading' | 'ready' | 'error' | 'no-webgl' | 'context-lost';

interface CameraAnchor {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

const VIEW_BUTTONS: { id: ViewMode; label: string }[] = [
  { id: 'exterior', label: 'Exterior' },
  { id: 'xlr', label: 'XLR' },
  { id: 'usbc', label: 'USB-C' },
];

const MODEL_RELATIVE_PATH = 'models/TouchLight.glb';
const FETCH_TIMEOUT_MS = 15_000;
const GLB_MAGIC_LE = 0x46546c67; // "glTF"
const SLOW_FRAME_THRESHOLD_MS = 45;
const SLOW_FRAMES_TO_DEGRADE = 3;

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

function validateGlbV2Buffer(buffer: ArrayBuffer): { valid: boolean; reason?: string } {
  if (buffer.byteLength < 12) {
    return {
      valid: false,
      reason: `O ficheiro em ${MODEL_RELATIVE_PATH} está incompleto (menos de 12 bytes).`,
    };
  }

  const header = new DataView(buffer, 0, 12);
  const magic = header.getUint32(0, true);
  if (magic !== GLB_MAGIC_LE) {
    return {
      valid: false,
      reason: `O ficheiro em ${MODEL_RELATIVE_PATH} não tem um cabeçalho binário GLB válido.`,
    };
  }

  const version = header.getUint32(4, true);
  if (version !== 2) {
    return {
      valid: false,
      reason: `Versão GLB não suportada (v${version}); é necessário GLB v2.`,
    };
  }

  const declaredLength = header.getUint32(8, true);
  if (declaredLength !== buffer.byteLength) {
    return {
      valid: false,
      reason: `O modelo 3D recebido está truncado ou corrompido (${buffer.byteLength} de ${declaredLength} bytes).`,
    };
  }

  return { valid: true };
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

function computeViewAnchors(box: THREE.Box3): Record<ViewMode, CameraAnchor> {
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
  };
}

export function TouchLightGlbViewer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [status, setStatus] = useState<ViewerStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [activeView, setActiveView] = useState<ViewMode>('exterior');
  const [wheelZoomEnabled, setWheelZoomEnabled] = useState(false);
  const [lowPowerMode, setLowPowerMode] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [canvasResetKey, setCanvasResetKey] = useState(0);

  const controllerRef = useRef<{
    selectView: (viewId: ViewMode) => void;
    setWheelZoom: (enabled: boolean) => void;
  } | null>(null);

  const handleRetry = useCallback(() => {
    setErrorMessage('');
    setActiveView('exterior');
    setWheelZoomEnabled(false);
    setLowPowerMode(false);
    // Só recria o canvas quando o contexto anterior foi perdido, evitando loops automáticos
    if (status === 'context-lost') {
      setCanvasResetKey((n) => n + 1);
    }
    setReloadToken((n) => n + 1);
  }, [status]);

  useEffect(() => {
    const containerEl = containerRef.current;
    const wrapperEl = canvasWrapperRef.current;
    const canvas = canvasRef.current;
    if (!containerEl || !wrapperEl || !canvas) return;

    let disposed = false;
    let timedOut = false;
    const abortController = new AbortController();
    let fetchTimeoutId: number | null = null;
    let cleanupScene: (() => void) | null = null;

    const clearFetchTimeout = () => {
      if (fetchTimeoutId !== null) {
        window.clearTimeout(fetchTimeoutId);
        fetchTimeoutId = null;
      }
    };

    const initViewer = async () => {
      setStatus('loading');
      setErrorMessage('');
      setWheelZoomEnabled(false);
      setLowPowerMode(false);

      // Um único contexto WebGL 2 reutilizável (sem WebGL 1 nem heurística por nome de GPU)
      let gl2: WebGL2RenderingContext | null = null;
      try {
        gl2 = canvas.getContext('webgl2', {
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        gl2 = null;
      }

      if (!gl2) {
        if (!disposed) {
          setStatus('no-webgl');
          setErrorMessage(
            'WebGL 2 indisponível neste navegador. Ativa a aceleração gráfica para visualizar o modelo 3D.'
          );
        }
        return;
      }

      if (gl2.isContextLost()) {
        if (!disposed) {
          setStatus('context-lost');
          setErrorMessage(
            'O contexto gráfico WebGL 2 está suspenso neste dispositivo. Clica em "Tentar novamente" para reiniciar.'
          );
        }
        return;
      }

      const modelUrl = getModelUrl();
      let glbBuffer: ArrayBuffer;

      try {
        fetchTimeoutId = window.setTimeout(() => {
          timedOut = true;
          abortController.abort();
        }, FETCH_TIMEOUT_MS);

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

        const contentType = (response.headers.get('content-type') || '').toLowerCase();
        if (contentType.includes('text/html')) {
          throw new Error(
            `O ficheiro ${MODEL_RELATIVE_PATH} ainda não foi publicado no diretório public/models/.`
          );
        }

        const buffer = await response.arrayBuffer();
        const validation = validateGlbV2Buffer(buffer);
        if (!validation.valid) {
          throw new Error(validation.reason || `Modelo ${MODEL_RELATIVE_PATH} inválido.`);
        }

        glbBuffer = buffer;
      } catch (err) {
        clearFetchTimeout();
        if (disposed) return;

        if (err instanceof DOMException && err.name === 'AbortError') {
          if (timedOut) {
            setErrorMessage(
              `Tempo limite excedido ao transferir ${MODEL_RELATIVE_PATH}. Verifica a ligação e tenta novamente.`
            );
            setStatus('error');
          }
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : `Não foi possível carregar ${MODEL_RELATIVE_PATH}.`;
        setErrorMessage(message);
        setStatus('error');
        return;
      } finally {
        clearFetchTimeout();
      }

      if (disposed) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isTouchDevice =
        window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
      const initialMaxDpr = isTouchDevice ? 1.5 : 2;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          context: gl2,
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        if (!disposed) {
          setStatus('no-webgl');
          setErrorMessage('Não foi possível inicializar o motor WebGL 2 neste dispositivo.');
        }
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, initialMaxDpr));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x10141d);
      scene.fog = new THREE.FogExp2(0x10141d, 0.042);

      const initWidth = Math.max(1, wrapperEl.clientWidth || containerEl.clientWidth);
      const initHeight = Math.max(1, wrapperEl.clientHeight || containerEl.clientHeight);
      const camera = new THREE.PerspectiveCamera(35, initWidth / initHeight, 0.05, 100);
      camera.position.set(3.2, 2.2, 3.4);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmremGenerator.dispose();

      // Iluminação equilibrada de estúdio (quente/frio + contorno âmbar)
      const hemiLight = new THREE.HemisphereLight(0xc8dcf8, 0x161922, 0.95);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff4df, 2.15);
      keyLight.position.set(4.5, 6.4, 5.0);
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
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.25);
      rimLight.position.set(-4.2, 3.0, -4.4);
      scene.add(rimLight);

      const coolFill = new THREE.DirectionalLight(0x55b9c8, 0.48);
      coolFill.position.set(-4.5, 2.0, 4.0);
      scene.add(coolFill);
      const violetBounce = new THREE.PointLight(0x8562bd, 0.32, 8, 2);
      violetBounce.position.set(3.2, 1.4, -2.4);
      scene.add(violetBounce);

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
      // Preserva scroll vertical fluido em ecrãs táteis: definido APÓS OrbitControls
      renderer.domElement.style.touchAction = 'pan-y';
      controls.enablePan = false;
      controls.enableZoom = false; // Zoom por roda apenas após clique no modelo
      controls.enableDamping = !prefersReducedMotion;
      controls.dampingFactor = 0.075;
      controls.rotateSpeed = 0.82;
      controls.zoomSpeed = 1.15;
      controls.minDistance = 1.4;
      controls.maxDistance = 22.0;
      controls.minPolarAngle = 0.12;
      controls.maxPolarAngle = Math.PI * 0.58;
      controls.autoRotate = false;
      controls.update();

      let loadedModel: THREE.Object3D | null = null;
      let viewAnchors: Record<ViewMode, CameraAnchor> = computeViewAnchors(
        new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1, 1))
      );

      const desiredCamPos = camera.position.clone();
      const desiredTarget = controls.target.clone();
      let transitioningCamera = false;

      let isInViewport = true;
      let isPageVisible = !document.hidden;
      let isContextLost = false;
      let frameId: number | null = null;
      let lastTimestamp = performance.now();
      let consecutiveSlowFrames = 0;
      let degradedMode = false;

      const cancelPendingFrame = () => {
        if (frameId !== null) {
          window.cancelAnimationFrame(frameId);
          frameId = null;
        }
      };

      const canRenderNow = () =>
        !disposed && isInViewport && isPageVisible && !isContextLost && loadedModel !== null;

      const stepFrame = (now: number) => {
        frameId = null;
        if (!canRenderNow()) return;

        const delta = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
        lastTimestamp = now;

        if (transitioningCamera) {
          if (prefersReducedMotion || degradedMode) {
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

        const renderStart = performance.now();
        renderer.render(scene, camera);
        const renderDurationMs = performance.now() - renderStart;

        // Deteta fotogramas lentos reais sem adivinhar por nome de GPU
        if (!degradedMode) {
          if (renderDurationMs > SLOW_FRAME_THRESHOLD_MS) {
            consecutiveSlowFrames += 1;
            if (consecutiveSlowFrames >= SLOW_FRAMES_TO_DEGRADE) {
              degradedMode = true;
              renderer.setPixelRatio(1);
              renderer.shadowMap.enabled = false;
              keyLight.castShadow = false;
              controls.enableDamping = false;
              if (!disposed) {
                setLowPowerMode(true);
              }
            }
          } else {
            consecutiveSlowFrames = 0;
          }
        }

        if (canRenderNow() && (transitioningCamera || (controlsChanged && controls.enableDamping))) {
          frameId = window.requestAnimationFrame(stepFrame);
        }
      };

      const requestRender = () => {
        if (!canRenderNow()) return;
        if (frameId !== null) return;
        lastTimestamp = performance.now();
        frameId = window.requestAnimationFrame(stepFrame);
      };

      const setWheelZoomActive = (enabled: boolean) => {
        controls.enableZoom = enabled;
        if (!disposed) {
          setWheelZoomEnabled(enabled);
        }
      };

      const handleCanvasPointerDown = () => {
        if (!controls.enableZoom) {
          setWheelZoomActive(true);
        }
      };

      const handleDocumentPointerDown = (event: PointerEvent) => {
        if (!controls.enableZoom) return;
        if (event.target instanceof Node && !containerEl.contains(event.target)) {
          setWheelZoomActive(false);
        }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && controls.enableZoom) {
          setWheelZoomActive(false);
        }
      };

      const handleControlsStart = () => {
        transitioningCamera = false;
        requestRender();
      };

      const handleControlsChange = () => {
        requestRender();
      };

      const handleContextLost = (event: Event) => {
        event.preventDefault();
        isContextLost = true;
        cancelPendingFrame();
        if (!disposed) {
          setErrorMessage(
            'O contexto gráfico WebGL 2 foi interrompido pelo navegador. Clica em "Tentar novamente" para recarregar.'
          );
          setStatus('context-lost');
        }
      };

      const handleContextRestored = () => {
        if (disposed) return;
        isContextLost = false;
        setErrorMessage('');
        renderer.shadowMap.needsUpdate = true;
        setStatus('ready');
        requestRender();
      };

      const handleVisibilityChange = () => {
        isPageVisible = !document.hidden;
        if (!isPageVisible) {
          cancelPendingFrame();
        } else {
          requestRender();
        }
      };

      controls.addEventListener('start', handleControlsStart);
      controls.addEventListener('change', handleControlsChange);
      renderer.domElement.addEventListener('pointerdown', handleCanvasPointerDown);
      document.addEventListener('pointerdown', handleDocumentPointerDown);
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('visibilitychange', handleVisibilityChange);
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
      resizeObserver.observe(wrapperEl);

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInViewport = entry.isIntersecting;
          if (!isInViewport) {
            cancelPendingFrame();
          } else {
            requestRender();
          }
        },
        { threshold: 0.05 }
      );
      intersectionObserver.observe(containerEl);

      controllerRef.current = {
        selectView: (viewId: ViewMode) => {
          const anchor = viewAnchors[viewId];
          desiredCamPos.copy(anchor.position);
          desiredTarget.copy(anchor.target);
          transitioningCamera = true;
          requestRender();
        },
        setWheelZoom: setWheelZoomActive,
      };

      let sceneCleanedUp = false;
      cleanupScene = () => {
        if (sceneCleanedUp) return;
        sceneCleanedUp = true;
        controllerRef.current = null;
        cancelPendingFrame();
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        controls.removeEventListener('start', handleControlsStart);
        controls.removeEventListener('change', handleControlsChange);
        renderer.domElement.removeEventListener('pointerdown', handleCanvasPointerDown);
        document.removeEventListener('pointerdown', handleDocumentPointerDown);
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        controls.dispose();
        if (loadedModel) {
          disposeObject3D(loadedModel);
          scene.remove(loadedModel);
          loadedModel = null;
        }
        shadowGeo.dispose();
        shadowMat.dispose();
        shadowTex.dispose();
        hemiLight.dispose();
        keyLight.dispose();
        rimLight.dispose();
        coolFill.dispose();
        violetBounce.dispose();
        envTarget.dispose();
        renderer.dispose();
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

          model.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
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

          viewAnchors = computeViewAnchors(finalBox);

          camera.position.copy(viewAnchors.exterior.position);
          controls.target.copy(viewAnchors.exterior.target);
          controls.minDistance = Math.max(1.2, finalSphere.radius * 1.15);
          controls.maxDistance = Math.max(6.5, finalSphere.radius * 4.8);
          controls.update();

          loadedModel = model;
          scene.add(model);

          renderer.setSize(
            Math.max(1, wrapperEl.clientWidth || containerEl.clientWidth),
            Math.max(1, wrapperEl.clientHeight || containerEl.clientHeight),
            false
          );
          // Atualiza o shadow map apenas uma vez após o posicionamento final do modelo
          renderer.shadowMap.needsUpdate = true;

          setStatus('ready');
          requestRender();
        },
        () => {
          cleanupScene?.();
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
      clearFetchTimeout();
      abortController.abort();
      cleanupScene?.();
    };
  }, [reloadToken, canvasResetKey]);

  const handleSelectView = (viewId: ViewMode) => {
    setActiveView(viewId);
    controllerRef.current?.selectView(viewId);
  };

  const renderViewIcon = (id: ViewMode) => {
    switch (id) {
      case 'exterior':
        return <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'xlr':
        return <Plug className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'usbc':
        return <Usb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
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
            {wheelZoomEnabled
              ? 'Arrasta para rodar · Roda do rato para aproximar ou afastar'
              : 'Arrasta para rodar · Clica no modelo e usa a roda para aproximar ou afastar'}
            {lowPowerMode ? ' · Modo leve' : ''}
          </span>
        )}
      </div>

      {/* Contentor isolado do canvas WebGL 2 único */}
      <div
        ref={canvasWrapperRef}
        className={`flex-1 w-full h-full cursor-grab active:cursor-grabbing ${
          status === 'ready' ? 'block' : 'hidden'
        }`}
      >
        <canvas key={canvasResetKey} ref={canvasRef} className="block w-full h-full" />
      </div>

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

      {/* Fallback visível para erro de rede (404), GLB inválido, falta de WebGL 2 ou perda de contexto */}
      {(status === 'error' || status === 'no-webgl' || status === 'context-lost') && (
        <div
          role="alert"
          className="flex-1 w-full min-h-[300px] flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-[radial-gradient(ellipse_75%_60%_at_50%_45%,rgba(245,158,11,0.05),transparent_72%)]"
        >
          <Box className="w-7 h-7 text-[#f59e0b] mb-3.5" aria-hidden="true" />
          <p className="text-sm font-medium text-white">
            {status === 'no-webgl'
              ? 'WebGL 2 indisponível neste navegador'
              : status === 'context-lost'
                ? 'Contexto WebGL 2 interrompido'
                : 'Não foi possível carregar o modelo 3D'}
          </p>
          <p className="mt-2.5 text-xs sm:text-[13px] text-neutral-400 max-w-sm leading-relaxed">
            {errorMessage ||
              `Verifica se o ficheiro ${MODEL_RELATIVE_PATH} está disponível em public/models/TouchLight.glb.`}
          </p>

          {status !== 'no-webgl' && (
            <button
              type="button"
              onClick={handleRetry}
              className="mt-5 inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] text-xs font-medium text-neutral-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.11] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#f59e0b]" aria-hidden="true" />
              Tentar novamente
            </button>
          )}
        </div>
      )}

      {/* Barra inferior fixa de seleção de vistas */}
      {status === 'ready' && (
        <div className="relative z-10 border-t border-white/[0.08] bg-[#0d1118] px-2.5 py-2.5 sm:px-3">
          <div
            role="group"
            aria-label="Vistas do modelo 3D TouchLight"
            className="grid grid-cols-3 sm:flex sm:flex-wrap items-center justify-center gap-1.5"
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

