import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { islandDestinations } from "./island-destinations.js";

const modelUrl = new URL("../Island.glb", import.meta.url);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let modelPromise = null;
let animationFrame = null;

function loadIslandModel(onProgress) {
  if (!modelPromise) {
    modelPromise = new Promise((resolve, reject) => {
      const loader = new GLTFLoader();
      loader.load(modelUrl.href, resolve, onProgress, reject);
    });
  }
  return modelPromise;
}

function createLocationPanel(container) {
  const panel = document.createElement("div");
  panel.className = "island-location-panel";
  panel.hidden = true;

  const name = document.createElement("p");
  name.className = "island-location-panel__name";

  const backButton = document.createElement("button");
  backButton.className = "island-location-panel__back";
  backButton.type = "button";
  backButton.textContent = "ISLAND VIEW";

  panel.append(name, backButton);
  container.append(panel);
  return { panel, name, backButton };
}

function prepareModel(model) {
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  if (bounds.isEmpty()) {
    throw new Error("The island model has invalid or empty geometry.");
  }
  return model;
}

function fitCameraToModel(view, resetPosition = true) {
  if (!view.pivot) return;

  view.pivot.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(view.pivot);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const aspect = view.camera.aspect || 1;
  const verticalFov = THREE.MathUtils.degToRad(view.camera.fov);
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect);
  const verticalDistance = size.y / (2 * Math.tan(verticalFov / 2));
  const horizontalDistance = size.x / (2 * Math.tan(horizontalFov / 2));
  const depthDistance = size.z / (2 * Math.tan(verticalFov / 2));
  const distance = Math.max(verticalDistance, horizontalDistance, depthDistance) * 1.08;

  view.controls.target.copy(center);
  view.controls.minDistance = Math.max(distance * 0.62, 0.05);
  view.controls.maxDistance = distance * 1.7;

  if (resetPosition) {
    const direction = new THREE.Vector3(0.15, 0.35, 1).normalize();
    view.camera.position.copy(center).addScaledVector(direction, distance);
  }
  view.controls.update();
}

function createIslandView(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch (error) {
    canvas.dataset.islandError = "webgl";
    console.error("Could not initialize the island WebGL renderer.", error);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xaed1eb, 0x263b52, 1.15));

  const keyLight = new THREE.DirectionalLight(0xffe4c2, 2.2);
  keyLight.position.set(-3, 5, 4);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x78aee2, 0.3);
  fillLight.position.set(4, -1, -3);
  scene.add(fillLight);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100);
  camera.position.set(0.15, 0.35, 3.25);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.minDistance = 2.05;
  controls.maxDistance = 5.2;
  controls.minPolarAngle = Math.PI * 0.22;
  controls.maxPolarAngle = Math.PI * 0.78;
  controls.target.set(0, 0, 0);
  controls.update();

  const container = canvas.closest(".map-art");
  const location = createLocationPanel(container);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const view = {
    camera,
    canvas,
    container,
    controls,
    dragging: false,
    location,
    pivot: null,
    pointer,
    pointerId: null,
    raycaster,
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
    if (view.pivot && !view.userInteracted) fitCameraToModel(view);
  };

  view.resizeObserver = new ResizeObserver(resize);
  view.resizeObserver.observe(canvas);
  resize();
  attachControls(view);
  return view;
}

function attachControls(view) {
  const { canvas, controls } = view;
  controls.addEventListener("start", () => {
    view.userInteracted = true;
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    view.dragging = true;
    view.pointerId = event.pointerId;
    canvas.classList.add("is-dragging");
    canvas.setPointerCapture(event.pointerId);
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
    const step = event.shiftKey ? 0.35 : 0.12;
    if (event.key === "ArrowLeft") controls.rotateLeft(step);
    else if (event.key === "ArrowRight") controls.rotateLeft(-step);
    else if (event.key === "ArrowUp") controls.rotateUp(step);
    else if (event.key === "ArrowDown") controls.rotateUp(-step);
    else if (event.key === "+" || event.key === "=") {
      controls.dollyIn(0.9);
      controls.update();
    } else if (event.key === "-" || event.key === "_") {
      controls.dollyOut(0.9);
      controls.update();
    } else {
      return;
    }
    controls.update();
    event.preventDefault();
  });

  view.location.backButton.addEventListener("click", () => {
    view.location.panel.hidden = true;
    fitCameraToModel(view, true);
  });

  canvas.addEventListener("click", (event) => {
    const destination = islandDestinations.find(
      (item) => item.visible && item.position,
    );
    if (!destination || !view.pivot) return;

    const rect = canvas.getBoundingClientRect();
    view.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    view.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    view.raycaster.setFromCamera(view.pointer, view.camera);

    const hit = view.raycaster.intersectObject(view.pivot, true)[0];
    if (!hit) return;

    const position = new THREE.Vector3(...destination.position);
    if (destination.interactionRadius && hit.point.distanceTo(position) > destination.interactionRadius) {
      return;
    }
    selectIslandDestination(view, destination);
  });
}

function selectIslandDestination(view, destination) {
  view.location.name.textContent = destination.name;
  view.location.panel.hidden = false;

  const position = destination.cameraPosition
    ? new THREE.Vector3(...destination.cameraPosition)
    : view.camera.position.clone();
  const target = destination.position
    ? new THREE.Vector3(...destination.position)
    : new THREE.Vector3(0, 0, 0);

  view.cameraDestination = {
    startPosition: view.camera.position.clone(),
    startTarget: view.controls.target.clone(),
    position,
    target,
    startedAt: performance.now(),
    duration: reducedMotion.matches ? 1 : 900,
  };
}

function updateCameraDestination(view, time) {
  if (!view.cameraDestination) return;

  const transition = view.cameraDestination;
  const progress = THREE.MathUtils.clamp(
    (time - transition.startedAt) / transition.duration,
    0,
    1,
  );
  const eased = 1 - Math.pow(1 - progress, 3);
  view.camera.position.lerpVectors(
    transition.startPosition,
    transition.position,
    eased,
  );
  view.controls.target.lerpVectors(
    transition.startTarget,
    transition.target,
    eased,
  );
  view.controls.update();
  if (progress >= 1) view.cameraDestination = null;
}

function animate(viewList) {
  if (animationFrame !== null) return;

  let previousTime = 0;
  const render = (time) => {
    animationFrame = requestAnimationFrame(render);
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;

    if (document.hidden) return;

    viewList.forEach((view) => {
      if (!view || !view.pivot || !view.screen.classList.contains("is-active")) return;
      view.controls.update(delta);
      updateCameraDestination(view, time);
      view.renderer.render(view.scene, view.camera);
    });
  };

  animationFrame = requestAnimationFrame(render);
}

export function initializeIslandViews() {
  const canvases = [...document.querySelectorAll("[data-island-view]")];
  if (!canvases.length) return;

  const views = canvases.map(createIslandView).filter(Boolean);
  if (!views.length) return;

  views.forEach((view) => {
    const loading = view.container.querySelector("[data-island-loading]");
    loadIslandModel((progress) => {
      if (!progress.lengthComputable || !loading) return;
      const percent = Math.round((progress.loaded / progress.total) * 100);
      loading.textContent = `Preparing your island... ${percent}%`;
    }).then((gltf) => {
      if (view.pivot) return;

      const model = gltf.scene.clone(true);
      view.pivot = prepareModel(model);
      view.scene.add(view.pivot);
      fitCameraToModel(view);
      view.canvas.dataset.islandLoaded = "true";

      if (loading) {
        loading.textContent = "Island ready";
        loading.classList.add("is-hidden");
      }
      animate(views);
    }).catch((error) => {
      view.canvas.dataset.islandError = "model";
      view.canvas.setAttribute("aria-label", "The 3D island model could not be loaded.");
      if (loading) loading.textContent = "The island could not be loaded.";
      console.error(`Could not load the island model from ${modelUrl.href}.`, error);
    });
  });
}
