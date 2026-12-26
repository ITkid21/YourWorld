import { addOrientationListeners, isLandscapeOrientation } from "./orientation-gate.js";

const OCTOPUS_MODEL_URL =
  "./public/assets/octopus-cafe/Meshy_AI_octopus_chef_20261226_image-to-3d-texture.glb";
const ATHARV_MODEL_URL =
  "./public/assets/octopus-cafe/Meshy_AI_gamer_boy_20261226_image-to-3d-texture.glb";
const CAFE_BACKGROUND_URL = "./public/assets/octopus-cafe/background.png";
const PROGRESS_KEY = "ritika-food-republic:progress";

const UNREAD_INGREDIENTS = [
  { id: "pickle", label: "Pickle Juice", color: 0x7cb342 },
  { id: "chai", label: "Cold Chai", color: 0xd4a373 },
  { id: "chilli", label: "Red Chilli", color: 0xe53935 },
  { id: "burnt-toast", label: "Burnt Toast", color: 0x3e2723 },
  { id: "ice", label: "Ice Cubes", color: 0x81d4fa },
  { id: "glitter", label: "Chaos Sprinkles", color: 0xf48fb1 },
];

const IGNORE_TASKS = [
  {
    id: "drink",
    instruction: "1. Cold Coffee, please",
    wrongLabel: "BOILING ESPRESSO",
    wrongColor: 0x4e342e,
    reaction: "I specifically asked for COLD coffee! My tongue is gone!",
  },
  {
    id: "spice",
    instruction: "2. NO chilli at all",
    wrongLabel: "TRIPLE CHILLI",
    wrongColor: 0xd32f2f,
    reaction: "Why is it glowing red?! I said NO chilli!",
  },
  {
    id: "toast",
    instruction: "3. Lightly toasted bread",
    wrongLabel: "CHARCOAL TOAST",
    wrongColor: 0x212121,
    reaction: "You read every single word and still chose violence.",
  },
];

const ANNOY_ACTIONS = [
  {
    id: "wrong-drink",
    label: "WRONG DRINK",
    amount: 20,
    prop: "drink",
    expression: "instructor-main.png",
    status: "Suspicious",
    line: "This is lukewarm pickle water. I ordered iced latte.",
  },
  {
    id: "extra-spicy",
    label: "EXTRA SPICY",
    amount: 20,
    prop: "spicy",
    expression: "instructor-confident.png",
    status: "Sweating",
    line: "WHY IS MY CROISSANT EXTRA SPICY?!",
  },
  {
    id: "steal-fries",
    label: "STEAL FRIES",
    amount: 20,
    prop: "fries",
    expression: "instructor-wink.png",
    status: "Fuming",
    line: "Hey! You and the octopus just ate half my fries!",
  },
  {
    id: "bill-again",
    label: "BILL AGAIN",
    amount: 20,
    prop: "bill",
    expression: "instructor-confident.png",
    status: "Done with life",
    line: "Why did you hand me a THIRD bill for one coffee?!",
  },
  {
    id: "notif-spam",
    label: "NOTIFICATION SPAM",
    amount: 20,
    prop: "spam",
    expression: "instructor-surprised.png",
    status: "100% Perished",
    line: "47 'HEYY' NOTIFICATIONS WHILE SITTING RIGHT IN FRONT OF ME?!",
  },
];

let cachedOctopusPromise = null;
let cachedAtharvPromise = null;

function loadOctopusModel(loaderModule) {
  if (!cachedOctopusPromise) {
    cachedOctopusPromise = new loaderModule.GLTFLoader().loadAsync(OCTOPUS_MODEL_URL).catch((err) => {
      cachedOctopusPromise = null;
      throw err;
    });
  }
  return cachedOctopusPromise;
}

function loadAtharvModel(loaderModule) {
  if (!cachedAtharvPromise) {
    cachedAtharvPromise = new loaderModule.GLTFLoader().loadAsync(ATHARV_MODEL_URL).catch((err) => {
      cachedAtharvPromise = null;
      throw err;
    });
  }
  return cachedAtharvPromise;
}

export function initializeFoodRepublic() {
  const screen = document.querySelector('[data-screen="food-republic"]');
  const root = screen?.querySelector("[data-food-republic]");
  if (!screen || !root) return;

  const sim = root.querySelector("[data-fr-sim]");
  const gate = root.querySelector("[data-fr-gate]");
  const manualRotateBtn = root.querySelector("[data-fr-manual-rotate]");
  const canvas = root.querySelector("[data-fr-canvas]");
  const loadingEl = root.querySelector("[data-fr-loading]");
  const errorBox = root.querySelector("[data-fr-error]");
  const retryBtn = root.querySelector("[data-fr-retry]");

  const modeTabs = [...root.querySelectorAll("[data-fr-tab]")];
  const progressBadge = root.querySelector("[data-fr-progress-badge]");
  const orderPanel = root.querySelector("[data-fr-order-panel]");
  const customerBubble = root.querySelector("[data-fr-customer-bubble]");
  const customerStatus = root.querySelector("[data-fr-customer-status]");
  const customerLine = root.querySelector("[data-fr-customer-line]");
  const trayEl = root.querySelector("[data-fr-tray]");
  const resultModal = root.querySelector("[data-fr-result-modal]");
  const resultTitle = root.querySelector("[data-fr-result-title]");
  const resultCopy = root.querySelector("[data-fr-result-copy]");
  const resultReveal = root.querySelector("[data-fr-result-reveal]");
  const resultReplayBtn = root.querySelector("[data-fr-result-replay]");
  const resultHubBtn = root.querySelector("[data-fr-result-hub]");

  const bgImg = root.querySelector("[data-fr-bg]");
  if (bgImg) bgImg.src = CAFE_BACKGROUND_URL;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Three.js scene state
  let THREE = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let octopusGroup = null;
  let atharvGroup = null;
  let customerAnchor = null;
  let counterPropsGroup = null;
  let resizeObserver = null;
  let stagePromise = null;
  let stageReady = false;
  let frameId = 0;
  let cleanupOrientation = null;
  let typewriterTimer = 0;
  let atharvBounceUntil = 0;

  // Octopus animation state (strictly vertical bounce + sideways movement)
  let mood = "idle";
  let moodStartedAt = 0;
  let moodTimer = 0;
  let hasShownIntroOctopus = false;
  let introHideTimer = 0;
  const baseOctopusX = -0.78;
  const baseOctopusY = -0.34;
  const baseOctopusZ = 0.25;

  // Mode state
  let activeMode = "hub";
  let progress = loadProgress();
  let unreadSelected = [];
  let ignoredSet = new Set();
  let annoyance = 0;
  let usedAnnoyActions = new Set();

  function loadProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
      return {
        unread: Boolean(parsed.unread),
        ignore: Boolean(parsed.ignore),
        annoy: Boolean(parsed.annoy),
      };
    } catch {
      return { unread: false, ignore: false, annoy: false };
    }
  }

  function saveProgress(modeKey) {
    progress[modeKey] = true;
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // In-memory progress remains active if storage is unavailable.
    }
    updateHudProgress();
  }

  function updateHudProgress() {
    const count = [progress.unread, progress.ignore, progress.annoy].filter(Boolean).length;
    progressBadge.textContent = `${count} / 3 DONE`;
    modeTabs.forEach((tab) => {
      const id = tab.dataset.frTab;
      tab.classList.toggle("is-active", id === activeMode);
      tab.classList.toggle("is-done", Boolean(progress[id]));
    });
  }

  function setCustomerState({ status = "Atharv · Customer", line = "" }) {
    window.clearTimeout(typewriterTimer);
    customerStatus.textContent = status;
    customerBubble.hidden = !line;
    if (!line) {
      customerLine.textContent = "";
      return;
    }

    atharvBounceUntil = performance.now() + 650;
    if (reducedMotion.matches) {
      customerLine.textContent = line;
      return;
    }

    customerLine.textContent = "";
    let index = 0;
    const typeNext = () => {
      if (index >= line.length) return;
      const char = line[index];
      customerLine.textContent += char;
      index += 1;
      const delay = ".!?".includes(char) ? 75 : char === " " ? 16 : 24;
      typewriterTimer = window.setTimeout(typeNext, delay);
    };
    typeNext();
  }

  function setOctopusMood(nextMood, durationMs = 0) {
    window.clearTimeout(moodTimer);
    mood = nextMood;
    moodStartedAt = performance.now();
    if (durationMs > 0) {
      moodTimer = window.setTimeout(() => {
        mood = "idle";
        moodStartedAt = performance.now();
      }, durationMs);
    }
  }

  function clearCounterProps() {
    if (!counterPropsGroup) return;
    while (counterPropsGroup.children.length) {
      const child = counterPropsGroup.children.pop();
      child.geometry?.dispose?.();
      child.material?.dispose?.();
    }
  }

  function addCounterIngredient(colorHex, slotIndex) {
    if (!THREE || !counterPropsGroup) return;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.095, 0.06, 18),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 }),
    );
    const col = slotIndex % 3;
    const row = Math.floor(slotIndex / 3);
    mesh.position.set(-0.18 + col * 0.17, -0.31 + row * 0.06, 0.72);
    counterPropsGroup.add(mesh);
  }

  function addAnnoySceneProp(propType) {
    if (!THREE || !counterPropsGroup) return;
    if (propType === "drink") {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.05, 0.18, 16),
        new THREE.MeshStandardMaterial({ color: 0x8bc34a, roughness: 0.35 }),
      );
      cup.position.set(0.45, -0.24, 0.85);
      counterPropsGroup.add(cup);
    } else if (propType === "spicy") {
      const dish = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: 0xe53935, emissive: 0x4a0000, roughness: 0.5 }),
      );
      dish.position.set(0.28, -0.25, 0.82);
      counterPropsGroup.add(dish);
    } else if (propType === "bill") {
      const bill = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.015, 0.24),
        new THREE.MeshStandardMaterial({ color: 0xfff8e1, roughness: 0.8 }),
      );
      bill.position.set(0.62, -0.32, 0.88);
      bill.rotation.y = 0.28;
      counterPropsGroup.add(bill);
    }
  }

  function buildRestaurantForeground(threeModule, targetScene) {
    // Serving plate / prep zone on the foreground counter
    const plate = new threeModule.Mesh(
      new threeModule.CylinderGeometry(0.32, 0.28, 0.03, 28),
      new threeModule.MeshStandardMaterial({ color: 0xf5f3ed, roughness: 0.32 }),
    );
    plate.position.set(-0.02, -0.34, 0.72);
    targetScene.add(plate);

    // Cooking skillet on left side of foreground counter
    const pan = new threeModule.Mesh(
      new threeModule.CylinderGeometry(0.24, 0.21, 0.045, 24),
      new threeModule.MeshStandardMaterial({ color: 0x263238, roughness: 0.45, metalness: 0.55 }),
    );
    pan.position.set(-0.82, -0.34, 0.72);
    targetScene.add(pan);

    counterPropsGroup = new threeModule.Group();
    targetScene.add(counterPropsGroup);

    // Customer position (right foreground) for Atharv's 3D model
    customerAnchor = new threeModule.Group();
    customerAnchor.name = "AtharvCustomerIntegrationPoint";
    customerAnchor.position.set(1.22, -0.78, 0.72);
    customerAnchor.rotation.y = -0.32;
    targetScene.add(customerAnchor);
  }

  function resizeStage() {
    if (!renderer || !camera) return;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  async function ensureCafeStage() {
    if (stageReady) return true;
    if (stagePromise) return stagePromise;

    errorBox.hidden = true;
    loadingEl.hidden = false;

    stagePromise = (async () => {
      const [threeModule, loaderModule] = await Promise.all([
        import("three"),
        import("three/addons/loaders/GLTFLoader.js"),
      ]);
      THREE = threeModule;

      if (!renderer) {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.setClearColor(0x000000, 0);

        scene = new THREE.Scene();

        // Warm restaurant orange/yellow cartoon lighting preserving original PBR materials
        scene.add(new THREE.HemisphereLight(0xffe9c2, 0x5c3824, 1.45));

        const sunWindowLight = new THREE.DirectionalLight(0xffd794, 2.35);
        sunWindowLight.position.set(1.8, 3.6, 3.2);
        scene.add(sunWindowLight);

        const counterWarmLight = new THREE.PointLight(0xffb75e, 2.0, 8);
        counterWarmLight.position.set(-0.6, 1.6, 1.8);
        scene.add(counterWarmLight);

        const fillLight = new THREE.DirectionalLight(0xa6c8ff, 0.5);
        fillLight.position.set(-2.5, 1.4, -1.5);
        scene.add(fillLight);

        camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 30);
        camera.position.set(0.05, 0.52, 3.75);
        camera.lookAt(0.05, 0.12, 0.2);

        buildRestaurantForeground(THREE, scene);
      }

      const [gltf, atharvGltf] = await Promise.all([
        loadOctopusModel(loaderModule),
        loadAtharvModel(loaderModule),
      ]);
      if (!octopusGroup) {
        const model = gltf.scene.clone(true);
        model.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        model.position.set(-center.x, -bounds.min.y, -center.z);

        octopusGroup = new THREE.Group();
        octopusGroup.add(model);
        octopusGroup.scale.setScalar(0.56);
        octopusGroup.position.set(baseOctopusX, baseOctopusY, baseOctopusZ);
        octopusGroup.visible = !hasShownIntroOctopus;
        scene.add(octopusGroup);
      }

      if (!atharvGroup && customerAnchor) {
        const atharvModel = atharvGltf.scene.clone(true);
        atharvModel.updateMatrixWorld(true);
        const atharvBounds = new THREE.Box3().setFromObject(atharvModel);
        const atharvCenter = atharvBounds.getCenter(new THREE.Vector3());
        atharvModel.position.set(-atharvCenter.x, -atharvBounds.min.y, -atharvCenter.z);

        atharvGroup = new THREE.Group();
        atharvGroup.add(atharvModel);
        atharvGroup.scale.setScalar(0.68);
        customerAnchor.add(atharvGroup);
      }

      if (!resizeObserver) {
        resizeObserver = new ResizeObserver(resizeStage);
        resizeObserver.observe(canvas);
      }
      resizeStage();

      stageReady = true;
      loadingEl.hidden = true;
      renderer.render(scene, camera);
      startLoop();

      if (!hasShownIntroOctopus && octopusGroup) {
        octopusGroup.visible = true;
        setOctopusMood("idle");
        window.clearTimeout(introHideTimer);
        introHideTimer = window.setTimeout(() => {
          hasShownIntroOctopus = true;
          if (octopusGroup) {
            octopusGroup.visible = false;
            renderer?.render(scene, camera);
          }
        }, 2000);
      }
      return true;
    })().catch((error) => {
      stagePromise = null;
      cachedOctopusPromise = null;
      loadingEl.hidden = true;
      errorBox.hidden = false;
      const errMsg = errorBox.querySelector("p");
      if (errMsg) {
        errMsg.textContent = `Could not load Chef Octopus (${error?.message || "network or WebGL error"}).`;
      }
      console.error("Octopus Café 3D scene failed to load.", error);
      return false;
    });

    return stagePromise;
  }

  function updateOctopusTransform(now) {
    if (!octopusGroup || !octopusGroup.visible) return;
    if (reducedMotion.matches) {
      octopusGroup.position.set(baseOctopusX, baseOctopusY, baseOctopusZ);
      return;
    }

    const elapsed = (now - moodStartedAt) / 1000;
    let offsetX = 0;
    let offsetY = 0;

    if (mood === "idle") {
      offsetY = Math.abs(Math.sin(elapsed * 2.1)) * 0.05;
      offsetX = Math.sin(elapsed * 1.15) * 0.08;
    } else if (mood === "cooking") {
      offsetX = -0.18 + Math.sin(elapsed * 5.2) * 0.06;
      offsetY = Math.abs(Math.sin(elapsed * 8.5)) * 0.1;
    } else if (mood === "success" || mood === "complete") {
      const h = mood === "complete" ? 0.28 : 0.22;
      offsetY = Math.abs(Math.sin(Math.min(elapsed, 0.85) * Math.PI * 1.18)) * h;
    } else if (mood === "wrong") {
      offsetY = elapsed < 0.35 ? Math.sin((elapsed / 0.35) * Math.PI) * 0.12 : 0;
    } else if (mood === "annoy") {
      offsetX = 0.55 + Math.sin(elapsed * 6.0) * 0.07;
      offsetY = Math.abs(Math.sin(elapsed * 7.5)) * 0.09;
    }

    octopusGroup.position.set(baseOctopusX + offsetX, baseOctopusY + offsetY, baseOctopusZ);
  }

  function updateAtharvTransform(now) {
    if (!atharvGroup) return;
    if (reducedMotion.matches) {
      atharvGroup.position.y = 0;
      return;
    }
    const idleBob = Math.sin(now * 0.0022) * 0.015;
    const reactBounce = now < atharvBounceUntil
      ? Math.abs(Math.sin((atharvBounceUntil - now) * 0.015)) * 0.05
      : 0;
    atharvGroup.position.y = idleBob + reactBounce;
  }

  function startLoop() {
    if (frameId) return;
    const render = (now) => {
      frameId = requestAnimationFrame(render);
      if (document.hidden || !screen.classList.contains("is-active") || !stageReady) return;
      updateOctopusTransform(now);
      updateAtharvTransform(now);
      renderer.render(scene, camera);
    };
    frameId = requestAnimationFrame(render);
  }

  function showResult(title, copy, revealText = "") {
    resultTitle.textContent = title;
    resultCopy.textContent = copy;
    resultReveal.textContent = revealText;
    resultReveal.hidden = !revealText;
    resultModal.hidden = false;
  }

  // --- Mode Builders (reusing the exact same 3D restaurant) ---
  function enterHub() {
    activeMode = "hub";
    resultModal.hidden = true;
    clearCounterProps();
    setOctopusMood("idle");
    updateHudProgress();

    orderPanel.innerHTML = `
      <div class="fr-card__tag">OCTO CAFÉ · SHIFT READY</div>
      <p class="fr-card__copy">Pick a shift mode below to run the kitchen with Chef Octopus.</p>
    `;
    setCustomerState({
      expression: "instructor-smile.png",
      status: "Atharv · Waiting at Counter",
      line: "I just want one normal meal today, Ritika. Please.",
    });

    trayEl.innerHTML = `
      <div class="fr-tray__modes">
        <button type="button" class="fr-mode-btn" data-fr-pick="unread">
          <strong>MODE 1 · UNREAD</strong>
          <span>Cook without opening his message</span>
        </button>
        <button type="button" class="fr-mode-btn" data-fr-pick="ignore">
          <strong>MODE 2 · IGNORE HIM</strong>
          <span>Read instructions &amp; do the opposite</span>
        </button>
        <button type="button" class="fr-mode-btn" data-fr-pick="annoy">
          <strong>MODE 3 · ANNOY HIM TILL DEATH</strong>
          <span>5 actions to reach 100% annoyance</span>
        </button>
      </div>
    `;
    trayEl.querySelectorAll("[data-fr-pick]").forEach((btn) => {
      btn.addEventListener("click", () => switchMode(btn.dataset.frPick));
    });
  }

  function enterUnreadMode() {
    activeMode = "unread";
    resultModal.hidden = true;
    clearCounterProps();
    unreadSelected = [];
    setOctopusMood("idle");
    updateHudProgress();

    orderPanel.innerHTML = `
      <button type="button" class="fr-wa-unread" data-fr-wa-unread>
        <span class="fr-wa-dot"></span>
        <span><strong>Atharv</strong> · 1 Unread Message</span>
        <em>UNREAD</em>
      </button>
      <p class="fr-card__hint" data-fr-unread-note>Do NOT open his message. Pick 3 counter ingredients blindly!</p>
    `;
    orderPanel.querySelector("[data-fr-wa-unread]").addEventListener("click", () => {
      orderPanel.querySelector("[data-fr-unread-note]").textContent =
        "Nope! Unread Rule: keep him on unread until the dish is served!";
      setOctopusMood("wrong", 700);
    });

    setCustomerState({
      expression: "instructor-main.png",
      status: "Atharv · Waiting for Reply",
      line: "Sent you my exact order on WhatsApp! Did you see it?",
    });

    trayEl.innerHTML = `
      <div class="fr-tray__row">
        <div class="fr-tray__chips" data-fr-chips></div>
        <button type="button" class="fr-serve-btn" data-fr-serve disabled>SERVE DISH →</button>
      </div>
    `;
    const chipsWrap = trayEl.querySelector("[data-fr-chips]");
    const serveBtn = trayEl.querySelector("[data-fr-serve]");

    UNREAD_INGREDIENTS.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fr-chip";
      btn.textContent = item.label;
      btn.addEventListener("click", () => {
        if (unreadSelected.includes(item) || unreadSelected.length >= 3) return;
        unreadSelected.push(item);
        btn.classList.add("is-selected");
        btn.disabled = true;
        addCounterIngredient(item.color, unreadSelected.length - 1);
        setOctopusMood("cooking", 650);
        serveBtn.disabled = false;
      });
      chipsWrap.append(btn);
    });

    serveBtn.addEventListener("click", () => {
      serveBtn.disabled = true;
      setOctopusMood("cooking", 900);
      window.setTimeout(() => {
        if (activeMode !== "unread" || !screen.classList.contains("is-active")) return;
        setOctopusMood("wrong", 1300);
        const dishNames = unreadSelected.map((i) => i.label).join(" + ");
        setCustomerState({
          expression: "instructor-surprised.png",
          status: "Atharv · Traumatized",
          line: "WHAT IS THIS?! Did you even open my WhatsApp?!",
        });
        saveProgress("unread");
        showResult(
          "UNREAD ORDER SERVED!",
          `You served: ${dishNames}.`,
          'Original Unread Order Revealed: "Please just a plain cheese sandwich & cold water."',
        );
      }, 800);
    });
  }

  function enterIgnoreMode() {
    activeMode = "ignore";
    resultModal.hidden = true;
    clearCounterProps();
    ignoredSet = new Set();
    setOctopusMood("idle");
    updateHudProgress();

    orderPanel.innerHTML = `
      <div class="fr-card__tag">ATHARV'S OPEN ORDER (READ ✓✓)</div>
      <div class="fr-ignore-list" data-fr-ignore-items></div>
    `;
    const listWrap = orderPanel.querySelector("[data-fr-ignore-items]");
    IGNORE_TASKS.forEach((task) => {
      const item = document.createElement("p");
      item.className = "fr-ignore-item";
      item.dataset.frTask = task.id;
      item.textContent = task.instruction;
      listWrap.append(item);
    });

    setCustomerState({
      expression: "instructor-smile.png",
      status: "Atharv · Watching Kitchen",
      line: "Awesome, you read my instructions! Don't mess this up.",
    });

    trayEl.innerHTML = `
      <div class="fr-tray__row">
        <div class="fr-tray__chips" data-fr-ignore-btns></div>
        <button type="button" class="fr-serve-btn" data-fr-ignore-serve disabled>SERVE WRONG →</button>
      </div>
    `;
    const btnsWrap = trayEl.querySelector("[data-fr-ignore-btns]");
    const serveBtn = trayEl.querySelector("[data-fr-ignore-serve]");

    IGNORE_TASKS.forEach((task, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fr-chip";
      btn.textContent = task.wrongLabel;
      btn.addEventListener("click", () => {
        if (ignoredSet.has(task.id)) return;
        ignoredSet.add(task.id);
        btn.classList.add("is-selected");
        btn.disabled = true;
        listWrap.querySelector(`[data-fr-task="${task.id}"]`)?.classList.add("is-ignored");
        addCounterIngredient(task.wrongColor, index);
        setOctopusMood("cooking", 700);
        setCustomerState({
          expression: ignoredSet.size >= 2 ? "instructor-confident.png" : "instructor-main.png",
          status: ignoredSet.size >= 2 ? "Atharv · Losing Hope" : "Atharv · Concerned",
          line: task.reaction,
        });
        serveBtn.disabled = ignoredSet.size < IGNORE_TASKS.length;
      });
      btnsWrap.append(btn);
    });

    serveBtn.addEventListener("click", () => {
      serveBtn.disabled = true;
      setOctopusMood("wrong", 1300);
      setCustomerState({
        expression: "instructor-surprised.png",
        status: "Atharv · Utterly Betrayed",
        line: "You read EVERY SINGLE WORD and still chose boiling chilli charcoal!",
      });
      saveProgress("ignore");
      showResult(
        "INSTRUCTIONS SUCCESSFULLY IGNORED!",
        "Served: Boiling Espresso + Triple Chilli + Charcoal Toast.",
        "Atharv's trust in your reading comprehension is now 0%.",
      );
    });
  }

  function enterAnnoyMode() {
    activeMode = "annoy";
    resultModal.hidden = true;
    clearCounterProps();
    annoyance = 0;
    usedAnnoyActions = new Set();
    setOctopusMood("annoy");
    updateHudProgress();

    orderPanel.innerHTML = `
      <div class="fr-card__tag">ANNOYANCE METER</div>
      <div class="fr-meter-head">
        <span>ANNOYANCE LEVEL</span>
        <strong data-fr-meter-pct>0%</strong>
      </div>
      <div class="fr-meter"><span data-fr-meter-fill></span></div>
    `;
    const pctEl = orderPanel.querySelector("[data-fr-meter-pct]");
    const fillEl = orderPanel.querySelector("[data-fr-meter-fill]");

    setCustomerState({
      expression: "instructor-smile.png",
      status: "Atharv · Calm (for now)",
      line: "Okay, fresh start. Let's just have a peaceful café visit.",
    });

    trayEl.innerHTML = `<div class="fr-tray__chips fr-tray__chips--5" data-fr-annoy-btns></div>`;
    const btnsWrap = trayEl.querySelector("[data-fr-annoy-btns]");

    ANNOY_ACTIONS.forEach((action) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fr-chip";
      btn.textContent = action.label;
      btn.addEventListener("click", () => {
        if (usedAnnoyActions.has(action.id)) return;
        usedAnnoyActions.add(action.id);
        btn.classList.add("is-selected");
        btn.disabled = true;

        annoyance = Math.min(100, annoyance + action.amount);
        pctEl.textContent = `${annoyance}%`;
        fillEl.style.width = `${annoyance}%`;

        addAnnoySceneProp(action.prop);
        setOctopusMood("annoy", 1000);
        setCustomerState({
          expression: action.expression,
          status: `Atharv · ${action.status}`,
          line: action.line,
        });

        if (annoyance >= 100) {
          setOctopusMood("complete", 1800);
          saveProgress("annoy");
          window.setTimeout(() => {
            if (activeMode !== "annoy" || !screen.classList.contains("is-active")) return;
            showResult(
              "100% ANNOYED — ATHARV PERISHED!",
              "All 5 chaos actions landed. Atharv has officially left the café.",
              "Chef Octopus celebrates with a victory bounce!",
            );
          }, 550);
        }
      });
      btnsWrap.append(btn);
    });
  }

  function switchMode(mode) {
    if (mode !== "hub") {
      hasShownIntroOctopus = true;
      window.clearTimeout(introHideTimer);
      if (octopusGroup) octopusGroup.visible = false;
    }
    if (mode === "unread") enterUnreadMode();
    else if (mode === "ignore") enterIgnoreMode();
    else if (mode === "annoy") enterAnnoyMode();
    else enterHub();
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchMode(tab.dataset.frTab));
  });

  resultReplayBtn.addEventListener("click", () => switchMode(activeMode));
  resultHubBtn.addEventListener("click", () => enterHub());
  retryBtn.addEventListener("click", () => {
    stagePromise = null;
    void ensureCafeStage();
  });

  function updateOrientation(isLandscape) {
    if (!screen.classList.contains("is-active")) return;
    if (isLandscape) {
      gate.hidden = true;
      sim.hidden = false;
      resizeStage();
    } else {
      gate.hidden = false;
      sim.hidden = true;
    }
  }

  manualRotateBtn.addEventListener("click", () => {
    gate.hidden = true;
    sim.hidden = false;
    resizeStage();
  });

  function activateScreen() {
    updateOrientation(isLandscapeOrientation());
    if (!cleanupOrientation) {
      cleanupOrientation = addOrientationListeners(updateOrientation);
    }
    enterHub();
    void ensureCafeStage();
  }

  function deactivateScreen() {
    cleanupOrientation?.();
    cleanupOrientation = null;
  }

  const routeObserver = new MutationObserver(() => {
    if (screen.classList.contains("is-active")) activateScreen();
    else deactivateScreen();
  });
  routeObserver.observe(screen, { attributes: true, attributeFilter: ["class"] });

  if (screen.classList.contains("is-active")) {
    activateScreen();
  }
}
