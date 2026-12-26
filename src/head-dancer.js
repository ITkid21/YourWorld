const HEAD_MODEL_URL =
  "./public/assets/Head-Dancer/Meshy_AI_Stylized_Cartoon_Male_Head_20261226_image-to-3d-texture.glb";
const HEAD_DANCER_MUSIC_URL =
  "./public/assets/Badtameez Dil Full Song HD Yeh Jawaani Hai Deewani  PRITAM  Ranbir Kapoor, Deepika Padukone.mp3";
const COMPLETION_KEY = "ritika-head-dancer:completion";
const SCORE_TARGET = 5_000;
const POINTS_PER_BLOCK = 100;
const HEAD_MODEL_SCALE = 0.3;
const HIT_WINDOW_MS = 230;
const PERFECT_WINDOW_MS = 75;
const NOTE_TRAVEL_MS = 1_450;
const KEY_TO_LANE = new Map([
  ["d", 0],
  ["f", 1],
  ["j", 2],
  ["k", 3],
]);

const PHASES = [
  {
    threshold: 0,
    title: "LET'S START DANCING!",
    subtitle: "WARM UP",
    bpm: 76,
    pattern: [0, 1, 2, 3, 2, 1, 0, 1, 3, 2, 1, 0, 1, 2, 3, 2],
  },
  {
    threshold: 1_500,
    title: "OKAY, NOW WE'RE TALKING!",
    subtitle: "GETTING SERIOUS",
    bpm: 96,
    pattern: [0, 1, 2, 3, [0, 2], 1, 3, 2, 1, [0, 3], 2, 1, 0, 2, [1, 3], 0, 1, 2, 3, 1],
  },
  {
    threshold: 3_500,
    title: "NO MERCY!",
    subtitle: "UNLIMITED DANCE",
    bpm: 116,
    pattern: [0, 2, 1, 3, [0, 2], 1, 3, 0, 2, [1, 3], 0, 2, 1, 3, [0, 1], 2, 0, 3, [1, 2], 0, 3, 1, [0, 2], 3],
  },
];

const DIALOGUE = [
  "RITIKA!!!",
  "YOU WERE DANCING ON MY HEAD THIS WHOLE TIME?!",
  "I THOUGHT I WAS HAVING A PEACEFUL DAY...",
  "MY HEAD IS NOT A DANCE FLOOR!",
];

const AVATAR_SVG = `
  <svg class="head-dancer__avatar-svg" viewBox="0 0 180 230" aria-hidden="true">
    <ellipse class="head-dancer__avatar-shadow" cx="90" cy="216" rx="34" ry="7" />
    <g class="head-dancer__avatar-body">
      <!-- Flowing back hair -->
      <path class="head-dancer__avatar-hair-back" d="M55 44c-8 14-14 38-8 56 6 10 18 14 26 8h34c10 6 22 2 26-8 6-18-1-42-9-56-8-18-20-26-34-26s-27 8-35 26z" />
      <!-- Left & Right Arms -->
      <g class="head-dancer__avatar-limb head-dancer__avatar-arm head-dancer__avatar-arm--left">
        <path class="head-dancer__avatar-skin-stroke" d="M68 88c-14 8-24 14-31 4-5-7-5-17-2-24" />
        <path class="head-dancer__avatar-sleeve" d="M69 86c-8 2-14 6-18 12" />
        <circle class="head-dancer__avatar-skin" cx="35" cy="67" r="5.5" />
      </g>
      <g class="head-dancer__avatar-limb head-dancer__avatar-arm head-dancer__avatar-arm--right">
        <path class="head-dancer__avatar-skin-stroke" d="M112 88c14 8 24 14 31 4 5-7 5-17 2-24" />
        <path class="head-dancer__avatar-sleeve" d="M111 86c8 2 14 6 18 12" />
        <circle class="head-dancer__avatar-skin" cx="145" cy="67" r="5.5" />
      </g>
      <!-- Left & Right Legs + Stylish Boots -->
      <g class="head-dancer__avatar-limb head-dancer__avatar-leg head-dancer__avatar-leg--left">
        <path class="head-dancer__avatar-skin-stroke" d="M77 153l-6 36-3 14" />
        <path class="head-dancer__avatar-boot" d="M60 198h14l2 14H55c-2-5 1-11 5-14z" />
        <path class="head-dancer__avatar-boot-trim" d="M60 198h14" />
      </g>
      <g class="head-dancer__avatar-limb head-dancer__avatar-leg head-dancer__avatar-leg--right">
        <path class="head-dancer__avatar-skin-stroke" d="M103 153l7 34 6 13" />
        <path class="head-dancer__avatar-boot" d="M106 196l15-2 7 13-19 4c-4-4-5-10-3-15z" />
        <path class="head-dancer__avatar-boot-trim" d="M106 196l15-2" />
      </g>
      <!-- Outfit: Fitted Coral Top & Pleated Cyan Skirt -->
      <path class="head-dancer__avatar-neck" d="M82 65h16v17H82z" />
      <path class="head-dancer__avatar-top" d="M69 82c6-6 36-6 42 0l5 36-26 5-26-5z" />
      <path class="head-dancer__avatar-top-highlight" d="M74 84c8-3 24-3 32 0l2 14c-11 2-25 2-36 0z" />
      <path class="head-dancer__avatar-waistband" d="M67 115h46v7H67z" />
      <path class="head-dancer__avatar-skirt" d="M67 121h46l13 34c-24 7-48 7-72 0z" />
      <path class="head-dancer__avatar-skirt-fold" d="M82 122l-6 34M98 122l6 34" />
      <!-- Head & Expressive Face -->
      <circle class="head-dancer__avatar-face" cx="90" cy="46" r="24" />
      <ellipse class="head-dancer__avatar-blush" cx="75" cy="52" rx="4.5" ry="2.4" />
      <ellipse class="head-dancer__avatar-blush" cx="105" cy="52" rx="4.5" ry="2.4" />
      <circle class="head-dancer__avatar-eye-bg" cx="80" cy="45" r="3.4" />
      <circle class="head-dancer__avatar-eye-bg" cx="100" cy="45" r="3.4" />
      <circle class="head-dancer__avatar-eye-shine" cx="81.2" cy="43.6" r="1.3" />
      <circle class="head-dancer__avatar-eye-shine" cx="101.2" cy="43.6" r="1.3" />
      <path class="head-dancer__avatar-smile" d="M84 55q6 6 12 0" />
      <!-- Bangs & Hair Highlight + Gold Hairpin -->
      <path class="head-dancer__avatar-bangs" d="M65 41c2-18 16-26 28-24 14 2 22 12 22 25-7-9-13-11-21-5-7-7-17-6-29 4z" />
      <path class="head-dancer__avatar-hair-shine" d="M76 26q14-6 26 1" />
      <rect class="head-dancer__avatar-pin" x="102" y="29" width="10" height="3.2" rx="1.6" transform="rotate(18 102 29)" />
    </g>
  </svg>
`;

export function initializeHeadDancer() {
  const screen = document.querySelector('[data-screen="head-dancer-award"]');
  const root = screen?.querySelector("[data-head-dancer]");
  if (!screen || !root) return;

  const views = [...root.querySelectorAll("[data-hd-view]")];
  const lanes = [...root.querySelectorAll("[data-lane]")];
  const panel = root.querySelector('[data-hd-view="panel"]');
  const world = root.querySelector("[data-hd-world]");
  const worldCanvas = root.querySelector("[data-hd-world-canvas]");
  const performer = root.querySelector("[data-hd-performer]");
  const revealAvatar = root.querySelector("[data-hd-reveal-avatar]");
  const startButton = root.querySelector("[data-hd-start]");
  const panelAction = root.querySelector("[data-hd-panel-action]");
  const revealNextButton = root.querySelector("[data-hd-reveal-next]");
  const dialogueNextButton = root.querySelector("[data-hd-dialogue-next]");
  const openCertificateButton = root.querySelector("[data-hd-open-certificate]");
  const downloadButton = root.querySelector("[data-hd-download]");
  const retryLoadButton = root.querySelector("[data-hd-retry-load]");
  const muteButton = root.querySelector("[data-hd-mute]");
  const assetStatus = root.querySelector("[data-hd-asset-status]");
  const certificateStatus = root.querySelector("[data-hd-certificate-status]");
  const notesByLane = lanes.map((lane) => lane.querySelector(".head-dancer__lane-notes"));
  const soundtrack = new Audio(HEAD_DANCER_MUSIC_URL);
  soundtrack.loop = true;
  soundtrack.volume = 0.55;

  performer.innerHTML = AVATAR_SVG;
  revealAvatar.innerHTML = AVATAR_SVG;

  let state = "intro";
  let score = 0;
  let combo = 0;
  let totalHits = 0;
  let totalAttempts = 0;
  let missCount = 0;
  let phaseIndex = 0;
  let dialogueIndex = 0;
  let dancePose = 0;
  let notes = [];
  let frameId = 0;
  let beatTimer = 0;
  let danceTimer = 0;
  let stateTimer = 0;
  let audioMuted = false;
  let worldLoadPromise = null;
  let completionRecord = null;
  let THREE = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let headModel = null;
  let cameraTarget = null;
  let resizeObserver = null;
  const effectTimers = new Set();

  const stats = {
    phase: root.querySelector("[data-hd-round]"),
    score: root.querySelector("[data-hd-score]"),
    combo: root.querySelector("[data-hd-combo]"),
    accuracy: root.querySelector("[data-hd-accuracy]"),
    misses: root.querySelector("[data-hd-misses]"),
    phaseTitle: root.querySelector("[data-hd-round-name]"),
    phaseSubtitle: root.querySelector("[data-hd-round-subtitle]"),
    feedback: root.querySelector("[data-hd-feedback]"),
    progress: root.querySelector("[data-hd-progress]"),
    progressBar: root.querySelector(".head-dancer__progress"),
  };

  function showView(name) {
    views.forEach((view) => {
      const visible = view.dataset.hdView === name;
      view.hidden = !visible;
      view.setAttribute("aria-hidden", String(!visible));
    });
  }

  function phaseForScore(currentScore) {
    let activeIndex = 0;
    for (let index = 1; index < PHASES.length; index += 1) {
      if (currentScore >= PHASES[index].threshold) activeIndex = index;
    }
    return activeIndex;
  }

  function updateStats() {
    const activePhase = PHASES[phaseForScore(score)];
    stats.phase.textContent = activePhase.subtitle;
    stats.score.textContent = String(score).padStart(5, "0");
    stats.combo.textContent = String(combo);
    stats.accuracy.textContent = totalAttempts
      ? `${Math.round((totalHits / totalAttempts) * 100)}%`
      : "100%";
    stats.misses.textContent = String(missCount);
    stats.progress.style.width = `${(score / SCORE_TARGET) * 100}%`;
    stats.progressBar.setAttribute("aria-valuenow", String(score));
  }

  function setFeedback(message, kind = "") {
    stats.feedback.textContent = message;
    stats.feedback.dataset.kind = kind;
    root.classList.toggle("head-dancer--perfect", kind === "perfect");
    window.clearTimeout(stats.feedbackTimer);
    stats.feedbackTimer = window.setTimeout(() => {
      stats.feedback.textContent = "";
      root.classList.remove("head-dancer--perfect");
    }, 620);
  }

  function resetLaneEffects() {
    lanes.forEach((lane) => lane.classList.remove("is-hit", "is-miss"));
  }

  function clearNotes() {
    notes.forEach((note) => note.element.remove());
    notes = [];
    notesByLane.forEach((container) => container.replaceChildren());
  }

  function stopAudio() {
    window.clearInterval(beatTimer);
    beatTimer = 0;
    soundtrack.pause();
    soundtrack.currentTime = 0;
  }

  function stopGameLoops() {
    window.cancelAnimationFrame(frameId);
    frameId = 0;
    window.clearTimeout(stats.feedbackTimer);
    window.clearTimeout(danceTimer);
    window.clearTimeout(stateTimer);
    effectTimers.forEach((timer) => window.clearTimeout(timer));
    effectTimers.clear();
    stopAudio();
  }

  function stopGame() {
    stopGameLoops();
    clearNotes();
    resetLaneEffects();
    root.classList.remove("head-dancer--playing", "head-dancer--revealing");
    state = "intro";
  }

  function startSoundtrack() {
    if (audioMuted || !screen.classList.contains("is-active")) return;

    soundtrack.play().then(() => {
      if (!audioMuted && screen.classList.contains("is-active")) {
        muteButton.textContent = "SOUND ON";
        muteButton.setAttribute("aria-pressed", "false");
      }
    }).catch((error) => {
      if (error.name === "AbortError" || audioMuted || !screen.classList.contains("is-active")) return;

      audioMuted = true;
      muteButton.setAttribute("aria-pressed", "true");
      if (error.name === "NotAllowedError") {
        muteButton.textContent = "TAP TO PLAY SOUND";
      } else {
        muteButton.textContent = "SOUND UNAVAILABLE";
        console.error("Head Dancer soundtrack could not start.", error);
      }
    });
  }

  function startAudio(bpm) {
    window.clearInterval(beatTimer);
    beatTimer = 0;
    const beatLength = 60_000 / bpm;
    const tick = () => {
      if (state !== "playing") return;
      triggerDance();
    };
    tick();
    beatTimer = window.setInterval(tick, beatLength);
    muteButton.disabled = false;
    muteButton.setAttribute("aria-pressed", String(audioMuted));
    muteButton.textContent = audioMuted ? "SOUND OFF" : "SOUND ON";
  }

  function resizeWorld() {
    if (!renderer || !camera) return;
    const bounds = root.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (state === "playing" || state === "revealing") renderer.render(scene, camera);
  }

  function setCameraPosition(position, target) {
    camera.position.copy(position);
    cameraTarget.copy(target);
    camera.lookAt(cameraTarget);
  }

  async function ensureHeadModel() {
    if (headModel) return true;
    if (worldLoadPromise) return worldLoadPromise;

    worldLoadPromise = (async () => {
      const [threeModule, loaderModule] = await Promise.all([
        import("three"),
        import("three/addons/loaders/GLTFLoader.js"),
      ]);
      if (!renderer) {
        THREE = threeModule;
        renderer = new THREE.WebGLRenderer({
          canvas: worldCanvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.35;
        renderer.setClearColor(0x000000, 0);

        scene = new THREE.Scene();
        scene.add(new THREE.HemisphereLight(0xfff0d7, 0x23304d, 2.2));
        const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
        keyLight.position.set(-2.5, 3.4, 3.6);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(0x73ddff, 2.4, 8);
        rimLight.position.set(1.7, 1.5, -1.6);
        scene.add(rimLight);

        camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
        cameraTarget = new THREE.Vector3(0, 0.78, 0);
      }
      const gltf = await new loaderModule.GLTFLoader().loadAsync(HEAD_MODEL_URL);
      const modelBounds = new THREE.Box3().setFromObject(gltf.scene);
      const modelCenter = modelBounds.getCenter(new THREE.Vector3());
      const modelSize = modelBounds.getSize(new THREE.Vector3());
      gltf.scene.position.sub(modelCenter);
      const modelGroup = new THREE.Group();
      modelGroup.add(gltf.scene);

      const platformY = modelSize.y / 2 - 0.015;
      const platform = new THREE.Mesh(
        new THREE.CylinderGeometry(0.66, 0.69, 0.075, 48),
        new THREE.MeshStandardMaterial({
          color: 0x211d46,
          emissive: 0x403270,
          emissiveIntensity: 0.65,
          metalness: 0.32,
          roughness: 0.58,
        }),
      );
      platform.position.y = platformY + 0.035;
      modelGroup.add(platform);

      const stageRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.014, 8, 64),
        new THREE.MeshBasicMaterial({ color: 0x69edee }),
      );
      stageRing.rotation.x = Math.PI / 2;
      stageRing.position.y = platformY + 0.078;
      modelGroup.add(stageRing);
      modelGroup.scale.setScalar(HEAD_MODEL_SCALE);
      scene.add(modelGroup);
      headModel = modelGroup;

      const observerConstructor = window.ResizeObserver;
      if (!resizeObserver && observerConstructor) {
        resizeObserver = new observerConstructor(resizeWorld);
        resizeObserver.observe(root);
      } else if (!observerConstructor) {
        window.addEventListener("resize", resizeWorld);
      }

      resizeWorld();
      setCameraPosition(new THREE.Vector3(0, 2.15, -1.1), new THREE.Vector3(0, platformY, 0));
      renderer.render(scene, camera);
      assetStatus.textContent = "Atharv's head stage is loaded. Reach 5,000 points to reveal it.";
      return true;
    })().catch((error) => {
      worldLoadPromise = null;
      const message = "The supplied head model could not be loaded. Check the GLB in public/assets/Head-Dancer and try again.";
      root.querySelector("[data-hd-error-message]").textContent = message;
      assetStatus.textContent = message;
      console.error("Head Dancer 3D stage failed to load.", error);
      return false;
    });

    return worldLoadPromise;
  }

  function triggerDance() {
    dancePose = (dancePose % 4) + 1;
    [performer, revealAvatar].forEach((avatar) => {
      avatar.dataset.pose = String(dancePose);
      avatar.classList.remove("is-dancing");
      void avatar.offsetWidth;
      avatar.classList.add("is-dancing");
    });
    window.clearTimeout(danceTimer);
    danceTimer = window.setTimeout(() => {
      performer.classList.remove("is-dancing");
      revealAvatar.classList.remove("is-dancing");
    }, 520);
  }

  function scheduleBatch() {
    const nextPhaseIndex = phaseForScore(score);
    const phaseChanged = nextPhaseIndex !== phaseIndex;
    phaseIndex = nextPhaseIndex;
    const phase = PHASES[phaseIndex];
    stats.phaseTitle.textContent = phase.title;
    stats.phaseSubtitle.textContent = phase.subtitle;
    stats.phase.textContent = phase.subtitle;

    if (phaseChanged) void startAudio(phase.bpm);
    const beatLength = 60_000 / phase.bpm;
    const firstHitAt = performance.now() + beatLength * 3;
    phase.pattern.forEach((entry, beatIndex) => {
      const hitAt = firstHitAt + beatIndex * beatLength;
      const lanesForBeat = Array.isArray(entry) ? entry : [entry];
      lanesForBeat.forEach((laneIndex) => {
        const element = document.createElement("span");
        element.className = "head-dancer__note";
        element.setAttribute("aria-hidden", "true");
        notesByLane[laneIndex].append(element);
        notes.push({ lane: laneIndex, hitAt, element, resolved: false });
      });
    });
  }

  function createCertificateId() {
    const suffix = window.crypto?.randomUUID
      ? window.crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`.toUpperCase();
    return `HD-${suffix}`;
  }

  function loadCompletionRecord() {
    try {
      const stored = window.localStorage.getItem(COMPLETION_KEY);
      completionRecord = stored ? JSON.parse(stored) : null;
    } catch (error) {
      completionRecord = null;
      assetStatus.textContent = "The saved certificate could not be read from this browser.";
      console.error("Head Dancer completion data could not be read.", error);
    }
    openCertificateButton.hidden = !completionRecord;
    return completionRecord;
  }

  function saveCompletionRecord() {
    if (completionRecord) return completionRecord;
    completionRecord = {
      recipient: "Ritika",
      completedAt: new Date().toISOString(),
      certificateId: createCertificateId(),
      score: SCORE_TARGET,
    };
    try {
      window.localStorage.setItem(COMPLETION_KEY, JSON.stringify(completionRecord));
      certificateStatus.textContent = "";
    } catch (error) {
      certificateStatus.textContent =
        "Certificate ready for this visit, but browser storage is unavailable; its ID may not persist after refresh.";
      console.error("Head Dancer completion data could not be saved.", error);
    }
    openCertificateButton.hidden = false;
    return completionRecord;
  }

  function renderCertificate(record) {
    const date = new Date(record.completedAt);
    root.querySelector("[data-hd-certificate-score]").textContent =
      Number(record.score).toLocaleString("en-US");
    root.querySelector("[data-hd-certificate-date]").textContent =
      new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(date);
    root.querySelector("[data-hd-certificate-id]").textContent = record.certificateId;
  }

  function wrapCanvasText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(/\s+/);
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (context.measureText(next).width > maxWidth && line) {
        context.fillText(line, x, y);
        line = word;
        y += lineHeight;
      } else {
        line = next;
      }
    }
    if (line) context.fillText(line, x, y);
  }

  function downloadCertificate() {
    const record = completionRecord || loadCompletionRecord();
    if (!record) {
      certificateStatus.textContent = "The certificate is unavailable until the 10,000-point reveal is completed.";
      return;
    }
    if (!HTMLCanvasElement.prototype.toBlob) {
      certificateStatus.textContent = "PNG export is not supported here. Use your browser's print or screenshot options to save this certificate.";
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = 1273;
    const context = canvas.getContext("2d");
    if (!context) {
      certificateStatus.textContent = "This browser could not create the certificate image.";
      return;
    }

    context.fillStyle = "#f4ecd8";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#b98c45";
    context.lineWidth = 12;
    context.strokeRect(40, 40, 1720, 1193);
    context.lineWidth = 3;
    context.strokeRect(62, 62, 1676, 1149);
    context.fillStyle = "#24334d";
    context.textAlign = "center";
    context.font = "600 28px Inter, Arial, sans-serif";
    context.fillText("RITIKA'S CHAOS CLUB PRESENTS", 900, 178);
    context.font = "500 86px Georgia, serif";
    context.fillText("CERTIFIED HEAD DANCER", 900, 310);
    context.font = "600 25px Inter, Arial, sans-serif";
    context.fillText("AWARDED TO", 900, 420);
    context.fillStyle = "#111a2b";
    context.font = "500 76px Georgia, serif";
    context.fillText("RITIKA", 900, 515);
    context.fillStyle = "#24334d";
    context.font = "28px Inter, Arial, sans-serif";
    wrapCanvasText(
      context,
      "For exceptional rhythm, outstanding dance skills, and the extraordinary ability to turn someone's head into a dance stage.",
      900,
      625,
      1200,
      42,
    );
    context.font = "600 28px Inter, Arial, sans-serif";
    context.fillText(`FINAL SCORE: ${Number(record.score).toLocaleString("en-US")}`, 900, 810);
    context.font = "24px Inter, Arial, sans-serif";
    context.fillText(
      new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date(record.completedAt)),
      900,
      878,
    );
    context.fillText(`CERTIFICATE ID: ${record.certificateId}`, 900, 930);
    context.fillStyle = "#8b3c3b";
    context.font = "600 19px Inter, Arial, sans-serif";
    context.fillText("FICTIONAL GAME AWARD — NOT A DANCE LICENSE OR LEGAL QUALIFICATION.", 900, 1128);

    canvas.toBlob((blob) => {
      if (!blob) {
        certificateStatus.textContent = "The browser could not encode the certificate PNG.";
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Ritika_Certified_Head_Dancer.png";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
      certificateStatus.textContent =
        "PNG download requested. If your mobile browser blocks it, use its share or save-image menu.";
    }, "image/png");
  }

  function showCertificate() {
    const record = saveCompletionRecord();
    renderCertificate(record);
    state = "certificate";
    root.classList.add("head-dancer--revealing");
    showView("certificate");
  }

  function showDialogue() {
    dialogueIndex = 0;
    root.querySelector("[data-hd-dialogue-line]").textContent = DIALOGUE[dialogueIndex];
    dialogueNextButton.textContent = "CONTINUE";
    state = "dialogue";
    showView("dialogue");
  }

  function advanceDialogue() {
    dialogueIndex += 1;
    if (dialogueIndex >= DIALOGUE.length) {
      showCertificate();
      return;
    }
    root.querySelector("[data-hd-dialogue-line]").textContent = DIALOGUE[dialogueIndex];
    if (dialogueIndex === DIALOGUE.length - 1) {
      dialogueNextButton.textContent = "CLAIM CERTIFICATE";
    }
  }

  function startReveal() {
    if (!headModel || !camera || !THREE) {
      state = "asset-error";
      root.querySelector("[data-hd-error-message]").textContent =
        "The 10,000-point score was reached, but the 3D head scene is not ready. Retry loading the supplied model to see the reveal.";
      showView("asset-error");
      return;
    }
    state = "revealing";
    stopGameLoops();
    clearNotes();
    root.classList.remove("head-dancer--playing");
    root.classList.add("head-dancer--revealing");
    showView("reveal");
    const startPosition = camera.position.clone();
    const startTarget = cameraTarget.clone();
    const endPosition = new THREE.Vector3(0, 0.08, 3.65);
    const endTarget = new THREE.Vector3(0, -0.02, 0);
    const startTime = performance.now();
    const duration = 3_500;

    function zoomFrame(now) {
      if (state !== "revealing") return;
      const linear = Math.min(1, (now - startTime) / duration);
      const eased = 1 - (1 - linear) ** 3;
      camera.position.lerpVectors(startPosition, endPosition, eased);
      cameraTarget.lerpVectors(startTarget, endTarget, eased);
      camera.lookAt(cameraTarget);
      renderer.render(scene, camera);
      if (linear < 1) {
        frameId = window.requestAnimationFrame(zoomFrame);
      } else {
        frameId = 0;
        triggerDance();
        stateTimer = window.setTimeout(showDialogue, 1_100);
      }
    }

    frameId = window.requestAnimationFrame(zoomFrame);
  }

  function finishGame() {
    if (state !== "playing") return;
    state = "complete";
    stopGameLoops();
    startReveal();
  }

  function registerMiss(laneIndex, message = "MISS") {
    if (state !== "playing") return;
    missCount += 1;
    totalAttempts += 1;
    combo = 0;
    lanes[laneIndex]?.classList.add("is-miss");
    setFeedback(message, "miss");
    updateStats();
    const timer = window.setTimeout(() => {
      effectTimers.delete(timer);
      lanes[laneIndex]?.classList.remove("is-miss");
    }, 220);
    effectTimers.add(timer);
  }

  function resolveNote(note, difference) {
    if (note.resolved || state !== "playing") return;
    note.resolved = true;
    note.element.remove();
    totalHits += 1;
    totalAttempts += 1;
    combo += 1;
    score = Math.min(SCORE_TARGET, score + POINTS_PER_BLOCK);
    lanes[note.lane].classList.add("is-hit");
    const timer = window.setTimeout(() => {
      effectTimers.delete(timer);
      lanes[note.lane]?.classList.remove("is-hit");
    }, 180);
    effectTimers.add(timer);
    triggerDance();
    const perfect = Math.abs(difference) <= PERFECT_WINDOW_MS;
    setFeedback(perfect ? "+100 PERFECT!" : "+100", perfect ? "perfect" : "hit");
    updateStats();
    if (score >= SCORE_TARGET) finishGame();
  }

  function pressLane(laneIndex) {
    if (state !== "playing") return;
    const now = performance.now();
    const matchingNotes = notes
      .filter((note) => !note.resolved && note.lane === laneIndex)
      .sort((left, right) => Math.abs(left.hitAt - now) - Math.abs(right.hitAt - now));
    const closest = matchingNotes[0];
    if (!closest || Math.abs(closest.hitAt - now) > HIT_WINDOW_MS) {
      registerMiss(laneIndex, closest && closest.hitAt > now ? "TOO EARLY" : "WRONG LANE");
      return;
    }
    resolveNote(closest, closest.hitAt - now);
  }

  function animate() {
    if (state !== "playing") return;
    const now = performance.now();
    for (const note of notes) {
      if (note.resolved) continue;
      const remaining = note.hitAt - now;
      if (remaining < -HIT_WINDOW_MS) {
        note.resolved = true;
        note.element.remove();
        missCount += 1;
        totalAttempts += 1;
        combo = 0;
        setFeedback("MISSED!", "miss");
        lanes[note.lane].classList.add("is-miss");
        const timer = window.setTimeout(() => {
          effectTimers.delete(timer);
          lanes[note.lane]?.classList.remove("is-miss");
        }, 220);
        effectTimers.add(timer);
        updateStats();
      } else if (remaining <= NOTE_TRAVEL_MS) {
        const progress = 1 - Math.max(0, remaining) / NOTE_TRAVEL_MS;
        note.element.style.top = `${Math.max(0, 75 * progress)}%`;
      }
    }

    if (score >= SCORE_TARGET) {
      finishGame();
      return;
    }
    if (notes.every((note) => note.resolved)) {
      notes = [];
      scheduleBatch();
    }
    renderer.render(scene, camera);
    frameId = window.requestAnimationFrame(animate);
  }

  async function startGame() {
    state = "loading";
    panelAction.disabled = true;
    assetStatus.textContent = "Loading the supplied 3D head stage...";
    startSoundtrack();
    const ready = await ensureHeadModel();
    panelAction.disabled = false;
    if (!ready) {
      stopAudio();
      state = "asset-error";
      showView("asset-error");
      return;
    }
    score = 0;
    combo = 0;
    totalHits = 0;
    totalAttempts = 0;
    missCount = 0;
    phaseIndex = 0;
    clearNotes();
    resetLaneEffects();
    updateStats();
    state = "playing";
    root.classList.remove("head-dancer--revealing");
    root.classList.add("head-dancer--playing");
    setCameraPosition(new THREE.Vector3(0, 2.15, -1.1), new THREE.Vector3(0, 0.88, 0));
    showView("game");
    scheduleBatch();
    await startAudio(PHASES[0].bpm);
    if (state === "playing") frameId = window.requestAnimationFrame(animate);
  }

  function openTutorial() {
    state = "tutorial";
    panel.querySelector("[data-hd-panel-kicker]").textContent = "FIRST, THE BASICS";
    panel.querySelector("[data-hd-panel-title]").textContent = "TUTORIAL";
    panel.querySelector("[data-hd-panel-copy]").textContent =
      "Hit a lane when its glowing block reaches the gold line. D, F, J, K match the lanes; tapping or clicking works too. Every block is 100 points. Reach 5,000 to reveal the stage.";
    panelAction.textContent = "LET'S GO";
    panelAction.disabled = false;
    showView("panel");
    void ensureHeadModel();
  }

  function resetGame() {
    stopGame();
    score = 0;
    combo = 0;
    totalHits = 0;
    totalAttempts = 0;
    missCount = 0;
    phaseIndex = 0;
    updateStats();
    showView("intro");
  }

  function handlePanelAction() {
    void startGame();
  }

  function retryModelLoad() {
    worldLoadPromise = null;
    state = "tutorial";
    showView("panel");
    void ensureHeadModel();
  }

  function handleKeydown(event) {
    if (!screen.classList.contains("is-active") || event.repeat) return;
    const laneIndex = KEY_TO_LANE.get(event.key.toLowerCase());
    if (laneIndex === undefined || state !== "playing") return;
    event.preventDefault();
    pressLane(laneIndex);
  }

  startButton.addEventListener("click", openTutorial);
  panelAction.addEventListener("click", handlePanelAction);
  root.querySelector("[data-hd-replay]").addEventListener("click", resetGame);
  revealNextButton.addEventListener("click", showDialogue);
  dialogueNextButton.addEventListener("click", advanceDialogue);
  openCertificateButton.addEventListener("click", () => {
    if (!completionRecord) loadCompletionRecord();
    if (!completionRecord) return;
    renderCertificate(completionRecord);
    state = "certificate";
    root.classList.add("head-dancer--revealing");
    showView("certificate");
  });
  downloadButton.addEventListener("click", downloadCertificate);
  retryLoadButton.addEventListener("click", retryModelLoad);
  muteButton.addEventListener("click", () => {
    audioMuted = !audioMuted;
    if (audioMuted) soundtrack.pause();
    else startSoundtrack();
    muteButton.setAttribute("aria-pressed", String(audioMuted));
    muteButton.textContent = audioMuted ? "SOUND OFF" : "SOUND ON";
  });
  lanes.forEach((lane) => {
    lane.addEventListener("click", () => pressLane(Number(lane.dataset.lane)));
  });

  const routeObserver = new MutationObserver(() => {
    if (screen.classList.contains("is-active")) {
      window.addEventListener("keydown", handleKeydown);
      loadCompletionRecord();
    } else {
      window.removeEventListener("keydown", handleKeydown);
      if (state !== "intro") {
        stopGame();
        showView("intro");
      }
    }
  });
  routeObserver.observe(screen, { attributes: true, attributeFilter: ["class"] });
  if (screen.classList.contains("is-active")) window.addEventListener("keydown", handleKeydown);
  loadCompletionRecord();
}
