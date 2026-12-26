import { addOrientationListeners, isLandscapeOrientation } from "./orientation-gate.js";

const firstDialogue = "Welcome, student! I am your personal driving instructor.";
const secondDialogue = "I have absolutely no idea why you chose me, but let's make this work.";
const revealDialogue = "Now, let me introduce you to your new vehicle.";
const carDialogue = "Meet your new vehicle, Ritika.";
const humorousDialogue = "Please try not to destroy it.";
const finalDialogue = "Alright, Ritika. Are you ready?";

export function initializeDrivingSchoolScene02() {
  const screen = document.querySelector(".screen--driving-school-scene");
  if (!screen) return;

  const gate = screen.querySelector(".driving-orientation-gate");
  const handoff = screen.querySelector(".driving-handoff");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const scene = document.createElement("section");
  scene.className = "driving-scene-02";
  scene.hidden = true;
  scene.setAttribute("aria-label", "Meet your driving instructor");
  scene.innerHTML = `
    <div class="driving-scene-02__environment" aria-hidden="true">
      <div class="driving-scene-02__sky">
        <div class="driving-scene-02__sun"></div>
      </div>
      <img class="driving-scene-02__building" src="./public/assets/driving-school/driving-school-building.png" alt="" draggable="false" />
      <div class="driving-scene-02__garage">
        <div class="driving-scene-02__garage-light"></div>
        <div class="driving-scene-02__garage-door"></div>
        <img class="driving-scene-02__car" src="./public/assets/driving-school/car.png" alt="" draggable="false" />
        <div class="driving-scene-02__headlights" aria-hidden="true"><i></i><i></i></div>
      </div>
      <div class="driving-scene-02__parking">
        <span class="driving-scene-02__road-line"></span>
        <span class="driving-scene-02__road-line"></span>
        <span class="driving-scene-02__road-line"></span>
        <img class="driving-scene-02__cone driving-scene-02__cone--left" src="./public/assets/driving-school/cones.png" alt="" draggable="false" />
        <img class="driving-scene-02__cone driving-scene-02__cone--right" src="./public/assets/driving-school/cones.png" alt="" draggable="false" />
      </div>
    </div>
    <img class="driving-scene-02__instructor" src="./public/assets/driving-school/instructor-main.png" alt="" draggable="false" />

    <div class="driving-scene-02__dialogue" hidden>
      <div class="driving-scene-02__bubble">
        <p class="driving-scene-02__text" aria-live="polite"></p>
        <button class="driving-scene-02__continue" type="button" aria-label="Continue dialogue">▼</button>
      </div>
    </div>

    <div class="driving-scene-02__car-info" hidden>
      <p>YOUR FIRST CAR</p>
      <dl>
        <div><dt>Model</dt><dd>Student Edition</dd></div>
        <div><dt>Colour</dt><dd>Red</dd></div>
        <div><dt>Owner</dt><dd>Ritika</dd></div>
        <div><dt>Safety level</dt><dd>Depends on the driver</dd></div>
      </dl>
    </div>

    <div class="driving-scene-02__final" hidden>
      <p class="driving-scene-02__final-question">Alright, Ritika. Are you ready?</p>
      <p class="driving-scene-02__final-line">Let's learn how to drive!</p>
      <button type="button" data-start-first-lesson>START MY FIRST LESSON</button>
    </div>
  `;
  screen.append(scene);

  const environment = scene.querySelector(".driving-scene-02__environment");
  const instructor = scene.querySelector(".driving-scene-02__instructor");
  const dialogue = scene.querySelector(".driving-scene-02__dialogue");
  const dialogueText = scene.querySelector(".driving-scene-02__text");
  const continueButton = scene.querySelector(".driving-scene-02__continue");
  const car = scene.querySelector(".driving-scene-02__car");
  const headlights = scene.querySelector(".driving-scene-02__headlights");
  const garageDoor = scene.querySelector(".driving-scene-02__garage-door");
  const garageLight = scene.querySelector(".driving-scene-02__garage-light");
  const carInfo = scene.querySelector(".driving-scene-02__car-info");
  const finalPanel = scene.querySelector(".driving-scene-02__final");
  const startButton = scene.querySelector("[data-start-first-lesson]");

  let cleanupOrientation = null;
  let textTimer = null;
  let stageTimer = null;
  let phase = "idle";
  let dialogueStage = 0;
  let typing = false;
  let started = false;
  let sequenceStarted = false;
  let paused = false;
  let pausedMessage = null;
  let pausedExpression = null;
  let pausedOnComplete = null;

  function clearTimers() {
    if (textTimer !== null) window.clearTimeout(textTimer);
    if (stageTimer !== null) window.clearTimeout(stageTimer);
    textTimer = null;
    stageTimer = null;
  }

  function setInstructorExpression(src) {
    instructor.src = src;
  }

  function typeText(text, onComplete) {
    if (typing && textTimer !== null) {
      window.clearTimeout(textTimer);
    }

    if (reducedMotion.matches) {
      typing = false;
      dialogueText.textContent = text;
      onComplete?.();
      return;
    }

    typing = true;
    dialogueText.textContent = "";
    let index = 0;
    const reveal = () => {
      if (index >= text.length) {
        typing = false;
        textTimer = null;
        onComplete?.();
        return;
      }
      dialogueText.textContent += text[index];
      index += 1;
      const character = text[index - 1];
      textTimer = window.setTimeout(reveal, character === "." ? 70 : character === " " ? 16 : 24);
    };
    reveal();
  }

  function showDialogue(text, expression, onComplete) {
    dialogue.hidden = false;
    pausedMessage = text;
    pausedExpression = expression;
    pausedOnComplete = onComplete;
    continueButton.classList.remove("is-visible");
    if (expression) setInstructorExpression(expression);
    typeText(text, () => continueButton.classList.add("is-visible"));
    continueButton.onclick = onComplete || null;
  }

  function startDialogueSequence() {
    phase = "dialogue";
    instructor.classList.add("is-waving");
    setInstructorExpression("./public/assets/driving-school/instructor-main.png");
    showDialogue(firstDialogue, "./public/assets/driving-school/instructor-smile.png", () => {
      continueButton.onclick = null;
      continueButton.classList.remove("is-visible");
      setInstructorExpression("./public/assets/driving-school/instructor-confident.png");
      showDialogue(secondDialogue, "./public/assets/driving-school/instructor-confident.png", revealVehicle);
    });
  }

  function revealVehicle() {
    if (phase !== "dialogue") return;
    continueButton.onclick = null;
    dialogue.hidden = true;
    instructor.classList.remove("is-waving");
    instructor.classList.add("is-pointing");
    setInstructorExpression("./public/assets/driving-school/instructor-confident.png");
    phase = "car-reveal";

    stageTimer = window.setTimeout(() => {
      garageDoor.classList.add("is-open");
      garageLight.classList.add("is-on");
      environment.classList.add("is-camera-close");
    }, reducedMotion.matches ? 0 : 650);

    stageTimer = window.setTimeout(() => {
      car.classList.add("is-visible");
      car.classList.add("is-bouncing");
      headlights.classList.add("is-on");
      dialogue.hidden = false;
      showDialogue(revealDialogue, "./public/assets/driving-school/instructor-main.png", introduceCar);
    }, reducedMotion.matches ? 0 : 1550);
  }

  function introduceCar() {
    continueButton.onclick = null;
    setInstructorExpression("./public/assets/driving-school/instructor-happy.png");
    showDialogue(carDialogue, "./public/assets/driving-school/instructor-happy.png", () => {
      continueButton.onclick = null;
      continueButton.classList.remove("is-visible");
      setInstructorExpression("./public/assets/driving-school/instructor-wink.png");
      showDialogue(humorousDialogue, "./public/assets/driving-school/instructor-wink.png", showCarInfo);
    });
  }

  function showCarInfo() {
    continueButton.onclick = null;
    dialogue.hidden = true;
    carInfo.hidden = false;
    carInfo.classList.add("is-visible");
    phase = "car-info";

    stageTimer = window.setTimeout(showFinal, reducedMotion.matches ? 0 : 1900);
  }

  function showFinal() {
    carInfo.hidden = true;
    instructor.classList.remove("is-pointing");
    instructor.classList.add("is-relaxed");
    setInstructorExpression("./public/assets/driving-school/instructor-main.png");
    dialogue.hidden = false;
    showDialogue(finalDialogue, "./public/assets/driving-school/instructor-smile.png", () => {
      continueButton.onclick = null;
      continueButton.classList.remove("is-visible");
      showDialogue(
        "Let's learn how to drive!",
        "./public/assets/driving-school/instructor-happy.png",
        () => {
          continueButton.onclick = null;
          continueButton.classList.remove("is-visible");
          dialogue.hidden = true;
          finalPanel.hidden = false;
          finalPanel.classList.add("is-visible");
          phase = "final";
        },
      );
    });
  }

  function updateOrientation(isLandscape) {
    if (phase === "idle") return;
    if (isLandscape) {
      gate.hidden = true;
      gate.classList.remove("is-leaving");
      scene.hidden = false;
      scene.classList.remove("is-paused");
      if (paused) {
        paused = false;
        if (pausedMessage) {
          const message = pausedMessage;
          const expression = pausedExpression;
          const complete = pausedOnComplete;
          pausedMessage = null;
          pausedExpression = null;
          pausedOnComplete = null;
          showDialogue(message, expression, complete);
        } else if (phase === "car-reveal") {
          revealVehicle();
        } else if (phase === "car-info") {
          showCarInfo();
        } else if (phase === "final") {
          showFinal();
        }
      }
      if (!sequenceStarted) beginSequence();
    } else {
      paused = true;
      clearTimers();
      gate.hidden = false;
      gate.classList.remove("is-leaving");
      scene.hidden = true;
      scene.classList.add("is-paused");
    }
  }

  function startScene02() {
    if (started) return;
    started = true;
    phase = "arrival";
    handoff.hidden = true;
    handoff.classList.remove("is-visible");

    if (!isLandscapeOrientation()) {
      gate.hidden = false;
      scene.hidden = true;
      cleanupOrientation?.();
      cleanupOrientation = addOrientationListeners(updateOrientation);
      return;
    }

    gate.hidden = true;
    scene.hidden = false;
    beginSequence();
  }

  function beginSequence() {
    if (sequenceStarted) return;
    sequenceStarted = true;
    gate.hidden = true;
    scene.hidden = false;
    scene.classList.add("is-entering");
    cleanupOrientation?.();
    cleanupOrientation = addOrientationListeners(updateOrientation);

    stageTimer = window.setTimeout(() => {
      scene.classList.remove("is-entering");
      instructor.classList.add("is-entering");
      stageTimer = window.setTimeout(startDialogueSequence, reducedMotion.matches ? 0 : 1800);
    }, reducedMotion.matches ? 0 : 700);
  }

  startButton.addEventListener("click", () => {
    if (phase !== "final") return;
    phase = "handoff";
    try {
      localStorage.setItem("ritika-driving-school:scene02-complete", "true");
    } catch {
      // The in-memory state remains active even if storage is unavailable.
    }
    scene.classList.add("is-leaving");
    window.dispatchEvent(new CustomEvent("driving-school:scene03-ready"));
  });

  window.addEventListener("driving-school:scene02-ready", startScene02);

  if (location.hash === "#driving-department" && !handoff.hidden && handoff.classList.contains("is-visible")) {
    startScene02();
  }

  window.addEventListener("beforeunload", () => {
    clearTimers();
    cleanupOrientation?.();
  });
}
