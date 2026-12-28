import { addOrientationListeners, isLandscapeOrientation } from "./orientation-gate.js";
import {
  ATHARV_HEAD_ANCHORS,
  BACKGROUND_DRAG_SOURCES,
  BLENDER_ASSETS,
  CUTTING_BOARD_STEPS,
  FACE_EXPRESSIONS,
  INGREDIENTS,
  KITCHEN_BACKGROUNDS,
  SPICE_BOX_HOTSPOTS,
  SPICE_ITEMS,
  SPICE_TRAY_MAIN,
  SPICE_TRAY_SLOTS,
  getAllKitchenAssetUrls,
} from "./cooking-survival-assets.js";

const SCENE_WELCOME_LINES = [
  { text: "Welcome to Food Republic, Chef Ritu!", expression: "happy" },
  { text: "Today, I'm going to teach you how to make authentic Shahi Paneer.", expression: "normal" },
  { text: "Don't worry. Even you should be able to manage this. Probably.", expression: "whink" },
];

const FINAL_COOKING_STEPS = [
  {
    id: "tomato-ginger",
    label: "Tomato Puree & Ginger-Garlic",
    icon: INGREDIENTS.tomatoGrinded,
    sourceKey: "tomatoGinger",
    bgKey: "tomatoGingerPan",
    expression: "normal",
    line: "Sauté the tomato puree with ginger-garlic paste until rich and aromatic.",
  },
  {
    id: "spices-cream-kaju",
    label: "Spices, Cashew Paste & Cream",
    icon: INGREDIENTS.cream,
    sourceKey: "spicesCream",
    bgKey: "gravyPan",
    expression: "happy",
    line: "Now stir in your Shahi spices, creamy kaju paste, and fresh cream!",
  },
  {
    id: "paneer",
    label: "Prepared Paneer Cubes",
    icon: INGREDIENTS.cutPaneer,
    sourceKey: "finalPaneer",
    bgKey: "paneerPan",
    expression: "delicous",
    line: "Gently fold in the soft paneer cubes without breaking them.",
  },
  {
    id: "methi",
    label: "Kasuri Methi (Finish!)",
    icon: INGREDIENTS.methi,
    sourceKey: "finalMethi",
    bgKey: "methiPan",
    expression: "happy",
    line: "Excellent! Everything looks ready. Finally, Ritu, you might actually become a chef.",
  },
];

// Dropzone coordinates (in % of the 16:9 stage) matching the pan/board/blender in each background
const DROPZONES = {
  mainPan: { left: "24%", top: "55%", width: "22%", height: "26%", label: "DROP IN PAN" },
  finalPan: { left: "40%", top: "64%", width: "21%", height: "24%", label: "DROP IN PAN" },
  cuttingBoard: { left: "21%", top: "21%", width: "56%", height: "62%", label: "DROP ON BOARD" },
  blender: { left: "38%", top: "14%", width: "24%", height: "54%", label: "DROP IN BLENDER" },
};

let preloadPromise = null;
const cachedImages = new Map();

function preloadKitchenAssets() {
  if (!preloadPromise) {
    const urls = [...new Set(getAllKitchenAssetUrls())];
    preloadPromise = Promise.all(
      urls.map(
        (url) =>
          new Promise((resolve) => {
            if (cachedImages.has(url)) {
              resolve(cachedImages.get(url));
              return;
            }
            const img = new Image();
            img.onload = () => {
              cachedImages.set(url, img);
              resolve(img);
            };
            img.onerror = () => resolve(null);
            img.src = url;
          }),
      ),
    );
  }
  return preloadPromise;
}

export function initializeCookingSurvival() {
  const screen = document.querySelector('[data-screen="cooking-survival"]');
  const root = screen?.querySelector("[data-cooking-survival]");
  if (!screen || !root) return;

  const gate = root.querySelector("[data-cs-gate]");
  const sim = root.querySelector("[data-cs-sim]");
  const manualRotateBtn = root.querySelector("[data-cs-manual-rotate]");

  const sceneLabel = root.querySelector("[data-cs-scene-label]");
  const bgImg = root.querySelector("[data-cs-bg]");
  const faceImg = root.querySelector("[data-cs-face]");
  const faceLayer = root.querySelector("[data-cs-face-layer]");
  const dropzoneEl = root.querySelector("[data-cs-dropzone]");
  const dropzoneLabel = root.querySelector("[data-cs-dropzone-label]");
  const sourceHotspotEl = root.querySelector("[data-cs-source-hotspot]");
  const sourceLabelEl = root.querySelector("[data-cs-source-label]");
  const spiceOverlayEl = root.querySelector("[data-cs-spice-overlay]");
  const cuttingOverlay = root.querySelector("[data-cs-cutting-overlay]");
  const blenderOverlay = root.querySelector("[data-cs-blender-overlay]");
  const dialogueBox = root.querySelector("[data-cs-dialogue]");
  const speakerEl = root.querySelector("[data-cs-speaker]");
  const dialogueTextEl = root.querySelector("[data-cs-dialogue-text]");
  const controlsEl = root.querySelector("[data-cs-controls]");
  const prepTrayEl = root.querySelector("[data-cs-prep-tray]");
  const endingModal = root.querySelector("[data-cs-ending]");
  const ambulanceBanner = root.querySelector("[data-cs-ambulance]");
  const restartBtn = root.querySelector("[data-cs-restart]");

  const REQUIRED_SPICE_IDS = SPICE_ITEMS.filter((s) => s.required).map((s) => s.id);

  // Centralized gameplay state
  const state = {
    scene: 1,
    dialogueIndex: 0,
    expression: "happy",
    butterAdded: false,
    cuttingIndex: 0,
    cuttingPlaced: false,
    cuttingDone: false,
    preparedIngredients: [],
    blenderAdded: false,
    blended: false,
    selectedSpices: new Set(),
    spiceTipShown: false,
    cookingStep: 0,
    completed: false,
  };

  let animTimer = 0;
  let cleanupOrientation = null;
  let activeDragGhost = null;
  let activeDropHandler = null;
  let activeDragIcon = "";
  let activeKeyHandler = null;

  function clearDragGhost() {
    activeDragGhost?.remove();
    activeDragGhost = null;
    dropzoneEl.classList.remove("is-hover");
  }

  function showDropzone(config) {
    if (!config) {
      dropzoneEl.hidden = true;
      return;
    }
    dropzoneEl.hidden = false;
    dropzoneEl.style.left = config.left;
    dropzoneEl.style.top = config.top;
    dropzoneEl.style.width = config.width;
    dropzoneEl.style.height = config.height;
    dropzoneLabel.textContent = config.label;
  }

  function showSourceHotspot(sourceConfig, iconSrc, onDropped) {
    if (!sourceConfig) {
      sourceHotspotEl.hidden = true;
      activeDropHandler = null;
      activeDragIcon = "";
      return;
    }
    sourceHotspotEl.hidden = false;
    sourceHotspotEl.style.left = sourceConfig.left;
    sourceHotspotEl.style.top = sourceConfig.top;
    sourceHotspotEl.style.width = sourceConfig.width;
    sourceHotspotEl.style.height = sourceConfig.height;
    sourceLabelEl.textContent = sourceConfig.label;
    activeDropHandler = onDropped;
    activeDragIcon = iconSrc;
  }

  sourceHotspotEl.addEventListener("pointerdown", (event) => {
    if (!activeDropHandler || (event.button && event.button !== 0)) return;
    event.preventDefault();
    clearDragGhost();

    const startX = event.clientX;
    const startY = event.clientY;
    let moved = false;
    const dropCallback = activeDropHandler;

    const ghost = document.createElement("div");
    ghost.className = "cs-drag-ghost";
    ghost.innerHTML = `<img src="${activeDragIcon}" alt="" draggable="false" />`;
    ghost.style.left = `${startX}px`;
    ghost.style.top = `${startY}px`;
    document.body.append(ghost);
    activeDragGhost = ghost;

    const isOverDropzone = (clientX, clientY) => {
      if (dropzoneEl.hidden) return false;
      const rect = dropzoneEl.getBoundingClientRect();
      const pad = 20;
      return (
        clientX >= rect.left - pad &&
        clientX <= rect.right + pad &&
        clientY >= rect.top - pad &&
        clientY <= rect.bottom + pad
      );
    };

    const onMove = (moveEvent) => {
      if (Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) > 8) moved = true;
      ghost.style.left = `${moveEvent.clientX}px`;
      ghost.style.top = `${moveEvent.clientY}px`;
      dropzoneEl.classList.toggle("is-hover", isOverDropzone(moveEvent.clientX, moveEvent.clientY));
    };

    const onUp = (upEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);

      const hit = isOverDropzone(upEvent.clientX, upEvent.clientY);
      clearDragGhost();

      if (hit || !moved) {
        dropCallback();
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  });

  activeKeyHandler = (e) => {
    if (activeDropHandler && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      activeDropHandler();
    }
  };
  sourceHotspotEl.addEventListener("keydown", activeKeyHandler);

  function setCharacterExpression(expressionKey) {
    const src = FACE_EXPRESSIONS[expressionKey] || FACE_EXPRESSIONS.normal;
    state.expression = expressionKey;
    faceImg.src = src;
  }

  function setMainBackground(bgKey) {
    const url = KITCHEN_BACKGROUNDS[bgKey];
    if (!url) return;
    bgImg.src = url;
    const anchor = ATHARV_HEAD_ANCHORS[bgKey] || ATHARV_HEAD_ANCHORS.emptyPan;
    faceLayer.hidden = false;
    faceLayer.style.left = `${anchor.left}%`;
    faceLayer.style.top = `${anchor.top}%`;
    faceLayer.style.width = `${anchor.width}%`;
  }

  function setStationBackground(url) {
    bgImg.src = url;
    faceLayer.hidden = true;
  }

  function setDialogue(speaker, text, expressionKey = null) {
    speakerEl.textContent = speaker;
    dialogueTextEl.textContent = text;
    dialogueBox.hidden = !text;
    if (expressionKey) setCharacterExpression(expressionKey);
  }

  function renderPrepTray() {
    if (!state.preparedIngredients.length) {
      prepTrayEl.hidden = true;
      prepTrayEl.innerHTML = "";
      return;
    }
    prepTrayEl.hidden = false;
    prepTrayEl.innerHTML = state.preparedIngredients
      .map(
        (item) =>
          `<span class="cs-prep-chip"><img src="${item.icon}" alt="" draggable="false" />${item.label}</span>`,
      )
      .join("");
  }

  function setDialoguePosition(posClass) {
    dialogueBox.classList.remove("pos-shelf", "pos-right-panel", "pos-tray-right", "pos-spice-top");
    if (posClass) dialogueBox.classList.add(posClass);
  }

  function renderScene() {
    window.clearTimeout(animTimer);
    clearDragGhost();
    cuttingOverlay.classList.remove("is-chopping");
    blenderOverlay.classList.remove("is-blending");
    endingModal.hidden = true;
    ambulanceBanner.hidden = true;
    controlsEl.hidden = false;
    spiceOverlayEl.hidden = true;
    spiceOverlayEl.replaceChildren();
    setDialoguePosition("");
    showDropzone(null);
    showSourceHotspot(null);
    renderPrepTray();

    if (state.scene === 1) renderScene01();
    else if (state.scene === 2) renderScene02();
    else if (state.scene === 3) renderScene03();
    else if (state.scene === 4) renderScene04();
    else if (state.scene === 5) renderScene05();
    else if (state.scene === 6) renderScene06();
    else if (state.scene === 7) renderScene07();
  }

  // Scene 01 — Welcome to the Kitchen
  function renderScene01() {
    sceneLabel.textContent = "SCENE 01 / 07 · WELCOME";
    setMainBackground("emptyPan");
    setDialoguePosition("pos-shelf");
    const entry = SCENE_WELCOME_LINES[state.dialogueIndex];
    setDialogue("CHEF ATHARV → TRAINEE RITIKA", entry.text, entry.expression);

    const isLast = state.dialogueIndex >= SCENE_WELCOME_LINES.length - 1;
    controlsEl.innerHTML = `
      <button type="button" class="cs-btn cs-btn--primary" data-cs-next-line>
        ${isLast ? "START COOKING →" : "NEXT →"}
      </button>
    `;
    controlsEl.querySelector("[data-cs-next-line]").addEventListener("click", () => {
      if (state.dialogueIndex < SCENE_WELCOME_LINES.length - 1) {
        state.dialogueIndex += 1;
        renderScene();
      } else {
        state.scene = 2;
        renderScene();
      }
    });
  }

  // Scene 02 — Butter Time (Drag butter from right-hand INGREDIENTS panel into the pan)
  function renderScene02() {
    sceneLabel.textContent = "SCENE 02 / 07 · BUTTER TIME";
    if (!state.butterAdded) {
      setMainBackground("emptyPan");
      setDialoguePosition("pos-shelf");
      showDropzone(DROPZONES.mainPan);
      setDialogue(
        "CHEF ATHARV",
        "First, grab Butter & Ghee from the Ingredients shelf on the right and drop it into the pan!",
        "normal",
      );
      controlsEl.hidden = true;
      showSourceHotspot(BACKGROUND_DRAG_SOURCES.butter, INGREDIENTS.butter, () => {
        state.butterAdded = true;
        if (!state.preparedIngredients.some((i) => i.id === "butter")) {
          state.preparedIngredients.push({ id: "butter", label: "Butter", icon: INGREDIENTS.butter });
        }
        renderScene();
      });
    } else {
      setMainBackground("butterPan");
      setDialoguePosition("pos-right-panel");
      setDialogue(
        "CHEF ATHARV",
        "Sizzling golden butter! Now head over to the cutting board.",
        "happy",
      );
      controlsEl.innerHTML = `
        <button type="button" class="cs-btn cs-btn--primary" data-cs-go-cut>
          GO TO CUTTING STATION →
        </button>
      `;
      controlsEl.querySelector("[data-cs-go-cut]").addEventListener("click", () => {
        state.scene = 3;
        renderScene();
      });
    }
  }

  // Scene 03 — Cutting Station (Drag each ingredient onto cutting board, then CUT)
  function renderScene03() {
    const step = CUTTING_BOARD_STEPS[state.cuttingIndex];
    sceneLabel.textContent = `SCENE 03 / 07 · CUTTING (${state.cuttingIndex + 1}/${CUTTING_BOARD_STEPS.length}: ${step.label.toUpperCase()})`;
    setDialoguePosition("pos-tray-right");

    if (!state.cuttingPlaced) {
      setStationBackground(step.emptyBoard);
      showDropzone(DROPZONES.cuttingBoard);
      setDialogue(
        "CHEF ATHARV",
        `Grab the ${step.label.toLowerCase()} from the tray and drop them onto the cutting board!`,
      );
      controlsEl.hidden = true;
      showSourceHotspot(BACKGROUND_DRAG_SOURCES[step.id], step.uncutItem, () => {
        state.cuttingPlaced = true;
        renderScene();
      });
    } else if (!state.cuttingDone) {
      setStationBackground(step.boardUncut);
      setDialogue("CHEF ATHARV", `Now chop the ${step.label.toLowerCase()} carefully! Watch your fingers.`);
      controlsEl.innerHTML = `
        <button type="button" class="cs-btn cs-btn--primary" data-cs-cut>
          🔪 CUT ${step.label.toUpperCase()}
        </button>
      `;
      controlsEl.querySelector("[data-cs-cut]").addEventListener("click", (e) => {
        e.currentTarget.disabled = true;
        cuttingOverlay.classList.add("is-chopping");
        animTimer = window.setTimeout(() => {
          state.cuttingDone = true;
          if (!state.preparedIngredients.some((i) => i.id === step.id)) {
            state.preparedIngredients.push({
              id: step.id,
              label: step.label,
              icon: step.preparedIcon,
            });
          }
          renderScene();
        }, 420);
      });
    } else {
      setStationBackground(step.boardCut);
      setDialogue("CHEF ATHARV", `Nice! ${step.label} chopped cleanly.`);
      const hasMore = state.cuttingIndex < CUTTING_BOARD_STEPS.length - 1;
      controlsEl.innerHTML = `
        <button type="button" class="cs-btn cs-btn--primary" data-cs-next-cut>
          ${hasMore ? "NEXT INGREDIENT →" : "GO TO BLENDER STATION →"}
        </button>
      `;
      controlsEl.querySelector("[data-cs-next-cut]").addEventListener("click", () => {
        if (hasMore) {
          state.cuttingIndex += 1;
          state.cuttingPlaced = false;
          state.cuttingDone = false;
          renderScene();
        } else {
          state.scene = 4;
          renderScene();
        }
      });
    }
  }

  // Scene 04 — Blender Station (Drag tomatoes into blender, then BLEND)
  function renderScene04() {
    sceneLabel.textContent = "SCENE 04 / 07 · BLENDER STATION";
    setDialoguePosition("pos-tray-right");
    if (!state.blenderAdded) {
      setStationBackground(BLENDER_ASSETS.empty);
      showDropzone(DROPZONES.blender);
      setDialogue(
        "CHEF ATHARV",
        "Now we need our tomato base. Drag the tomatoes from the bowl into the blender!",
      );
      controlsEl.hidden = true;
      showSourceHotspot(BACKGROUND_DRAG_SOURCES.blenderTomato, INGREDIENTS.tomato, () => {
        state.blenderAdded = true;
        renderScene();
      });
    } else if (!state.blended) {
      setStationBackground(BLENDER_ASSETS.withTomatoes);
      setDialogue("CHEF ATHARV", "Lid is on! Hit BLEND to make smooth Shahi tomato puree.");
      controlsEl.innerHTML = `
        <button type="button" class="cs-btn cs-btn--primary" data-cs-blend>
          ⚡ BLEND TOMATOES
        </button>
      `;
      controlsEl.querySelector("[data-cs-blend]").addEventListener("click", (e) => {
        e.currentTarget.disabled = true;
        blenderOverlay.classList.add("is-blending");
        animTimer = window.setTimeout(() => {
          state.blended = true;
          renderScene();
        }, 750);
      });
    } else {
      setStationBackground(BLENDER_ASSETS.empty);
      setDialogue("CHEF ATHARV", "Silky smooth tomato puree ready! Next: the Spice Challenge.");
      controlsEl.innerHTML = `
        <div class="cs-puree-row">
          <div class="cs-puree-badge">
            <img src="${BLENDER_ASSETS.puree}" alt="Prepared tomato puree" draggable="false" />
            <span>Tomato Puree Ready!</span>
          </div>
          <button type="button" class="cs-btn cs-btn--primary" data-cs-go-spices>
            GO TO SPICE CHALLENGE →
          </button>
        </div>
      `;
      controlsEl.querySelector("[data-cs-go-spices]").addEventListener("click", () => {
        state.scene = 5;
        renderScene();
      });
    }
  }

  // Scene 05 — Spice Challenge (Direct hotspots on circular spice box + tray bowls on right)
  function renderScene05() {
    sceneLabel.textContent = "SCENE 05 / 07 · SPICE CHALLENGE";
    setStationBackground(SPICE_TRAY_MAIN);
    setDialoguePosition("pos-spice-top");

    if (!state.spiceTipShown) {
      setDialogue(
        "CHEF ATHARV",
        "Spices! Tap Haldi, Red Chilli, Garam Masala, Green Cardamom, Cinnamon & Kasuri Methi from the spice box. NO Whole Cloves!",
      );
      controlsEl.innerHTML = `
        <button type="button" class="cs-btn cs-btn--primary" data-cs-start-spices>
          PICK SHAHI PANEER SPICES →
        </button>
      `;
      controlsEl.querySelector("[data-cs-start-spices]").addEventListener("click", () => {
        state.spiceTipShown = true;
        renderScene();
      });
      return;
    }

    const pickedList = [...state.selectedSpices];
    const pickedCount = pickedList.length;
    const allPicked = pickedCount === REQUIRED_SPICE_IDS.length;
    setDialogue(
      "CHEF ATHARV",
      allPicked
        ? "All 6 Shahi Paneer spices added to the tray! Click CONFIRM SELECTION."
        : `Tap the 6 Shahi Paneer spices in the spice box (${pickedCount} / ${REQUIRED_SPICE_IDS.length}). Avoid Whole Cloves!`,
    );

    controlsEl.hidden = true;
    spiceOverlayEl.hidden = false;
    spiceOverlayEl.replaceChildren();

    // Render clickable hotspots directly over the 7 spice bowls in the circular spice box
    SPICE_ITEMS.forEach((spice) => {
      const box = SPICE_BOX_HOTSPOTS[spice.id];
      if (!box) return;
      const isSelected = state.selectedSpices.has(spice.id);
      const spot = document.createElement("button");
      spot.type = "button";
      spot.className = `cs-spice-hotspot${isSelected ? " is-selected" : ""}`;
      spot.style.left = box.left;
      spot.style.top = box.top;
      spot.style.width = box.width;
      spot.style.height = box.height;
      spot.innerHTML = `<span>${spice.label.replace(" (Too Strong!)", "")}</span>`;
      spot.addEventListener("click", () => {
        if (!spice.required) {
          spot.classList.add("is-wrong");
          spiceOverlayEl.hidden = true;
          controlsEl.hidden = false;
          setMainBackground("butterPan");
          setDialoguePosition("pos-right-panel");
          setDialogue(
            "CHEF ATHARV (ANGRY!)",
            "RITU! WHAT ARE YOU DOING?! THAT IS NOT WHAT I TOLD YOU!",
            "angery",
          );
          controlsEl.innerHTML = `
            <button type="button" class="cs-btn cs-btn--primary" data-cs-retry-spice>
              SORRY CHEF — TRY AGAIN ↺
            </button>
          `;
          controlsEl.querySelector("[data-cs-retry-spice]").addEventListener("click", () => {
            renderScene();
          });
          return;
        }
        if (isSelected) state.selectedSpices.delete(spice.id);
        else state.selectedSpices.add(spice.id);
        renderScene();
      });
      spiceOverlayEl.append(spot);
    });

    // Render selected spice icons inside the wooden tray bowls on the right
    pickedList.forEach((spiceId, idx) => {
      const spice = SPICE_ITEMS.find((s) => s.id === spiceId);
      const slot = SPICE_TRAY_SLOTS[idx];
      if (!spice || !slot) return;
      const badge = document.createElement("div");
      badge.className = "cs-tray-spice";
      badge.style.left = slot.left;
      badge.style.top = slot.top;
      badge.innerHTML = `<img src="${spice.icon}" alt="${spice.label}" draggable="false" />`;
      spiceOverlayEl.append(badge);
    });

    // Overlay CONFIRM SELECTION button directly over the background CONFIRM SELECTION button
    if (allPicked) {
      const confirmBtn = document.createElement("button");
      confirmBtn.type = "button";
      confirmBtn.className = "cs-spice-confirm";
      confirmBtn.textContent = "CONFIRM & COOK →";
      confirmBtn.addEventListener("click", () => {
        state.scene = 6;
        renderScene();
      });
      spiceOverlayEl.append(confirmBtn);
    }
  }

  // Scene 06 — Final Cooking (Drag each prepared ingredient into the pan in order)
  function renderScene06() {
    sceneLabel.textContent = `SCENE 06 / 07 · FINAL COOKING (${state.cookingStep}/${FINAL_COOKING_STEPS.length})`;
    setDialoguePosition("pos-right-panel");

    if (state.cookingStep === 0) {
      setMainBackground("onionPan");
      setDialogue(
        "CHEF ATHARV",
        "Back to the pan! Drag each prepared ingredient into the pan in order.",
        "normal",
      );
    } else {
      const doneStep = FINAL_COOKING_STEPS[state.cookingStep - 1];
      setMainBackground(doneStep.bgKey);
      setDialogue("CHEF ATHARV", doneStep.line, doneStep.expression);
    }

    if (state.cookingStep < FINAL_COOKING_STEPS.length) {
      const nextStep = FINAL_COOKING_STEPS[state.cookingStep];
      showDropzone(DROPZONES.finalPan);
      controlsEl.hidden = true;
      showSourceHotspot(BACKGROUND_DRAG_SOURCES[nextStep.sourceKey], nextStep.icon, () => {
        state.cookingStep += 1;
        renderScene();
      });
    } else {
      controlsEl.innerHTML = `
        <button type="button" class="cs-btn cs-btn--primary" data-cs-serve-senior>
          SERVE TO SENIOR CHEF →
        </button>
      `;
      controlsEl.querySelector("[data-cs-serve-senior]").addEventListener("click", () => {
        state.scene = 7;
        renderScene();
      });
    }
  }

  // Scene 07 — Taste Test and Ambulance Ending
  function renderScene07() {
    sceneLabel.textContent = "SCENE 07 / 07 · TASTE TEST";
    setMainBackground("methiPan");
    setDialoguePosition("pos-right-panel");
    setDialogue("SENIOR CHEF", "Hmm... let me taste Ritika's Shahi Paneer...", "normal");
    controlsEl.innerHTML = `
      <button type="button" class="cs-btn cs-btn--primary" data-cs-taste>
        WATCH SENIOR CHEF TASTE →
      </button>
    `;

    controlsEl.querySelector("[data-cs-taste]").addEventListener("click", (e) => {
      e.currentTarget.disabled = true;
      setDialogue("SENIOR CHEF", "Wait... *chews slowly* ...", "shocked");

      animTimer = window.setTimeout(() => {
        setDialogue("SENIOR CHEF", "What exactly have you made?! CALL AN AMBULANCE!", "shocked");
        ambulanceBanner.hidden = false;

        animTimer = window.setTimeout(() => {
          setDialogue(
            "CHEF ATHARV",
            "Well... at least you followed the instructions.",
            "whink",
          );

          animTimer = window.setTimeout(() => {
            state.completed = true;
            ambulanceBanner.hidden = true;
            endingModal.hidden = false;
          }, 1600);
        }, 1800);
      }, 950);
    });
  }

  function resetGame() {
    window.clearTimeout(animTimer);
    clearDragGhost();
    state.scene = 1;
    state.dialogueIndex = 0;
    state.expression = "happy";
    state.butterAdded = false;
    state.cuttingIndex = 0;
    state.cuttingPlaced = false;
    state.cuttingDone = false;
    state.preparedIngredients = [];
    state.blenderAdded = false;
    state.blended = false;
    state.selectedSpices = new Set();
    state.spiceTipShown = false;
    state.cookingStep = 0;
    state.completed = false;
    renderScene();
  }

  restartBtn.addEventListener("click", resetGame);

  function updateOrientation(isLandscape) {
    if (!screen.classList.contains("is-active")) return;
    if (isLandscape) {
      gate.hidden = true;
      sim.hidden = false;
    } else {
      gate.hidden = false;
      sim.hidden = true;
    }
  }

  manualRotateBtn.addEventListener("click", () => {
    gate.hidden = true;
    sim.hidden = false;
  });

  function activate() {
    updateOrientation(isLandscapeOrientation());
    if (!cleanupOrientation) {
      cleanupOrientation = addOrientationListeners(updateOrientation);
    }
    void preloadKitchenAssets();
    renderScene();
  }

  function deactivate() {
    window.clearTimeout(animTimer);
    clearDragGhost();
    cleanupOrientation?.();
    cleanupOrientation = null;
  }

  const observer = new MutationObserver(() => {
    if (screen.classList.contains("is-active")) activate();
    else deactivate();
  });
  observer.observe(screen, { attributes: true, attributeFilter: ["class"] });

  if (screen.classList.contains("is-active")) {
    activate();
  }
}
