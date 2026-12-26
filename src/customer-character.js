const ASSET_ROOT =
  "./public/assets/octopus-cafe/character_emotion_assets/character_emotion_assets/";

export const BASE_CHARACTER_ASSET = `${ASSET_ROOT}base_character/boy_character_faceless_base.png`;

export const FACE_ASSETS = {
  angry: `${ASSET_ROOT}faces/face_angry.png`,
  happy_satisfied: `${ASSET_ROOT}faces/face_happy_satisfied.png`,
  surprised: `${ASSET_ROOT}faces/face_surprised.png`,
  impatient_bored: `${ASSET_ROOT}faces/face_impatient_bored.png`,
  sad_disappointed: `${ASSET_ROOT}faces/face_sad_disappointed.png`,
  excited: `${ASSET_ROOT}faces/face_excited.png`,
};

// Centralized facial alignment configuration (percent/scale relative to base container)
export const CHARACTER_CONFIG = {
  faceOffsetX: 0,
  faceOffsetY: -10.2,
  faceScale: 0.32,
};

export const EMOTION_CONFIG = {
  wrongOrderReactionDelay: 900,
};

let preloadPromise = null;
const loadedImageCache = new Map();

function loadSingleImage(url) {
  if (loadedImageCache.has(url)) {
    return Promise.resolve(loadedImageCache.get(url));
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      loadedImageCache.set(url, img);
      resolve(img);
    };
    img.onerror = () => {
      reject(new Error(`Missing character asset: ${url}`));
    };
    img.src = url;
  });
}

export function preloadCustomerAssets() {
  if (!preloadPromise) {
    const urls = [BASE_CHARACTER_ASSET, ...Object.values(FACE_ASSETS)];
    preloadPromise = Promise.all(urls.map(loadSingleImage)).catch((err) => {
      preloadPromise = null;
      throw err;
    });
  }
  return preloadPromise;
}

export function createCustomerCharacter(container) {
  if (!container) return null;

  container.innerHTML = `
    <div class="fr-customer-figure is-emotion-excited" data-fr-customer-figure>
      <img
        class="fr-customer-base"
        src="${BASE_CHARACTER_ASSET}"
        alt="Atharv sitting at the café counter"
        draggable="false"
      />
      <img
        class="fr-customer-face"
        data-fr-customer-face
        src="${FACE_ASSETS.excited}"
        alt=""
        aria-hidden="true"
        draggable="false"
      />
    </div>
  `;

  const figure = container.querySelector("[data-fr-customer-figure]");
  const faceImg = container.querySelector("[data-fr-customer-face]");

  // Apply centralized alignment variables to the figure
  figure.style.setProperty("--face-offset-x", `${CHARACTER_CONFIG.faceOffsetX}%`);
  figure.style.setProperty("--face-offset-y", `${CHARACTER_CONFIG.faceOffsetY}%`);
  figure.style.setProperty("--face-scale", String(CHARACTER_CONFIG.faceScale));

  let currentEmotion = "excited";
  let sequenceTimer = 0;

  function applyEmotion(emotion, { force = false } = {}) {
    const assetUrl = FACE_ASSETS[emotion];
    if (!assetUrl) {
      throw new Error(`Unknown customer emotion: ${emotion}`);
    }
    if (emotion === currentEmotion && !force) return;

    currentEmotion = emotion;
    faceImg.src = assetUrl;

    figure.classList.remove(
      "is-emotion-angry",
      "is-emotion-happy_satisfied",
      "is-emotion-surprised",
      "is-emotion-impatient_bored",
      "is-emotion-sad_disappointed",
      "is-emotion-excited",
    );
    // Reflow only when restarting a one-shot animation like surprised/angry
    if (force) void figure.offsetWidth;
    figure.classList.add(`is-emotion-${emotion}`);
  }

  function setEmotion(emotion, options = {}) {
    window.clearTimeout(sequenceTimer);
    applyEmotion(emotion, options);
  }

  function triggerWrongOrderSequence() {
    window.clearTimeout(sequenceTimer);
    applyEmotion("surprised", { force: true });
    sequenceTimer = window.setTimeout(() => {
      applyEmotion("sad_disappointed", { force: true });
    }, EMOTION_CONFIG.wrongOrderReactionDelay);
  }

  function destroy() {
    window.clearTimeout(sequenceTimer);
  }

  return {
    getEmotion: () => currentEmotion,
    setEmotion,
    triggerWrongOrderSequence,
    destroy,
  };
}
