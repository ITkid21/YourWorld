import { addOrientationListeners, isLandscapeOrientation } from "./orientation-gate.js";

const dialogueText =
  "Hey Ritika!\n\nI have noticed something very concerning about you. You still don't know how to drive!\n\nSo today, I have decided to take matters into my own hands.\n\nDon't worry, you're in safe hands... probably.";

export function initializeDrivingSchoolScene() {
  const screen = document.querySelector(".screen--driving-school-scene");
  if (!screen) return;

  const arrival = screen.querySelector(".driving-arrival");
  const enterButton = screen.querySelector("[data-driving-enter]");
  const dialogue = screen.querySelector(".driving-dialogue");
  const dialogueTextElement = screen.querySelector("[data-driving-dialogue-text]");
  const dialogueButton = screen.querySelector("[data-driving-dialogue-next]");
  const gate = screen.querySelector(".driving-orientation-gate");
  const manualButton = screen.querySelector("[data-driving-manual]");
  const rotateButton = screen.querySelector("[data-driving-rotate]");
  const orientationNote = screen.querySelector("[data-driving-orientation-note]");
  const handoff = screen.querySelector(".driving-handoff");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let cleanupOrientation = null;
  let typewriterTimer = null;
  let handoffTimer = null;
  let phase = "arrival";

  function clearTimers() {
    if (typewriterTimer !== null) window.clearTimeout(typewriterTimer);
    if (handoffTimer !== null) window.clearTimeout(handoffTimer);
    typewriterTimer = null;
    handoffTimer = null;
  }

  function resetScene() {
    clearTimers();
    cleanupOrientation?.();
    cleanupOrientation = null;
    phase = "arrival";
    arrival.hidden = false;
    dialogue.hidden = true;
    gate.hidden = true;
    handoff.hidden = true;
    dialogueTextElement.textContent = "";
    dialogueButton.hidden = true;
  }

  function startTypewriter() {
    if (reducedMotion.matches) {
      dialogueTextElement.textContent = dialogueText;
      dialogueButton.hidden = false;
      return;
    }

    dialogueTextElement.textContent = "";
    let index = 0;
    const revealNext = () => {
      if (phase !== "dialogue") return;
      if (index >= dialogueText.length) {
        dialogueButton.hidden = false;
        typewriterTimer = null;
        return;
      }
      dialogueTextElement.textContent += dialogueText[index];
      index += 1;
      const character = dialogueText[index - 1];
      const delay = character === "\n" ? 150 : character === "." ? 70 : 24;
      typewriterTimer = window.setTimeout(revealNext, delay);
    };
    revealNext();
  }

  function showDialogue() {
    phase = "dialogue";
    arrival.classList.add("is-leaving");
    window.setTimeout(() => {
      arrival.hidden = true;
      dialogue.hidden = false;
      startTypewriter();
    }, reducedMotion.matches ? 0 : 420);
  }

  function finishScene() {
    if (phase === "handoff") return;
    phase = "handoff";
    cleanupOrientation?.();
    gate.classList.add("is-leaving");
    handoffTimer = window.setTimeout(() => {
      gate.hidden = true;
      handoff.hidden = false;
      handoff.classList.add("is-visible");
      window.dispatchEvent(new CustomEvent("driving-school:scene02-ready"));
    }, reducedMotion.matches ? 0 : 520);
  }

  function updateOrientationGate(isLandscape) {
    if (isLandscape && (phase === "orientation" || phase === "handoff")) {
      finishScene();
      return;
    }
    if (!isLandscape && phase === "handoff") {
      cleanupOrientation?.();
      handoff.hidden = true;
      handoff.classList.remove("is-visible");
      gate.hidden = false;
      gate.classList.remove("is-leaving");
      phase = "orientation";
      cleanupOrientation = addOrientationListeners(updateOrientationGate);
    }
  }

  function showOrientationGate() {
    phase = "orientation";
    dialogue.classList.add("is-leaving");
    window.setTimeout(() => {
      dialogue.hidden = true;
      gate.hidden = false;
      gate.classList.remove("is-leaving");
      cleanupOrientation?.();
      cleanupOrientation = addOrientationListeners(updateOrientationGate);
    }, reducedMotion.matches ? 0 : 420);
  }

  async function retryOrientation() {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      if (window.screen?.orientation?.lock) {
        try {
          await window.screen.orientation.lock("landscape");
        } catch {
          orientationNote.textContent =
            "Automatic rotation lock is not available in this browser. Please turn your phone manually.";
        }
      }
    } catch {
      orientationNote.textContent =
        "Fullscreen or automatic rotation is unavailable here. Please continue by rotating your device.";
    }
    updateOrientationGate(isLandscapeOrientation());
  }

  enterButton.addEventListener("click", showDialogue);
  dialogueButton.addEventListener("click", showOrientationGate);
  rotateButton.addEventListener("click", retryOrientation);
  manualButton.addEventListener("click", () => {
    updateOrientationGate(isLandscapeOrientation());
  });

  window.addEventListener("hashchange", () => {
    if (location.hash === "#driving-department") resetScene();
  });
  window.addEventListener("popstate", () => {
    if (location.hash === "#driving-department") resetScene();
  });

  if (location.hash === "#driving-department") resetScene();
}
