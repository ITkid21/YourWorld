import { addOrientationListeners, isLandscapeOrientation } from "./orientation-gate.js";
import { createCustomerCharacter, preloadCustomerAssets } from "./customer-character.js";

const OCTOPUS_MODEL_URL =
  "./public/assets/octopus-cafe/Meshy_AI_octopus_chef_20261226_image-to-3d-texture.glb";
const CAFE_BACKGROUND_URL = "./public/assets/octopus-cafe/background.png";
const CAFE_MUSIC_URL = "./public/assets/octopus-cafe/PerituneMaterial_Cafe_Seaside(chosic.com).mp3";
const PROGRESS_KEY = "ritika-food-republic:progress";
const RESULT_MODAL_DELAY_MS = 8000;

// Mode 1: Unread — hidden order has 3 requested items; player sees both matching & mischievous ingredients
const UNREAD_TARGET_ORDER = ["cheese", "no-onion", "cold-water"];
const UNREAD_INGREDIENTS = [
  { id: "cheese", label: "Melted Cheese", color: 0xffca28 },
  { id: "no-onion", label: "No Onion", color: 0xe8f5e9 },
  { id: "cold-water", label: "Cold Water", color: 0x81d4fa },
  { id: "extra-onion", label: "Extra Onion", color: 0xce93d8 },
  { id: "chilli", label: "Red Chilli", color: 0xe53935 },
  { id: "pickle", label: "Pickle Juice", color: 0x7cb342 },
];

// Mode 2: Ignore Him — each instruction has BOTH the requested choice and its opposite/chaotic alternative
const IGNORE_TASKS = [
  {
    id: "cheese",
    instruction: "1. Add melted cheese",
    correctLabel: "MELTED CHEESE",
    correctColor: 0xffca28,
    wrongLabel: "NO CHEESE",
    wrongColor: 0x90a4ae,
  },
  {
    id: "onion",
    instruction: "2. NO onions at all",
    correctLabel: "NO ONIONS",
    correctColor: 0xe8f5e9,
    wrongLabel: "EXTRA ONIONS",
    wrongColor: 0xab47bc,
  },
  {
    id: "drink",
    instruction: "3. Cold coffee on the side",
    correctLabel: "COLD COFFEE",
    correctColor: 0x8d6e63,
    wrongLabel: "BOILING CHILLI CHAI",
    wrongColor: 0xd32f2f,
  },
];

// Mode 3: Annoy Him Till Death — 5 independent player actions
const ANNOY_ACTIONS = [
  {
    id: "wrong-drink",
    label: "WRONG DRINK",
    amount: 20,
    prop: "drink",
    emotion: "impatient_bored",
    status: "Suspicious",
    line: "This is lukewarm pickle water. I ordered iced latte.",
  },
  {
    id: "extra-spicy",
    label: "EXTRA SPICY",
    amount: 20,
    prop: "spicy",
    emotion: "impatient_bored",
    status: "Sweating",
    line: "WHY IS MY CROISSANT EXTRA SPICY?!",
  },
  {
    id: "steal-fries",
    label: "STEAL FRIES",
    amount: 20,
    prop: "fries",
    emotion: "impatient_bored",
    status: "Fuming",
    line: "Hey! You and the octopus just ate half my fries!",
  },
  {
    id: "bill-again",
    label: "BILL AGAIN",
    amount: 20,
    prop: "bill",
    emotion: "angry",
    status: "Done with life",
    line: "Why did you hand me a THIRD bill for one coffee?!",
  },
  {
    id: "notif-spam",
    label: "NOTIFICATION SPAM",
    amount: 20,
    prop: "spam",
    emotion: "angry",
    status: "100% Perished",
    line: "47 'HEYY' NOTIFICATIONS WHILE SITTING RIGHT IN FRONT OF ME?!",
  },
];

let cachedOctopusPromise = null;

function loadOctopusModel(loaderModule) {
  if (!cachedOctopusPromise) {
    cachedOctopusPromise = new loaderModule.GLTFLoader().loadAsync(OCTOPUS_MODEL_URL).catch((err) => {
      cachedOctopusPromise = null;
      throw err;
    });
  }
  return cachedOctopusPromise;
}

export function initializeFoodRepublic() {
  const screen = document.querySelector('[data-screen="food-republic"]');
  const root = screen?.querySelector("[data-food-republic]");
  if (!screen || !root) return;

  const sim = root.querySelector("[data-fr-sim]");
  const gate = root.querySelector("[data-fr-gate]");
  const manualRotateBtn = root.querySelector("[data-fr-manual-rotate]");
  const canvas = root.querySelector("[data-fr-canvas]");
  const customerLayer = root.querySelector("[data-fr-customer-layer]");
  const loadingEl = root.querySelector("[data-fr-loading]");
  const errorBox = root.querySelector("[data-fr-error]");
  const retryBtn = root.querySelector("[data-fr-retry]");

  const modeTabs = [...root.querySelectorAll("[data-fr-tab]")];
  const progressBadge = root.querySelector("[data-fr-progress-badge]");
  const tipBadge = root.querySelector("[data-fr-tip-badge]");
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
  const musicButton = root.querySelector("[data-fr-music]");

  const bgImg = root.querySelector("[data-fr-bg]");
  if (bgImg) bgImg.src = CAFE_BACKGROUND_URL;

  const cafeMusic = new Audio(CAFE_MUSIC_URL);
  cafeMusic.loop = true;
  cafeMusic.volume = 0.55;
  let musicEnabled = true;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Shared 3D restaurant & Octopus Chef state (customer 3D pipeline removed)
  let THREE = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let octopusGroup = null;
  let counterPropsGroup = null;
  let resizeObserver = null;
  let stagePromise = null;
  let stageReady = false;
  let frameId = 0;
  let cleanupOrientation = null;
  let typewriterTimer = 0;
  let resultDelayTimer = 0;

  // 2D layered cutout customer controller
  let customerCharacter = null;

  // Octopus animation state (strictly vertical bounce + sideways movement)
  let mood = "idle";
  let moodStartedAt = 0;
  let moodTimer = 0;
  let hasShownIntroOctopus = false;
  let introHideTimer = 0;
  const baseOctopusX = -0.78;
  const baseOctopusY = -0.34;
  const baseOctopusZ = 0.25;

  // Mode & patience state
  let activeMode = "hub";
  let progress = loadProgress();
  let tipsTotal = 0;
  let unreadSelected = [];
  let ignoreChoices = new Map();
  let annoyance = 0;
  let usedAnnoyActions = new Set();
  let patienceTimer = 0;
  let patienceRemaining = 100;
  let orderCompleted = false;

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

  function addTips(amount) {
    tipsTotal = Math.max(0, tipsTotal + amount);
    if (tipBadge) tipBadge.textContent = `TIPS ₹${tipsTotal}`;
  }

  function updateHudProgress() {
    const count = [progress.unread, progress.ignore, progress.annoy].filter(Boolean).length;
    progressBadge.textContent = `${count} / 3 DONE`;
    if (tipBadge) tipBadge.textContent = `TIPS ₹${tipsTotal}`;
    modeTabs.forEach((tab) => {
      const id = tab.dataset.frTab;
      tab.classList.toggle("is-active", id === activeMode);
      tab.classList.toggle("is-done", Boolean(progress[id]));
    });
  }

  function setCustomerDialogue({ status = "Atharv · Customer", line = "" }) {
    window.clearTimeout(typewriterTimer);
    customerStatus.textContent = status;
    customerBubble.hidden = !line;
    if (!line) {
      customerLine.textContent = "";
      return;
    }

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

  function stopPatienceTimer() {
    window.clearInterval(patienceTimer);
    patienceTimer = 0;
  }

  function startPatienceTimer(onUpdate, onTimeout) {
    stopPatienceTimer();
    patienceRemaining = 100;
    let lastThreshold = "high";

    patienceTimer = window.setInterval(() => {
      if (orderCompleted || !screen.classList.contains("is-active")) return;
      patienceRemaining = Math.max(0, patienceRemaining - 2);
      onUpdate?.(patienceRemaining);

      if (patienceRemaining === 0) {
        stopPatienceTimer();
        lastThreshold = "critical";
        customerCharacter?.setEmotion("angry", { force: true });
        onTimeout?.();
      } else if (patienceRemaining <= 25 && lastThreshold !== "critical") {
        lastThreshold = "critical";
        customerCharacter?.setEmotion("angry", { force: true });
      } else if (patienceRemaining <= 60 && lastThreshold === "high") {
        lastThreshold = "medium";
        customerCharacter?.setEmotion("impatient_bored");
      }
    }, 900);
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
    mesh.position.set(-0.56 + (col - 1) * 0.16, -0.31 + row * 0.06, 0.72);
    counterPropsGroup.add(mesh);
  }

  function addAnnoySceneProp(propType) {
    if (!THREE || !counterPropsGroup) return;
    if (propType === "drink") {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.05, 0.18, 16),
        new THREE.MeshStandardMaterial({ color: 0x8bc34a, roughness: 0.35 }),
      );
      cup.position.set(-0.32, -0.24, 0.85);
      counterPropsGroup.add(cup);
    } else if (propType === "spicy") {
      const dish = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: 0xe53935, emissive: 0x4a0000, roughness: 0.5 }),
      );
      dish.position.set(-0.52, -0.25, 0.82);
      counterPropsGroup.add(dish);
    } else if (propType === "bill") {
      const bill = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.015, 0.24),
        new THREE.MeshStandardMaterial({ color: 0xfff8e1, roughness: 0.8 }),
      );
      bill.position.set(-0.72, -0.32, 0.88);
      bill.rotation.y = 0.28;
      counterPropsGroup.add(bill);
    }
  }

  function buildRestaurantForeground(threeModule, targetScene) {
    const plate = new threeModule.Mesh(
      new threeModule.CylinderGeometry(0.32, 0.28, 0.03, 28),
      new threeModule.MeshStandardMaterial({ color: 0xf5f3ed, roughness: 0.32 }),
    );
    plate.position.set(-0.02, -0.34, 0.72);
    targetScene.add(plate);

    const pan = new threeModule.Mesh(
      new threeModule.CylinderGeometry(0.24, 0.21, 0.045, 24),
      new threeModule.MeshStandardMaterial({ color: 0x263238, roughness: 0.45, metalness: 0.55 }),
    );
    pan.position.set(-0.82, -0.34, 0.72);
    targetScene.add(pan);

    counterPropsGroup = new threeModule.Group();
    targetScene.add(counterPropsGroup);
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
        preloadCustomerAssets(),
      ]);
      THREE = threeModule;

      if (!customerCharacter && customerLayer) {
        customerCharacter = createCustomerCharacter(customerLayer);
      }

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

      const gltf = await loadOctopusModel(loaderModule);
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
        errMsg.textContent = `Could not load Octopus Café (${error?.message || "network or asset error"}).`;
      }
      console.error("Octopus Café failed to load.", error);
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

  function startLoop() {
    if (frameId) return;
    const render = (now) => {
      frameId = requestAnimationFrame(render);
      if (document.hidden || !screen.classList.contains("is-active") || !stageReady) return;
      updateOctopusTransform(now);
      renderer.render(scene, camera);
    };
    frameId = requestAnimationFrame(render);
  }

  function showResult(title, copy, revealText = "") {
    window.clearTimeout(resultDelayTimer);
    resultDelayTimer = window.setTimeout(() => {
      if (!screen.classList.contains("is-active") || activeMode === "hub") return;
      resultTitle.textContent = title;
      resultCopy.textContent = copy;
      resultReveal.textContent = revealText;
      resultReveal.hidden = !revealText;
      resultModal.hidden = false;
    }, RESULT_MODAL_DELAY_MS);
  }

  function playCafeMusic() {
    if (!musicEnabled || !screen.classList.contains("is-active")) return;

    cafeMusic.play().then(() => {
      if (musicEnabled && screen.classList.contains("is-active")) {
        musicButton.textContent = "♫ MUSIC ON";
        musicButton.setAttribute("aria-pressed", "true");
      }
    }).catch((error) => {
      if (!musicEnabled || !screen.classList.contains("is-active") || error.name === "AbortError") return;

      if (error.name === "NotAllowedError") {
        musicButton.textContent = "♫ PLAY MUSIC";
        musicButton.setAttribute("aria-pressed", "false");
        return;
      }

      musicButton.textContent = "♫ MUSIC ERROR";
      musicButton.setAttribute("aria-pressed", "false");
      console.error("Octopus Café music could not play.", error);
    });
  }

  // --- Mode Builders ---
  function enterHub() {
    window.clearTimeout(resultDelayTimer);
    activeMode = "hub";
    orderCompleted = false;
    stopPatienceTimer();
    resultModal.hidden = true;
    clearCounterProps();
    setOctopusMood("idle");
    updateHudProgress();

    orderPanel.innerHTML = `
      <div class="fr-card__tag">OCTO CAFÉ · SHIFT READY</div>
      <p class="fr-card__copy">Pick a shift mode below to serve Atharv—follow his order or cause chaos.</p>
    `;
    customerCharacter?.setEmotion("excited");
    setCustomerDialogue({
      status: "Atharv · Waiting at Counter",
      line: "I just want one normal meal today, Ritika. Please.",
    });

    trayEl.innerHTML = `
      <div class="fr-tray__modes">
        <button type="button" class="fr-mode-btn" data-fr-pick="unread">
          <strong>MODE 1 · UNREAD</strong>
          <span>Cook without opening his message (guess right or wrong!)</span>
        </button>
        <button type="button" class="fr-mode-btn" data-fr-pick="ignore">
          <strong>MODE 2 · IGNORE HIM</strong>
          <span>Obey every instruction, mix it up, or ignore him</span>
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
    orderCompleted = false;
    resultModal.hidden = true;
    clearCounterProps();
    unreadSelected = [];
    setOctopusMood("idle");
    updateHudProgress();

    orderPanel.innerHTML = `
      <button type="button" class="fr-wa-unread" data-fr-wa-unread>
        <span class="fr-wa-dot"></span>
        <span><strong>Atharv</strong> · "Hey Ritika, can I get cheese..."</span>
        <em>UNREAD</em>
      </button>
      <div class="fr-meter-head">
        <span>PATIENCE</span>
        <strong data-fr-patience-pct>100%</strong>
      </div>
      <div class="fr-meter"><span data-fr-patience-fill style="width:100%"></span></div>
      <p class="fr-card__hint" data-fr-unread-note>Message stays unread! Pick 3 ingredients freely:</p>
    `;

    const patiencePct = orderPanel.querySelector("[data-fr-patience-pct]");
    const patienceFill = orderPanel.querySelector("[data-fr-patience-fill]");

    orderPanel.querySelector("[data-fr-wa-unread]").addEventListener("click", () => {
      orderPanel.querySelector("[data-fr-unread-note]").textContent =
        "Unread Rule: message stays closed! Guess from the preview or wing it.";
      setOctopusMood("wrong", 700);
    });

    customerCharacter?.setEmotion("excited");
    setCustomerDialogue({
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
        if (orderCompleted) return;
        const existingIndex = unreadSelected.indexOf(item);
        if (existingIndex !== -1) {
          unreadSelected.splice(existingIndex, 1);
          btn.classList.remove("is-selected");
        } else if (unreadSelected.length < 3) {
          unreadSelected.push(item);
          btn.classList.add("is-selected");
          addCounterIngredient(item.color, unreadSelected.length - 1);
          setOctopusMood("cooking", 650);
        }
        serveBtn.disabled = unreadSelected.length === 0;
      });
      chipsWrap.append(btn);
    });

    startPatienceTimer(
      (pct) => {
        patiencePct.textContent = `${pct}%`;
        patienceFill.style.width = `${pct}%`;
      },
      () => {
        if (activeMode !== "unread" || orderCompleted) return;
        orderCompleted = true;
        serveBtn.disabled = true;
        setCustomerDialogue({
          status: "Atharv · Timed Out!",
          line: "I waited forever and still got left on unread!",
        });
        showResult(
          "CUSTOMER LOST PATIENCE!",
          "Atharv timed out waiting for his unread order.",
          'Original Unread Order: "Melted Cheese, No Onion, Cold Water."',
        );
      },
    );

    serveBtn.addEventListener("click", () => {
      if (orderCompleted || unreadSelected.length === 0) return;
      orderCompleted = true;
      stopPatienceTimer();
      serveBtn.disabled = true;
      setOctopusMood("cooking", 750);

      window.setTimeout(() => {
        if (activeMode !== "unread" || !screen.classList.contains("is-active")) return;
        const selectedIds = unreadSelected.map((i) => i.id);
        const matches = selectedIds.filter((id) => UNREAD_TARGET_ORDER.includes(id)).length;
        const dishNames = unreadSelected.map((i) => i.label).join(" + ");
        saveProgress("unread");

        if (matches === UNREAD_TARGET_ORDER.length) {
          addTips(150);
          setOctopusMood("success", 1200);
          customerCharacter?.setEmotion("happy_satisfied", { force: true });
          setCustomerDialogue({
            status: "Atharv · Impressed (+₹150 Tip)",
            line: "WAIT—you didn't even open the message and still nailed it?!",
          });
          showResult(
            "PERFECT BLIND GUESS!",
            `You served: ${dishNames}. (+₹150 Tip)`,
            'Original Unread Order: "Melted Cheese, No Onion, Cold Water."',
          );
        } else if (matches > 0) {
          addTips(50);
          setOctopusMood("wrong", 900);
          customerCharacter?.triggerWrongOrderSequence();
          setCustomerDialogue({
            status: "Atharv · Mixed Feelings (+₹50 Tip)",
            line: "You got part of it right... and part of it chaotic.",
          });
          showResult(
            "PARTIALLY RIGHT!",
            `You served: ${dishNames} (${matches}/3 matched). (+₹50 Tip)`,
            'Original Unread Order: "Melted Cheese, No Onion, Cold Water."',
          );
        } else {
          setOctopusMood("wrong", 1200);
          customerCharacter?.triggerWrongOrderSequence();
          setCustomerDialogue({
            status: "Atharv · Traumatized",
            line: "WHAT IS THIS?! Did you even open my WhatsApp?!",
          });
          showResult(
            "COMPLETELY WRONG DISH!",
            `You served: ${dishNames} (0/3 matched).`,
            'Original Unread Order: "Melted Cheese, No Onion, Cold Water."',
          );
        }
      }, 650);
    });
  }

  function enterIgnoreMode() {
    activeMode = "ignore";
    orderCompleted = false;
    resultModal.hidden = true;
    clearCounterProps();
    ignoreChoices = new Map();
    setOctopusMood("idle");
    updateHudProgress();

    orderPanel.innerHTML = `
      <div class="fr-card__tag">ATHARV'S ORDER (READ ✓✓)</div>
      <div class="fr-ignore-list" data-fr-ignore-items></div>
      <div class="fr-meter-head" style="margin-top:0.5cqw;">
        <span>PATIENCE</span>
        <strong data-fr-patience-pct>100%</strong>
      </div>
      <div class="fr-meter"><span data-fr-patience-fill style="width:100%"></span></div>
    `;
    const listWrap = orderPanel.querySelector("[data-fr-ignore-items]");
    const patiencePct = orderPanel.querySelector("[data-fr-patience-pct]");
    const patienceFill = orderPanel.querySelector("[data-fr-patience-fill]");

    IGNORE_TASKS.forEach((task) => {
      const item = document.createElement("p");
      item.className = "fr-ignore-item";
      item.dataset.frTask = task.id;
      item.textContent = task.instruction;
      listWrap.append(item);
    });

    customerCharacter?.setEmotion("excited");
    setCustomerDialogue({
      status: "Atharv · Watching Kitchen",
      line: "Awesome, you read my instructions! Now it's up to you.",
    });

    trayEl.innerHTML = `
      <div class="fr-tray__row">
        <div class="fr-tray__pairs" data-fr-ignore-pairs></div>
        <button type="button" class="fr-serve-btn" data-fr-ignore-serve disabled>SERVE ORDER →</button>
      </div>
    `;
    const pairsWrap = trayEl.querySelector("[data-fr-ignore-pairs]");
    const serveBtn = trayEl.querySelector("[data-fr-ignore-serve]");

    IGNORE_TASKS.forEach((task, index) => {
      const pair = document.createElement("div");
      pair.className = "fr-pair";

      const correctBtn = document.createElement("button");
      correctBtn.type = "button";
      correctBtn.className = "fr-chip fr-chip--good";
      correctBtn.textContent = task.correctLabel;

      const wrongBtn = document.createElement("button");
      wrongBtn.type = "button";
      wrongBtn.className = "fr-chip fr-chip--chaos";
      wrongBtn.textContent = task.wrongLabel;

      const pickChoice = (isCorrect) => {
        if (orderCompleted) return;
        ignoreChoices.set(task.id, isCorrect);
        correctBtn.classList.toggle("is-selected", isCorrect);
        wrongBtn.classList.toggle("is-selected", !isCorrect);

        const rowEl = listWrap.querySelector(`[data-fr-task="${task.id}"]`);
        rowEl?.classList.toggle("is-ignored", !isCorrect);
        rowEl?.classList.toggle("is-followed", isCorrect);

        addCounterIngredient(isCorrect ? task.correctColor : task.wrongColor, index);
        setOctopusMood("cooking", 650);

        const wrongCount = [...ignoreChoices.values()].filter((v) => !v).length;
        if (wrongCount >= 2) {
          customerCharacter?.setEmotion("impatient_bored");
          setCustomerDialogue({
            status: "Atharv · Concerned",
            line: "Wait... why are you reaching for the wrong ingredients?!",
          });
        } else if (wrongCount === 0 && ignoreChoices.size > 0) {
          customerCharacter?.setEmotion("excited");
          setCustomerDialogue({
            status: "Atharv · Hopeful",
            line: "Nice! That actually looks like what I ordered!",
          });
        }

        serveBtn.disabled = ignoreChoices.size < IGNORE_TASKS.length;
      };

      correctBtn.addEventListener("click", () => pickChoice(true));
      wrongBtn.addEventListener("click", () => pickChoice(false));

      pair.append(correctBtn, wrongBtn);
      pairsWrap.append(pair);
    });

    startPatienceTimer(
      (pct) => {
        patiencePct.textContent = `${pct}%`;
        patienceFill.style.width = `${pct}%`;
      },
      () => {
        if (activeMode !== "ignore" || orderCompleted) return;
        orderCompleted = true;
        serveBtn.disabled = true;
        setCustomerDialogue({
          status: "Atharv · Timed Out!",
          line: "You read the whole order and STILL didn't serve me in time!",
        });
        showResult(
          "TIMED OUT!",
          "Atharv ran out of patience waiting at the counter.",
          "Try serving a bit faster next shift!",
        );
      },
    );

    serveBtn.addEventListener("click", () => {
      if (orderCompleted || ignoreChoices.size < IGNORE_TASKS.length) return;
      orderCompleted = true;
      stopPatienceTimer();
      serveBtn.disabled = true;

      const correctCount = [...ignoreChoices.values()].filter(Boolean).length;
      const chosenSummary = IGNORE_TASKS.map((t) =>
        ignoreChoices.get(t.id) ? t.correctLabel : t.wrongLabel,
      ).join(" + ");
      saveProgress("ignore");

      if (correctCount === IGNORE_TASKS.length) {
        addTips(200);
        setOctopusMood("success", 1200);
        customerCharacter?.setEmotion("happy_satisfied", { force: true });
        setCustomerDialogue({
          status: "Atharv · Delighted (+₹200 Tip)",
          line: "You actually followed EVERY instruction! Best meal ever!",
        });
        showResult(
          "ORDER FOLLOWED PERFECTLY!",
          `Served: ${chosenSummary}. (+₹200 Tip)`,
          "Atharv is genuinely happy and left a generous tip!",
        );
      } else if (correctCount > 0) {
        addTips(50);
        setOctopusMood("wrong", 1100);
        customerCharacter?.triggerWrongOrderSequence();
        setCustomerDialogue({
          status: "Atharv · Confused (+₹50 Tip)",
          line: "Half of this is right and half of this is pure betrayal.",
        });
        showResult(
          "PARTIALLY IGNORED!",
          `Served: ${chosenSummary} (${correctCount}/3 correct). (+₹50 Tip)`,
          "Atharv is surprised and a little disappointed.",
        );
      } else {
        setOctopusMood("wrong", 1300);
        customerCharacter?.triggerWrongOrderSequence();
        setCustomerDialogue({
          status: "Atharv · Utterly Betrayed",
          line: "You read EVERY SINGLE WORD and still chose pure chaos!",
        });
        showResult(
          "ALL INSTRUCTIONS IGNORED!",
          `Served: ${chosenSummary} (0/3 correct).`,
          "Atharv's trust in your reading comprehension is now 0%.",
        );
      }
    });
  }

  function enterAnnoyMode() {
    activeMode = "annoy";
    orderCompleted = false;
    stopPatienceTimer();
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

    customerCharacter?.setEmotion("excited");
    setCustomerDialogue({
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
        customerCharacter?.setEmotion(action.emotion, { force: action.emotion === "angry" });
        setCustomerDialogue({
          status: `Atharv · ${action.status}`,
          line: action.line,
        });

        if (annoyance >= 100) {
          orderCompleted = true;
          setOctopusMood("complete", 1800);
          saveProgress("annoy");
          window.setTimeout(() => {
            if (activeMode !== "annoy" || !screen.classList.contains("is-active")) return;
            showResult(
              "100% ANNOYED — ATHARV PERISHED!",
              "All 5 chaos actions landed. Atharv has officially left the café.",
              "Chef Octopus celebrates with a victory bounce!",
            );
          }, 600);
        }
      });
      btnsWrap.append(btn);
    });
  }

  function switchMode(mode) {
    window.clearTimeout(resultDelayTimer);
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

  musicButton.addEventListener("click", () => {
    musicEnabled = cafeMusic.paused;
    if (musicEnabled) {
      playCafeMusic();
    } else {
      cafeMusic.pause();
      musicButton.textContent = "♫ MUSIC OFF";
      musicButton.setAttribute("aria-pressed", "false");
    }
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
    playCafeMusic();
    enterHub();
    void ensureCafeStage();
  }

  function deactivateScreen() {
    window.clearTimeout(resultDelayTimer);
    stopPatienceTimer();
    cafeMusic.pause();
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
