import { addOrientationListeners, isLandscapeOrientation } from "./orientation-gate.js";
import { drivingSchoolAssets } from "./drivingSchoolAssetMap.js";

const COURSE_MAP_WIDTH = 1368;
const COURSE_MAP_HEIGHT = 768;

const LEVEL_2_CONFIG = {
  number: 2,
  title: "LEVEL 2 - INTERMEDIATE",
  ariaLabel: "Intermediate driving lesson",
  map: "./public/assets/driving-school/map2.png",
  start: { x: 110, y: 610, angle: -Math.PI / 2 },
  course: [
    { x: 110, y: 610 },
    { x: 110, y: 520 },
    { x: 110, y: 250 },
    { x: 155, y: 190 },
    { x: 250, y: 190 },
    { x: 300, y: 240 },
    { x: 300, y: 290 },
    { x: 360, y: 325 },
    { x: 430, y: 325 },
    { x: 480, y: 290 },
    { x: 500, y: 240 },
    { x: 520, y: 190 },
    { x: 560, y: 130 },
    { x: 620, y: 130 },
    { x: 675, y: 180 },
    { x: 780, y: 180 },
    { x: 850, y: 190 },
    { x: 875, y: 250 },
    { x: 875, y: 340 },
    { x: 930, y: 375 },
    { x: 1080, y: 375 },
    { x: 1220, y: 385 },
    { x: 1275, y: 440 },
    { x: 1275, y: 580 },
    { x: 1235, y: 650 },
    { x: 1150, y: 670 },
    { x: 1040, y: 670 },
    { x: 920, y: 670 },
  ],
  cones: [
    { x: 359, y: 156, hit: false, fallen: false },
    { x: 138, y: 438, hit: false, fallen: false },
    { x: 472, y: 449, hit: false, fallen: false },
  ],
  barriers: [
    { x: 478, y: 16, w: 40, h: 22, angle: 0 },
    { x: 528, y: 356, w: 40, h: 22, angle: Math.PI / 2 },
    { x: 923, y: 153, w: 40, h: 22, angle: Math.PI / 2 },
    { x: 863, y: 444, w: 40, h: 22, angle: 0 },
  ],
  parking: { x: 1005, y: 95, w: 280, h: 175 },
  difficulty: "Difficulty: Medium",
  startLabel: "START LEVEL 2",
  introMessages: [
    "Well, well! Look who's back.",
    "I must admit, you survived the first lesson.",
    "But don't get too confident. Things are about to get interesting.",
  ],
  startInstructorMessage: "Alright, let's see what you've learned.",
  failureMessage: "I THINK I NEED A VACATION AFTER TEACHING YOU.",
  completionBadge: "NOT COMPLETELY HOPELESS",
  completionMessages: [
    "Okay... I wasn't expecting you to survive that.",
    "You're improving! Unfortunately, I'm still worried.",
  ],
  completionTitle: "INTERMEDIATE LESSON COMPLETED",
  nextLabel: "UNLOCK FINAL EXAMINATION",
  completionKey: "ritika-driving-school:intermediate-complete",
  startEvent: "driving-school:scene04-ready",
  nextEvent: "driving-school:scene05-ready",
  finalLevel: false,
};

const LEVEL_3_CONFIG = {
  number: 3,
  title: "LEVEL 3 - FINAL EXAM",
  ariaLabel: "Final driving examination",
  map: "./public/assets/driving-school/map2.png",
  start: { x: 950, y: 670, angle: Math.PI },
  course: [
    { x: 950, y: 670 },
    { x: 650, y: 670 },
    { x: 200, y: 670 },
    { x: 145, y: 655 },
    { x: 110, y: 615 },
    { x: 105, y: 540 },
    { x: 105, y: 260 },
    { x: 125, y: 210 },
    { x: 165, y: 180 },
    { x: 225, y: 170 },
    { x: 290, y: 170 },
    { x: 300, y: 225 },
    { x: 300, y: 280 },
    { x: 320, y: 320 },
    { x: 360, y: 350 },
    { x: 400, y: 360 },
    { x: 440, y: 360 },
    { x: 460, y: 345 },
    { x: 480, y: 310 },
    { x: 500, y: 270 },
    { x: 465, y: 230 },
    { x: 440, y: 180 },
    { x: 450, y: 135 },
    { x: 485, y: 100 },
    { x: 520, y: 88 },
    { x: 560, y: 105 },
    { x: 590, y: 140 },
    { x: 610, y: 170 },
    { x: 700, y: 170 },
    { x: 790, y: 170 },
    { x: 840, y: 190 },
    { x: 880, y: 230 },
    { x: 880, y: 280 },
    { x: 880, y: 320 },
    { x: 880, y: 345 },
    { x: 910, y: 375 },
    { x: 1010, y: 380 },
    { x: 1190, y: 380 },
    { x: 1240, y: 395 },
    { x: 1275, y: 430 },
    { x: 1280, y: 485 },
    { x: 1280, y: 585 },
    { x: 1260, y: 625 },
    { x: 1220, y: 655 },
    { x: 1170, y: 670 },
    { x: 950, y: 670 },
  ],
  cones: [
    { x: 375, y: 165, hit: false, fallen: false },
    { x: 165, y: 440, hit: false, fallen: false },
    { x: 485, y: 445, hit: false, fallen: false },
    { x: 800, y: 365, hit: false, fallen: false },
  ],
  barriers: [
    { x: 940, y: 154, w: 40, h: 22, angle: Math.PI / 2 },
    { x: 560, y: 354, w: 40, h: 22, angle: Math.PI / 2 },
    { x: 860, y: 445, w: 40, h: 22, angle: 0 },
  ],
  parking: { x: 1005, y: 95, w: 280, h: 175 },
  difficulty: "FINAL EXAMINATION",
  startLabel: "START FINAL EXAM",
  introMessages: [
    "This is it, Ritika. Your final driving exam.",
    "Follow the marked route and watch for the barriers and cones.",
    "Park inside the marked P and bring the car to a complete stop.",
  ],
  startInstructorMessage: "Final exam begins now. Drive carefully!",
  failureMessage: "FINAL EXAM FAILED",
  completionBadge: "YOU DID IT",
  completionMessages: [
    "You passed the final driving exam.",
    "The road is yours. Congratulations, Ritika!",
  ],
  completionTitle: "DRIVING SCHOOL GRADUATED",
  nextLabel: "",
  completionKey: "ritika-driving-school:final-complete",
  startEvent: "driving-school:scene05-ready",
  nextEvent: null,
  finalLevel: true,
};

export function initializeDrivingSchoolLevel2() {
  initializeDrivingSchoolLevel(LEVEL_2_CONFIG);
}

export function initializeDrivingSchoolLevel3() {
  initializeDrivingSchoolLevel(LEVEL_3_CONFIG);
}

function initializeDrivingSchoolLevel(config) {
  const screen = document.querySelector(".screen--driving-school-scene");
  if (!screen) return;

  const gate = screen.querySelector(".driving-orientation-gate");
  const scene03 = screen.querySelector(".driving-scene-03");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const scene = document.createElement("section");
  scene.className = "driving-level-2";
  scene.classList.toggle("driving-level-3", config.number === 3);
  scene.dataset.level = String(config.number);
  scene.hidden = true;
  scene.setAttribute("aria-label", config.ariaLabel);
  scene.innerHTML = `
    <canvas class="driving-level-2__canvas" aria-label="${config.ariaLabel} canvas"></canvas>
    <header class="driving-level-2__hud">
      <div class="driving-level-2__title">
        <span>${config.title}</span>
        <div class="driving-level-2__progress"><i></i></div>
      </div>
      <p class="driving-level-2__collisions">OBSTACLE HITS: <strong>0 / 5</strong></p>
      <p class="driving-level-2__parking">PARKING: <strong>NOT COMPLETED</strong></p>
      <button type="button" class="driving-level-2__pause" data-level-2-pause aria-label="Pause lesson">II</button>
    </header>
    <div class="driving-level-2__instructor" role="status" aria-live="polite">
      <img src="./public/assets/driving-school/instructor-main.png" alt="" draggable="false" />
      <p>Alright, let's see what you've learned.</p>
    </div>
    <div class="driving-level-2__warning" hidden></div>
    <div class="driving-level-2__controls" aria-label="Driving controls">
      <div class="driving-level-2__steering">
        <button type="button" data-driving-control="left" aria-label="Steer left"><img src="${drivingSchoolAssets.ui.left}" alt="" draggable="false" /></button>
        <button type="button" data-driving-control="right" aria-label="Steer right"><img src="${drivingSchoolAssets.ui.right}" alt="" draggable="false" /></button>
      </div>
      <div class="driving-level-2__pedals">
        <button type="button" data-driving-control="brake" aria-label="Brake or reverse"><img src="${drivingSchoolAssets.ui.reverse}" alt="" draggable="false" /></button>
        <button type="button" data-driving-control="accelerate" aria-label="Accelerate"><img src="${drivingSchoolAssets.ui.accelerate}" alt="" draggable="false" /></button>
      </div>
    </div>
    <div class="driving-level-2__intro" role="dialog" aria-modal="true">
      <img src="./public/assets/driving-school/instructor-main.png" alt="" draggable="false" />
      <div>
        <p class="driving-level-2__intro-kicker">${config.title}</p>
        <p data-level-2-intro-text>${config.introMessages[0]}</p>
        <p class="driving-level-2__difficulty">${config.difficulty}</p>
        <button type="button" data-level-2-start>${config.startLabel}</button>
      </div>
    </div>
    <div class="driving-level-2__pause-menu" role="dialog" aria-modal="true" hidden>
      <p>LESSON PAUSED</p>
      <button type="button" data-level-2-resume>RESUME</button>
      <button type="button" data-level-2-restart>RESTART</button>
    </div>
    <div class="driving-level-2__failed" role="dialog" aria-modal="true" hidden>
      <p>${config.failureMessage}</p>
      <button type="button" data-level-2-retry>TRY AGAIN</button>
    </div>
    <div class="driving-level-2__complete" role="dialog" aria-modal="true" hidden>
      <div class="driving-level-2__badge">${config.completionBadge}</div>
      <p>${config.completionMessages[0]}</p>
      <p>${config.completionMessages[1]}</p>
      <h2>${config.completionTitle}</h2>
      <button type="button" data-level-2-next ${config.finalLevel ? "hidden" : ""}>${config.nextLabel}</button>
    </div>
  `;
  screen.append(scene);

  const canvas = scene.querySelector(".driving-level-2__canvas");
  const context = canvas.getContext("2d");
  const progressFill = scene.querySelector(".driving-level-2__progress i");
  const collisionText = scene.querySelector(".driving-level-2__collisions strong");
  const parkingText = scene.querySelector(".driving-level-2__parking strong");
  const instructor = scene.querySelector(".driving-level-2__instructor");
  const instructorText = instructor.querySelector("p");
  const instructorImage = instructor.querySelector("img");
  const warning = scene.querySelector(".driving-level-2__warning");
  const intro = scene.querySelector(".driving-level-2__intro");
  const introText = scene.querySelector("[data-level-2-intro-text]");
  const startButton = scene.querySelector("[data-level-2-start]");
  const pauseButton = scene.querySelector("[data-level-2-pause]");
  const pauseMenu = scene.querySelector(".driving-level-2__pause-menu");
  const resumeButton = scene.querySelector("[data-level-2-resume]");
  const restartButton = scene.querySelector("[data-level-2-restart]");
  const failed = scene.querySelector(".driving-level-2__failed");
  const retryButton = scene.querySelector("[data-level-2-retry]");
  const complete = scene.querySelector(".driving-level-2__complete");
  const nextButton = scene.querySelector("[data-level-2-next]");

  let frameId = null;
  let previousTime = 0;
  let cleanupOrientation = null;
  let portraitPreviousState = null;
  let started = false;
  let state = "idle";
  let hits = 0;
  let progress = 0;
  let parkingTime = 0;
  let coneStates = [];
  let barrierStates = [];
  let instructorTimer = null;
  let warningTimer = null;
  let lastInstructorAt = 0;
  let trackMask = null;
  let parkingArmed = !config.finalLevel;
  let car = null;
  const courseMap = new Image();
  courseMap.src = config.map;
  const coneImage = new Image();
  coneImage.src = "./public/assets/driving-school/cones.png";
  const barrierImage = new Image();
  barrierImage.src = "./public/assets/driving-school/baricate.png";
  const carImage = new Image();
  carImage.src = drivingSchoolAssets.vehicle.player;
  const controls = { accelerate: false, brake: false, left: false, right: false };
  const keys = new Set();

  function resetLevel() {
    car = { ...config.start, speed: 0, width: 34, length: 54 };
    hits = 0;
    progress = 0;
    parkingTime = 0;
    parkingArmed = !config.finalLevel;
    coneStates = config.cones.map((cone) => ({ ...cone }));
    barrierStates = config.barriers.map((barrier) => ({ ...barrier, hitCooldown: 0 }));
    collisionTextValue();
    parkingText.textContent = "NOT COMPLETED";
    progressFill.style.width = "0%";
    warning.hidden = true;
  }

  function collisionTextValue() {
    collisionText.textContent = `${hits} / 5`;
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(rect.width * pixelRatio));
    canvas.height = Math.max(1, Math.round(rect.height * pixelRatio));
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function buildTrackMask() {
    if (config.number !== 3 || !courseMap.complete || !courseMap.naturalWidth) return;

    const mapCanvas = document.createElement("canvas");
    mapCanvas.width = COURSE_MAP_WIDTH;
    mapCanvas.height = COURSE_MAP_HEIGHT;
    const mapContext = mapCanvas.getContext("2d", { willReadFrequently: true });
    if (!mapContext) throw new Error("Could not create the Level 3 track map.");

    mapContext.drawImage(courseMap, 0, 0, COURSE_MAP_WIDTH, COURSE_MAP_HEIGHT);
    const pixels = mapContext.getImageData(0, 0, COURSE_MAP_WIDTH, COURSE_MAP_HEIGHT).data;
    trackMask = new Uint8Array(COURSE_MAP_WIDTH * COURSE_MAP_HEIGHT);
    for (let pixel = 0; pixel < trackMask.length; pixel += 1) {
      const offset = pixel * 4;
      const red = pixels[offset];
      const green = pixels[offset + 1];
      const blue = pixels[offset + 2];
      const brightest = Math.max(red, green, blue);
      const darkest = Math.min(red, green, blue);
      const x = pixel % COURSE_MAP_WIDTH;
      const y = Math.floor(pixel / COURSE_MAP_WIDTH);
      const islandX = x - 507;
      const islandY = y - 173;
      const island = islandX * islandX + islandY * islandY < 34 * 34;
      if (
        pixels[offset + 3] > 200 &&
        brightest - darkest <= 28 &&
        brightest >= 38 &&
        brightest <= 230 &&
        !island
      ) {
        trackMask[pixel] = 1;
      }
    }
  }

  courseMap.addEventListener("load", buildTrackMask, { once: true });
  if (courseMap.complete && courseMap.naturalWidth) buildTrackMask();

  function isVehicleOnTrack() {
    if (!trackMask) return nearestCoursePoint().distance <= 58;

    let samplesOnRoad = 0;
    let sampleCount = 0;
    for (let row = -3; row <= 3; row += 1) {
      for (let column = -2; column <= 2; column += 1) {
        const longitudinal = (row / 3) * car.length * 0.42;
        const lateral = (column / 2) * car.width * 0.42;
        const x = Math.round(
          car.x + Math.cos(car.angle) * longitudinal - Math.sin(car.angle) * lateral,
        );
        const y = Math.round(
          car.y + Math.sin(car.angle) * longitudinal + Math.cos(car.angle) * lateral,
        );
        sampleCount += 1;
        if (
          x >= 0 &&
          x < COURSE_MAP_WIDTH &&
          y >= 0 &&
          y < COURSE_MAP_HEIGHT &&
          trackMask[y * COURSE_MAP_WIDTH + x]
        ) {
          samplesOnRoad += 1;
        }
      }
    }
    return samplesOnRoad / sampleCount >= 0.85;
  }

  function nearestCoursePoint() {
    let nearestDistance = Infinity;
    let nearestLength = 0;
    let travelled = 0;
    let totalLength = 0;

    for (let index = 0; index < config.course.length - 1; index += 1) {
      totalLength += Math.hypot(
        config.course[index + 1].x - config.course[index].x,
        config.course[index + 1].y - config.course[index].y,
      );
    }

    for (let index = 0; index < config.course.length - 1; index += 1) {
      const start = config.course[index];
      const end = config.course[index + 1];
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const lengthSquared = dx * dx + dy * dy;
      const t = Math.max(
        0,
        Math.min(1, ((car.x - start.x) * dx + (car.y - start.y) * dy) / lengthSquared),
      );
      const px = start.x + dx * t;
      const py = start.y + dy * t;
      const distance = Math.hypot(car.x - px, car.y - py);
      const candidateLength = travelled + Math.hypot(px - start.x, py - start.y);
      const candidateProgress = candidateLength / totalLength;
      const equallyNear = config.finalLevel && Math.abs(distance - nearestDistance) < 1;
      const closerToPreviousProgress =
        Math.abs(candidateProgress - progress) < Math.abs(nearestLength / totalLength - progress);
      if (distance < nearestDistance || (equallyNear && closerToPreviousProgress)) {
        nearestDistance = distance;
        nearestLength = candidateLength;
      }
      travelled += Math.hypot(dx, dy);
    }

    return { distance: nearestDistance, progress: nearestLength / totalLength };
  }

  function showInstructor(message, expression = "main", duration = 2600) {
    const now = performance.now();
    if (now - lastInstructorAt < 900) return;
    lastInstructorAt = now;
    instructorText.textContent = message;
    instructorImage.src = `./public/assets/driving-school/instructor-${expression}.png`;
    instructor.classList.add("is-visible");
    if (instructorTimer !== null) window.clearTimeout(instructorTimer);
    instructorTimer = window.setTimeout(() => instructor.classList.remove("is-visible"), duration);
  }

  function showWarning(message) {
    warning.textContent = message;
    warning.hidden = false;
    if (warningTimer !== null) window.clearTimeout(warningTimer);
    warningTimer = window.setTimeout(() => {
      warning.hidden = true;
    }, 1800);
  }

  function updatePhysics(delta) {
    const accelerate = controls.accelerate || keys.has("arrowup") || keys.has("w");
    const brake = controls.brake || keys.has("arrowdown") || keys.has("s");
    const left = controls.left || keys.has("arrowleft") || keys.has("a");
    const right = controls.right || keys.has("arrowright") || keys.has("d");

    if (accelerate) car.speed += 135 * delta;
    else if (brake) {
      if (car.speed > 12) car.speed -= 205 * delta;
      else car.speed -= 90 * delta;
    } else if (car.speed > 0) car.speed = Math.max(0, car.speed - 46 * delta);
    else if (car.speed < 0) car.speed = Math.min(0, car.speed + 46 * delta);

    car.speed = Math.max(-78, Math.min(205, car.speed));
    const speedRatio = Math.min(Math.abs(car.speed) / 205, 1);
    const steering = (left ? -1 : 0) + (right ? 1 : 0);
    if (steering && Math.abs(car.speed) > 2) {
      const reverseDirection = car.speed < 0 ? -1 : 1;
      car.angle += steering * (1.72 - speedRatio * 0.62) * reverseDirection * delta;
    }

    car.x += Math.cos(car.angle) * car.speed * delta;
    car.y += Math.sin(car.angle) * car.speed * delta;

    const course = nearestCoursePoint();
    progress = course.progress;
    progressFill.style.width = `${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%`;

    if (!isVehicleOnTrack()) {
      car.speed *= Math.pow(0.982, delta * 60);
      showWarning("RITIKA! THE ROAD IS OVER THERE!");
    }

    coneStates.forEach((cone) => {
      if (cone.hit) return;
      if (Math.hypot(car.x - cone.x, car.y - cone.y) < 28) {
        cone.hit = true;
        cone.fallen = true;
        hits += 1;
        collisionTextValue();
        car.speed *= 0.28;
        showInstructor(hits >= 3 ? "I think I need a vacation after teaching you." : "That cone was innocent!", hits >= 3 ? "confident" : "surprised");
        if (hits > 5) failLevel();
      }
    });

    barrierStates.forEach((barrier) => {
      if (barrier.hitCooldown > 0) {
        barrier.hitCooldown -= delta;
      }
      const hit = car.x > barrier.x - 28 &&
        car.x < barrier.x + barrier.w + 28 &&
        car.y > barrier.y - 28 &&
        car.y < barrier.y + barrier.h + 28;
      if (hit && barrier.hitCooldown <= 0) {
        barrier.hitCooldown = 1.2;
        car.speed *= 0.25;
        hits += 1;
        collisionTextValue();
        showInstructor("Are you parking the car or decorating the road?", "confident");
        if (hits > 5) failLevel();
      }
    });

    if (progress > 0.12 && progress < 0.58 && Math.abs(car.speed) < 8) {
      if (performance.now() - lastInstructorAt > 9000) {
        showInstructor("Easy! This isn't a racing championship!", "confident");
      }
    }

    const inParking =
      car.x >= config.parking.x &&
      car.x <= config.parking.x + config.parking.w &&
      car.y >= config.parking.y &&
      car.y <= config.parking.y + config.parking.h;
    const correctlyOriented = Math.abs(Math.cos(car.angle)) > 0.72;
    if (inParking && parkingArmed) {
      parkingText.textContent = "CHECKING...";
      if (Math.abs(car.speed) < 8 && correctlyOriented) {
        parkingTime += delta;
      } else {
        parkingTime = 0;
        showInstructor("Are you parking the car or decorating the road?", "wink");
      }
      if (parkingTime >= 2.2) {
        parkingText.textContent = "SUCCESSFUL";
        completeLevel();
      }
    } else {
      parkingText.textContent = "NOT COMPLETED";
      parkingTime = 0;
      if (!inParking) parkingArmed = true;
    }
  }

  function failLevel() {
    if (state !== "playing") return;
    state = "failed";
    car.speed = 0;
    failed.hidden = false;
  }

  function completeLevel() {
    if (state !== "playing") return;
    state = "completed";
    car.speed = 0;
    const completedAt = new Date().toISOString();
    try {
      localStorage.setItem(config.completionKey, "true");
    } catch (error) {
      if (config.finalLevel) {
        console.error("Could not save final-exam completion.", error);
      }
    }
    complete.hidden = false;
    if (config.finalLevel) {
      window.dispatchEvent(
        new CustomEvent("driving-school:final-exam-complete", { detail: { completedAt } }),
      );
    }
  }

  function pauseLevel() {
    if (state !== "playing") return;
    state = "paused";
    car.speed = 0;
    pauseMenu.hidden = false;
  }

  function resumeLevel() {
    if (state !== "paused") return;
    state = "playing";
    pauseMenu.hidden = true;
    previousTime = performance.now();
  }

  function resetAndPlay() {
    pauseMenu.hidden = true;
    failed.hidden = true;
    resetLevel();
    state = "playing";
  }

  function drawWorld() {
    const rect = canvas.getBoundingClientRect();
    const level3Overview = config.number === 3;
    const scale = level3Overview
      ? Math.min(rect.width / COURSE_MAP_WIDTH, rect.height / COURSE_MAP_HEIGHT)
      : Math.max(0.55, Math.min(1.05, Math.min(rect.width / 820, rect.height / 520)));
    const cameraX = level3Overview ? 0 : car ? car.x - rect.width * 0.38 / scale : 300;
    const cameraY = level3Overview ? 0 : car ? car.y - rect.height * 0.52 / scale : 400;
    const offsetX = level3Overview ? (rect.width - COURSE_MAP_WIDTH * scale) / 2 : 0;
    const offsetY = level3Overview ? (rect.height - COURSE_MAP_HEIGHT * scale) / 2 : 0;

    context.clearRect(0, 0, rect.width, rect.height);
    context.save();
    context.translate(offsetX, offsetY);
    context.scale(scale, scale);
    context.translate(-cameraX, -cameraY);
    context.fillStyle = "#5d8e53";
    context.fillRect(0, 0, COURSE_MAP_WIDTH, COURSE_MAP_HEIGHT);
    if (courseMap.complete && courseMap.naturalWidth) {
      context.drawImage(courseMap, 0, 0, COURSE_MAP_WIDTH, COURSE_MAP_HEIGHT);
    }

    context.fillStyle = "rgba(201,166,107,.32)";
    context.fillRect(config.parking.x, config.parking.y, config.parking.w, config.parking.h);
    context.strokeStyle = "#fffdf7";
    context.lineWidth = 5;
    context.strokeRect(config.parking.x, config.parking.y, config.parking.w, config.parking.h);

    coneStates.forEach((cone) => {
      context.save();
      context.translate(cone.x, cone.y);
      context.rotate(cone.fallen ? 1.2 : 0);
      if (coneImage.complete && coneImage.naturalWidth) {
        context.drawImage(coneImage, -26, -26, 52, 52);
      } else {
        context.fillStyle = "#ef7b50";
        context.beginPath();
        context.moveTo(0, -18);
        context.lineTo(12, 9);
        context.lineTo(-12, 9);
        context.closePath();
        context.fill();
      }
      context.restore();
    });

    config.barriers.forEach((barrier) => {
      context.save();
      context.translate(barrier.x + barrier.w / 2, barrier.y + barrier.h / 2);
      context.rotate(barrier.angle);
      if (barrierImage.complete && barrierImage.naturalWidth) {
        context.drawImage(barrierImage, -41, -41, 82, 82);
      } else {
        context.fillStyle = "#ef7b50";
        context.fillRect(-barrier.w / 2, -barrier.h / 2, barrier.w, barrier.h);
        context.strokeStyle = "#fffdf7";
        context.lineWidth = 5;
        context.setLineDash([8, 7]);
        context.strokeRect(-barrier.w / 2, -barrier.h / 2, barrier.w, barrier.h);
      }
      context.restore();
    });

    context.save();
    context.translate(car.x, car.y);
    if (carImage.complete && carImage.naturalWidth) {
      context.rotate(car.angle + Math.PI / 2);
      context.fillStyle = "rgba(16,24,39,.22)";
      context.beginPath();
      context.ellipse(3, 5, 28, 22, 0, 0, Math.PI * 2);
      context.fill();
      context.drawImage(carImage, -34, -34, 68, 68);
    } else {
      context.rotate(car.angle);
      context.fillStyle = "rgba(16,24,39,.22)";
      context.fillRect(-21, -24, 46, 54);
      context.fillStyle = "#e95650";
      context.strokeStyle = "#263d55";
      context.lineWidth = 3;
      context.beginPath();
      context.roundRect(-27, -18, 54, 36, 11);
      context.fill();
      context.stroke();
      context.fillStyle = "#89b3bc";
      context.fillRect(-8, -15, 22, 30);
      context.fillStyle = "#fff8ba";
      context.fillRect(18, -12, 5, 8);
      context.fillRect(18, 4, 5, 8);
    }
    context.restore();

    context.restore();
  }

  function gameLoop(time) {
    frameId = requestAnimationFrame(gameLoop);
    if (document.hidden) {
      previousTime = time;
      return;
    }
    if (state === "playing") {
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      updatePhysics(delta);
    } else {
      previousTime = time;
    }
    drawWorld();
  }

  function syncControl(element, controlName) {
    element.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      element.setPointerCapture?.(event.pointerId);
      controls[controlName] = true;
    });
    element.addEventListener("pointerup", () => { controls[controlName] = false; });
    element.addEventListener("pointercancel", () => { controls[controlName] = false; });
    element.addEventListener("lostpointercapture", () => { controls[controlName] = false; });
  }

  scene.querySelectorAll("[data-driving-control]").forEach((element) => {
    syncControl(element, element.dataset.drivingControl);
  });

  const keydownHandler = (event) => {
    if (state !== "playing" && event.key !== "Escape") return;
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
      event.preventDefault();
      keys.add(key);
    }
    if (event.key === "Escape" && state === "playing") pauseLevel();
  };
  const keyupHandler = (event) => keys.delete(event.key.toLowerCase());
  const blurHandler = () => {
    keys.clear();
    Object.keys(controls).forEach((key) => { controls[key] = false; });
  };
  window.addEventListener("keydown", keydownHandler);
  window.addEventListener("keyup", keyupHandler);
  window.addEventListener("blur", blurHandler);

  const resizeObserver = new ResizeObserver(() => {
    resizeCanvas();
  });
  resizeObserver.observe(canvas);

  startButton.addEventListener("click", () => {
    intro.hidden = true;
    state = "playing";
    previousTime = performance.now();
    showInstructor(config.startInstructorMessage, "happy");
  });
  pauseButton.addEventListener("click", pauseLevel);
  resumeButton.addEventListener("click", resumeLevel);
  restartButton.addEventListener("click", resetAndPlay);
  retryButton.addEventListener("click", resetAndPlay);
  if (config.nextEvent) {
    nextButton.addEventListener("click", () => {
      if (state !== "completed") return;
      try {
        localStorage.setItem(config.completionKey, "true");
      } catch {
        // Completion remains available in memory.
      }
      scene.classList.add("is-leaving");
      window.dispatchEvent(new CustomEvent(config.nextEvent));
    });
  }

  function updateOrientation(isLandscape) {
    if (!started) return;
    if (isLandscape) {
      gate.hidden = true;
      scene.hidden = false;
      scene.classList.remove("is-paused");
      if (state === "paused-by-portrait") {
        state = portraitPreviousState || "intro";
        previousTime = performance.now();
      }
    } else {
      portraitPreviousState = state;
      if (state === "playing" || state === "intro") {
        state = "paused-by-portrait";
        if (car) car.speed = 0;
      }
      scene.hidden = true;
      scene.classList.add("is-paused");
      gate.hidden = false;
    }
  }

  function startLevel() {
    if (started) return;
    started = true;
    state = "intro";
    resetLevel();
    if (scene03) scene03.classList.add("is-leaving");
    if (!isLandscapeOrientation()) {
      scene.hidden = true;
      gate.hidden = false;
      scene.classList.add("is-paused");
    } else {
      scene.hidden = false;
      gate.hidden = true;
      scene.classList.remove("is-paused");
    }
    intro.hidden = false;
    resizeCanvas();
    introText.textContent = config.introMessages[0];

    const introTimer = window.setTimeout(() => {
      if (state !== "intro") return;
      introText.textContent = config.introMessages[1];
    }, reducedMotion.matches ? 0 : 1800);

    const thirdTimer = window.setTimeout(() => {
      if (state !== "intro") return;
      introText.textContent = config.introMessages[2];
    }, reducedMotion.matches ? 0 : 3600);

    cleanupOrientation?.();
    cleanupOrientation = addOrientationListeners(updateOrientation);
    frameId = requestAnimationFrame(gameLoop);
  }

  window.addEventListener(config.startEvent, startLevel);
  window.addEventListener("beforeunload", () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
    cleanupOrientation?.();
    resizeObserver.disconnect();
    window.removeEventListener("keydown", keydownHandler);
    window.removeEventListener("keyup", keyupHandler);
    window.removeEventListener("blur", blurHandler);
  });
}
