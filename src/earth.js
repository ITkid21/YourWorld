import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const modelUrl = new URL("../earth.glb", import.meta.url);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function createEarthView(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch (error) {
    canvas.dataset.earthError = "webgl";
    console.error("Could not initialize the Earth WebGL renderer.", error);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xa8c9ec, 0x080f1c, 0.5));

  const keyLight = new THREE.DirectionalLight(0xffe8ce, 2.3);
  keyLight.position.set(-4, 2.4, 5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x4c9de0, 0.24);
  fillLight.position.set(4, -1.5, -4);
  scene.add(fillLight);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 3.4;

  const view = {
    canvas,
    camera,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pointerId: null,
    pivot: null,
    renderer,
    scene,
    screen: canvas.closest(".screen"),
  };

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  new ResizeObserver(resize).observe(canvas);
  resize();
  attachControls(view);
  return view;
}

function attachControls(view) {
  const { canvas } = view;

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    view.dragging = true;
    view.pointerId = event.pointerId;
    view.lastX = event.clientX;
    view.lastY = event.clientY;
    canvas.classList.add("is-dragging");
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!view.dragging || event.pointerId !== view.pointerId || !view.pivot) return;
    view.pivot.rotation.y += (event.clientX - view.lastX) * 0.006;
    view.pivot.rotation.x = THREE.MathUtils.clamp(
      view.pivot.rotation.x + (event.clientY - view.lastY) * 0.006,
      -0.75,
      0.75,
    );
    view.lastX = event.clientX;
    view.lastY = event.clientY;
  });

  const stopDragging = (event) => {
    if (event.pointerId !== view.pointerId) return;
    view.dragging = false;
    view.pointerId = null;
    canvas.classList.remove("is-dragging");
  };

  canvas.addEventListener("pointerup", stopDragging);
  canvas.addEventListener("pointercancel", stopDragging);
  canvas.addEventListener("lostpointercapture", stopDragging);

  canvas.addEventListener("keydown", (event) => {
    if (!view.pivot) return;
    const step = event.shiftKey ? 0.2 : 0.08;
    if (event.key === "ArrowLeft") view.pivot.rotation.y -= step;
    else if (event.key === "ArrowRight") view.pivot.rotation.y += step;
    else if (event.key === "ArrowUp") {
      view.pivot.rotation.x = THREE.MathUtils.clamp(view.pivot.rotation.x - step, -0.75, 0.75);
    } else if (event.key === "ArrowDown") {
      view.pivot.rotation.x = THREE.MathUtils.clamp(view.pivot.rotation.x + step, -0.75, 0.75);
    } else {
      return;
    }
    event.preventDefault();
  });
}

function prepareModel(model) {
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const radius = Math.max(size.x, size.y, size.z) / 2;
  if (!Number.isFinite(radius) || radius === 0) {
    throw new Error("The Earth model has invalid or empty geometry.");
  }

  const pivot = new THREE.Group();
  model.position.sub(center);
  pivot.add(model);
  pivot.scale.setScalar(1 / radius);
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.045, 64, 64),
    new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color("#5cb5ff") },
        glowStrength: { value: 0.32 },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewDirection;
        void main() {
          vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDirection = normalize(-viewPosition.xyz);
          gl_Position = projectionMatrix * viewPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        uniform float glowStrength;
        varying vec3 vNormalView;
        varying vec3 vViewDirection;
        void main() {
          float facing = max(dot(normalize(vNormalView), normalize(vViewDirection)), 0.0);
          float rim = pow(1.0 - facing, 2.4);
          gl_FragColor = vec4(glowColor, rim * glowStrength);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  atmosphere.renderOrder = 1;
  pivot.add(atmosphere);
  return pivot;
}

function addSpecularGlossinessSupport(loader) {
  const extensionName = "KHR_materials_pbrSpecularGlossiness";

  loader.register((parser) => ({
    name: extensionName,
    getMaterialType(materialIndex) {
      const material = parser.json.materials[materialIndex];
      return material?.extensions?.[extensionName] ? THREE.MeshStandardMaterial : null;
    },
    extendMaterialParams(materialIndex, materialParams) {
      const material = parser.json.materials[materialIndex];
      const extension = material?.extensions?.[extensionName];
      if (!extension) return null;

      const diffuseFactor = extension.diffuseFactor || [1, 1, 1, 1];
      materialParams.color = new THREE.Color(
        diffuseFactor[0],
        diffuseFactor[1],
        diffuseFactor[2],
      );
      materialParams.opacity = diffuseFactor[3];
      materialParams.transparent = diffuseFactor[3] < 1;
      materialParams.roughness = THREE.MathUtils.clamp(
        1 - (extension.glossinessFactor || 0),
        0,
        1,
      );
      materialParams.metalness = 0;

      if (extension.diffuseTexture) {
        return parser.assignTexture(
          materialParams,
          "map",
          extension.diffuseTexture,
          THREE.SRGBColorSpace,
        );
      }

      return null;
    },
  }));
}

function animate(views) {
  let previousTime = 0;

  const render = (time) => {
    requestAnimationFrame(render);
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;

    if (document.hidden) return;

    views.forEach((view) => {
      if (!view || !view.pivot || !view.screen.classList.contains("is-active")) return;
      if (!view.dragging && !reducedMotion.matches) {
        view.pivot.rotation.y += delta * 0.12;
      }
      view.renderer.render(view.scene, view.camera);
    });
  };

  requestAnimationFrame(render);
}

export function initializeEarthViews() {
  const canvases = [...document.querySelectorAll("[data-earth-view]")];
  if (!canvases.length) return;

  const views = canvases.map(createEarthView);
  const activeViews = views.filter(Boolean);
  if (!activeViews.length) return;

  const loader = new GLTFLoader();
  addSpecularGlossinessSupport(loader);

  loader.load(
    modelUrl.href,
    (gltf) => {
      activeViews.forEach((view) => {
        view.pivot = prepareModel(gltf.scene.clone(true));
        view.scene.add(view.pivot);
        view.canvas.dataset.earthLoaded = "true";
      });
      animate(activeViews);
    },
    undefined,
    (error) => {
      canvases.forEach((canvas) => {
        canvas.dataset.earthError = "model";
        canvas.setAttribute("aria-label", "The 3D Earth model could not be loaded.");
      });
      console.error(`Could not load the Earth model from ${modelUrl.href}.`, error);
    },
  );
}
