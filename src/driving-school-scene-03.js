import { addOrientationListeners, isLandscapeOrientation } from "./orientation-gate.js";
import { drivingSchoolAssets, level1RoadMap, level1RoadLayout } from "./drivingSchoolAssetMap.js";

const COURSE_TILE_SIZE = level1RoadLayout.tileSize;

const COURSE_POINTS = [
  { x: 1000, y: 1315 },
  { x: 580, y: 1315 },
  { x: 280, y: 1220 },
  { x: 210, y: 980 },
  { x: 210, y: 760 },
  { x: 460, y: 760 },
  { x: 740, y: 760 },
  { x: 1060, y: 760 },
  { x: 1550, y: 760 },
  { x: 1585, y: 520 },
  { x: 1585, y: 240 },
];

const ROAD_TILES = level1RoadMap.map((tile) => ({
  asset: drivingSchoolAssets.roads[tile.asset].split("/").pop(),
  x: tile.x,
  y: tile.y,
  rotation: tile.rotation,
}));

const CONES = [
  { x: 640, y: 1315, fallen: false, hit: false },
  { x: 210, y: 880, fallen: false, hit: false },
  { x: 1220, y: 760, fallen: false, hit: false },
];

const PARKING_ZONE = level1RoadLayout.parking;
const ROAD_GUIDE_BARRIERS = [];

export function initializeDrivingSchoolScene03() {
  const screen = document.querySelector(".screen--driving-school-scene");
  if (!screen) return;

  const gate = screen.querySelector(".driving-orientation-gate");
  const scene02 = screen.querySelector(".driving-scene-02");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const scene = document.createElement("section");
  scene.className = "driving-scene-03";
  scene.hidden = true;
  scene.setAttribute("aria-label", "Beginner driving lesson");
  scene.innerHTML = `
    <canvas class="driving-scene-03__canvas" aria-label="Top-down driving course"></canvas>
    <header class="driving-scene-03__hud">
      <div class="driving-scene-03__title">
        <span>BEGINNER LESSON</span>
        <div class="driving-scene-03__progress"><i></i></div>
      </div>
      <p class="driving-scene-03__collisions">CONES: <strong>0 / 3</strong></p>
      <p class="driving-scene-03__speed">SPEED: <strong>0 KM/H</strong></p>
      <button type="button" class="driving-scene-03__pause" data-driving-pause aria-label="Pause lesson">Ⅱ</button>
    </header>
    <div class="driving-scene-03__instructor" role="status" aria-live="polite">
      <img src="./public/assets/driving-school/instructor-main.png" alt="" draggable="false" />
      <p>Look at you! Actually moving!</p>
    </div>
    <div class="driving-scene-03__road-warning" hidden>RITIKA, THE ROAD IS OVER THERE!</div>
    <div class="driving-scene-03__controls" aria-label="Driving controls">
      <div class="driving-scene-03__steering">
        <button type="button" data-driving-control="left" aria-label="Steer left"><img src="./public/assets/driving-school/left-button.png" alt="" draggable="false" /></button>
        <button type="button" data-driving-control="right" aria-label="Steer right"><img src="./public/assets/driving-school/right-button.png" alt="" draggable="false" /></button>
      </div>
      <div class="driving-scene-03__pedals">
        <button type="button" data-driving-control="brake" aria-label="Brake or reverse"><img src="./public/assets/driving-school/reverse-button.png" alt="" draggable="false" /></button>
        <button type="button" data-driving-control="accelerate" aria-label="Accelerate"><img src="./public/assets/driving-school/accelerate-button.png" alt="" draggable="false" /></button>
      </div>
    </div>
    <div class="driving-scene-03__tutorial" role="dialog" aria-modal="true">
      <img src="./public/assets/driving-school/instructor-main.png" alt="" draggable="false" />
      <div>
        <p>Alright, Ritika. Let's start with the basics.</p>
        <p>First, get comfortable with your car.</p>
        <p>Your first mission is easy. Follow the road, avoid the cones and reach the parking area.</p>
        <button type="button" data-driving-start>LET'S DRIVE!</button>
      </div>
    </div>
    <div class="driving-scene-03__pause-menu" role="dialog" aria-modal="true" hidden>
      <p>LESSON PAUSED</p>
      <button type="button" data-driving-resume>RESUME</button>
      <button type="button" data-driving-restart>RESTART</button>
    </div>
    <div class="driving-scene-03__failed" role="dialog" aria-modal="true" hidden>
      <p>THAT WAS... A LOT OF CONES.</p>
      <p>The cones are filing a very serious complaint.</p>
      <button type="button" data-driving-retry>TRY AGAIN</button>
    </div>
    <div class="driving-scene-03__complete" role="dialog" aria-modal="true" hidden>
      <div class="driving-scene-03__confetti"></div>
      <p>WAIT! You actually did it!</p>
      <p>I wasn't expecting that!</p>
      <h2>BEGINNER LESSON COMPLETED</h2>
      <button type="button" data-driving-next>CONTINUE TO LEVEL 2</button>
    </div>
  `;
  screen.append(scene);

  const canvas = scene.querySelector(".driving-scene-03__canvas");
  const context = canvas.getContext("2d");
  const progressFill = scene.querySelector(".driving-scene-03__progress i");
  const collisionsText = scene.querySelector(".driving-scene-03__collisions strong");
  const speedText = scene.querySelector(".driving-scene-03__speed strong");
  const pauseButton = scene.querySelector("[data-driving-pause]");
  const instructor = scene.querySelector(".driving-scene-03__instructor");
  const instructorText = instructor.querySelector("p");
  const roadWarning = scene.querySelector(".driving-scene-03__road-warning");
  const tutorial = scene.querySelector(".driving-scene-03__tutorial");
  const startButton = scene.querySelector("[data-driving-start]");
  const pauseMenu = scene.querySelector(".driving-scene-03__pause-menu");
  const resumeButton = scene.querySelector("[data-driving-resume]");
  const restartButton = scene.querySelector("[data-driving-restart]");
  const failed = scene.querySelector(".driving-scene-03__failed");
  const retryButton = scene.querySelector("[data-driving-retry]");
  const complete = scene.querySelector(".driving-scene-03__complete");
  const nextButton = scene.querySelector("[data-driving-next]");

  let frameId = null;
  let previousTime = 0;
  let cleanupOrientation = null;
  let portraitPreviousState = null;
  let state = "idle";
  let started = false;
  let coneHits = 0;
  let progress = 0;
  let parkingTime = 0;
  let instructorTimer = null;
  let warningTimer = null;
  let lastInstructorAt = 0;
  let car = null;
  let cones = [];
  let hasMovedOnce = false;
  let camX = level1RoadLayout.start.x;
  let camY = level1RoadLayout.start.y;
  const controls = { accelerate: false, brake: false, left: false, right: false };
  const keys = new Set();


  function resetGame() {
    car = {
      x: level1RoadLayout.start.x,
      y: level1RoadLayout.start.y,
      angle: level1RoadLayout.start.angle,
      speed: 0,
      width: 34,
      length: 54,
      wheelSpeed: 0,
    };
    coneHits = 0;
    progress = 0;
    parkingTime = 0;
    hasMovedOnce = false;
    camX = car.x;
    camY = car.y;
    cones = CONES.map((cone) => ({ ...cone }));
    ROAD_GUIDE_BARRIERS.forEach((barrier) => {
      barrier.hit = false;
    });
    collisionsText.textContent = "0 / 3";
    if (speedText) speedText.textContent = "0 KM/H";
    progressFill.style.width = "0%";
    roadWarning.hidden = true;
    hideInstructor();
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(rect.width * pixelRatio));
    canvas.height = Math.max(1, Math.round(rect.height * pixelRatio));
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function pathSegments() {
    const segments = [];
    for (let index = 0; index < COURSE_POINTS.length - 1; index += 1) {
      const start = COURSE_POINTS[index];
      const end = COURSE_POINTS[index + 1];
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const length = Math.hypot(dx, dy);
      segments.push({ start, end, dx, dy, length });
    }
    return segments;
  }

  function courseProgress() {
    const segments = pathSegments();
    let cumulativeBefore = 0;
    let totalLength = 0;
    segments.forEach((segment) => { totalLength += segment.length; });

    let nearestDistance = Infinity;
    let nearestProgress = 0;
    segments.forEach((segment) => {
      const t = Math.max(
        0,
        Math.min(
          1,
          ((car.x - segment.start.x) * segment.dx + (car.y - segment.start.y) * segment.dy) /
            (segment.length * segment.length),
        ),
      );
      const px = segment.start.x + segment.dx * t;
      const py = segment.start.y + segment.dy * t;
      const distance = Math.hypot(car.x - px, car.y - py);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestProgress = cumulativeBefore + segment.length * t;
      }
      cumulativeBefore += segment.length;
    });
    return nearestDistance < 260 ? nearestProgress / totalLength : 0;
  }

  function roadDistance() {
    let nearest = Infinity;
    pathSegments().forEach((segment) => {
      const t = Math.max(
        0,
        Math.min(
          1,
          ((car.x - segment.start.x) * segment.dx + (car.y - segment.start.y) * segment.dy) /
            (segment.length * segment.length),
        ),
      );
      const px = segment.start.x + segment.dx * t;
      const py = segment.start.y + segment.dy * t;
      nearest = Math.min(nearest, Math.hypot(car.x - px, car.y - py));
    });
    return nearest;
  }

  function showInstructor(message, expression = "main", duration = 2600) {
    const now = performance.now();
    if (now - lastInstructorAt < 900 && !expression) return;
    lastInstructorAt = now;
    instructorText.textContent = message;
    const image = instructor.querySelector("img");
    const allowed = ["main", "smile", "confident", "wink", "happy", "surprised"];
    const name = allowed.includes(expression) ? expression : "main";
    image.src = `./public/assets/driving-school/instructor-${name}.png`;
    instructor.classList.add("is-visible");
    if (instructorTimer !== null) window.clearTimeout(instructorTimer);
    instructorTimer = window.setTimeout(() => {
      instructor.classList.remove("is-visible");
    }, duration);
  }

  function hideInstructor() {
    if (instructorTimer !== null) window.clearTimeout(instructorTimer);
    instructorTimer = null;
    instructor.classList.remove("is-visible");
  }

  function showRoadWarning() {
    roadWarning.hidden = false;
    if (warningTimer !== null) window.clearTimeout(warningTimer);
    warningTimer = window.setTimeout(() => {
      roadWarning.hidden = true;
    }, 1800);
  }

  function updatePhysics(delta) {
    const accelerate = controls.accelerate || keys.has("arrowup") || keys.has("w");
    const brake = controls.brake || keys.has("arrowdown") || keys.has("s");
    const left = controls.left || keys.has("arrowleft") || keys.has("a");
    const right = controls.right || keys.has("arrowright") || keys.has("d");

    const acceleration = 135;
    const braking = 205;
    const reverseAcceleration = 90;
    const maximumForward = 205;
    const maximumReverse = -78;
    const rollingResistance = 46;

    if (accelerate) {
      car.speed += acceleration * delta;
    } else if (brake) {
      if (car.speed > 12) car.speed -= braking * delta;
      else car.speed -= reverseAcceleration * delta;
    } else {
      if (car.speed > 0) car.speed = Math.max(0, car.speed - rollingResistance * delta);
      else if (car.speed < 0) car.speed = Math.min(0, car.speed + rollingResistance * delta);
    }

    car.speed = Math.max(maximumReverse, Math.min(maximumForward, car.speed));

    const speedRatio = Math.min(Math.abs(car.speed) / maximumForward, 1);
    const steering = (left ? -1 : 0) + (right ? 1 : 0);
    if (steering !== 0 && Math.abs(car.speed) > 2) {
      const reverseDirection = car.speed < 0 ? -1 : 1;
      const steeringRate = 1.72 - speedRatio * 0.62;
      car.angle += steering * steeringRate * reverseDirection * delta;
    }

    car.x = Math.max(80, Math.min(level1RoadLayout.mapSize.width - 80, car.x + Math.cos(car.angle) * car.speed * delta));
    car.y = Math.max(80, Math.min(level1RoadLayout.mapSize.height - 80, car.y + Math.sin(car.angle) * car.speed * delta));

    if (speedText) {
      speedText.textContent = `${Math.round(Math.abs(car.speed) * 0.28)} KM/H`;
    }
    if (!hasMovedOnce && Math.abs(car.speed) > 25) {
      hasMovedOnce = true;
      showInstructor("Look at you! Actually moving!", "happy");
    }

    if (roadDistance() > 145) {
      car.speed *= Math.pow(0.97, delta * 60);
      showRoadWarning();
    }

    cones.forEach((cone) => {
      if (cone.hit) return;
      if (Math.hypot(car.x - cone.x, car.y - cone.y) < 34) {
        cone.hit = true;
        cone.fallen = true;
        coneHits += 1;
        collisionsText.textContent = `${coneHits} / 3`;
        car.speed *= 0.3;
        showInstructor("That cone had a family!", "surprised");
        if (coneHits >= 3) failGame();
      }
    });

    progress = courseProgress();
    progressFill.style.width = `${Math.round(progress * 100)}%`;

    if (hasMovedOnce && progress > 0.08 && progress < 0.72 && Math.abs(car.speed) < 8) {
      if (performance.now() - lastInstructorAt > 9000) {
        showInstructor("Is the car moving or are we sightseeing?", "confident");
      }
    }

    const inParking =
      car.x >= PARKING_ZONE.x &&
      car.x <= PARKING_ZONE.x + PARKING_ZONE.w &&
      car.y >= PARKING_ZONE.y &&
      car.y <= PARKING_ZONE.y + PARKING_ZONE.h &&
      Math.abs(car.speed) < 12;
    if (inParking) {
      parkingTime += delta;
      if (parkingTime >= level1RoadLayout.parking.holdSeconds) completeGame();
    } else {
      parkingTime = 0;
    }

    // Smooth follow-cam with forward look-ahead
    const lookAhead = Math.min(95, Math.abs(car.speed) * 0.45);
    const targetCamX = car.x + Math.cos(car.angle) * lookAhead;
    const targetCamY = car.y + Math.sin(car.angle) * lookAhead;
    const lerpFactor = Math.min(1, delta * 6.5);
    camX += (targetCamX - camX) * lerpFactor;
    camY += (targetCamY - camY) * lerpFactor;
  }

  function failGame() {
    if (state !== "playing") return;
    state = "failed";
    car.speed = 0;
    failed.hidden = false;
  }

  function completeGame() {
    if (state !== "playing") return;
    state = "completed";
    car.speed = 0;
    try {
      localStorage.setItem("ritika-driving-school:beginner-complete", "true");
    } catch {
      // Completion remains in memory if storage is unavailable.
    }
    complete.hidden = false;
  }

  function pauseGame() {
    if (state !== "playing") return;
    state = "paused";
    car.speed = 0;
    pauseMenu.hidden = false;
  }

  function resumeGame() {
    if (state !== "paused") return;
    state = "playing";
    pauseMenu.hidden = true;
    previousTime = performance.now();
  }

  function beginPlaying() {
    tutorial.hidden = true;
    state = "playing";
    previousTime = performance.now();
    showInstructor("Hold Gas (↑ / W) and follow the golden route!", "smile", 2400);
  }

  function resizeAndDraw() {
    resizeCanvas();
  }

  function drawRoadLine(start, end) {
    context.save();
    context.setLineDash([20, 18]);
    context.lineWidth = 4;
    context.strokeStyle = "#f7dfa3";
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
    context.restore();

    // Compact Minimap (top-right under pause)
    if (car && rect.width > 480) {
      const mmW = 136;
      const mmH = 76;
      const mmX = rect.width - mmW - 16;
      const mmY = 74;
      context.save();
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.fillStyle = "rgba(16, 24, 39, 0.78)";
      context.strokeStyle = "#c9a66b";
      context.lineWidth = 2;
      context.beginPath();
      context.roundRect(mmX, mmY, mmW, mmH, 8);
      context.fill();
      context.stroke();

      const sx = mmW / level1RoadLayout.mapSize.width;
      const sy = mmH / level1RoadLayout.mapSize.height;

      // Route on minimap
      context.strokeStyle = "rgba(247, 223, 163, 0.65)";
      context.lineWidth = 2.5;
      context.beginPath();
      COURSE_POINTS.forEach((pt, idx) => {
        const px = mmX + pt.x * sx;
        const py = mmY + pt.y * sy;
        if (idx === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      });
      context.stroke();

      // Parking P dot
      context.fillStyle = "#76ff03";
      context.fillRect(
        mmX + PARKING_ZONE.x * sx,
        mmY + PARKING_ZONE.y * sy,
        Math.max(6, PARKING_ZONE.w * sx),
        Math.max(6, PARKING_ZONE.h * sy),
      );

      // Live car dot
      context.fillStyle = "#ef5350";
      context.beginPath();
      context.arc(mmX + car.x * sx, mmY + car.y * sy, 4, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  function drawWorld() {
    const rect = canvas.getBoundingClientRect();
    const pixelRatio = canvas.width / Math.max(rect.width, 1);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);

    const loadedImages = drawWorld.loadedImages || (drawWorld.loadedImages = new Map());
    const assetFiles = [
      ...new Set([
        ...ROAD_TILES.map((tile) => tile.asset),
        drivingSchoolAssets.vehicle.player.split("/").pop(),
        drivingSchoolAssets.obstacles.cone.split("/").pop(),
        drivingSchoolAssets.obstacles.stopSign.split("/").pop(),
        drivingSchoolAssets.obstacles.parkingSign.split("/").pop(),
        drivingSchoolAssets.obstacles.arrowSign.split("/").pop(),
        drivingSchoolAssets.obstacles.barrier.split("/").pop(),
        drivingSchoolAssets.environment.building.split("/").pop(),
        drivingSchoolAssets.instructor.idle.split("/").pop(),
        drivingSchoolAssets.obstacles.tyres.split("/").pop(),
        drivingSchoolAssets.obstacles.finishFlag.split("/").pop(),
      ]),
    ];
    assetFiles.forEach((fileName) => {
      if (!loadedImages.has(fileName)) {
        const image = new Image();
        image.src = `./public/assets/driving-school/${fileName}`;
        loadedImages.set(fileName, image);
      }
    });

    if (!loadedImages.has("MAP.png")) {
      const mapImage = new Image();
      mapImage.src = "./public/assets/driving-school/MAP.png";
      loadedImages.set("MAP.png", mapImage);
    }

    const drawAsset = (fileName, x, y, width, height, rotation = 0) => {
      const image = loadedImages.get(fileName);
      if (!image?.complete || !image.naturalWidth) return;
      context.save();
      context.translate(x, y);
      context.rotate(rotation);
      context.drawImage(image, -width / 2, -height / 2, width, height);
      context.restore();
    };

    const mapImage = loadedImages.get("MAP.png");
    if (mapImage?.complete && mapImage.naturalWidth) {
      const zoom = 1.05;
      const sourceWidth = Math.min(level1RoadLayout.mapSize.width, rect.width / zoom);
      const sourceHeight = Math.min(level1RoadLayout.mapSize.height, rect.height / zoom);
      const targetX = camX || car?.x || level1RoadLayout.start.x;
      const targetY = camY || car?.y || level1RoadLayout.start.y;
      const sourceX = Math.max(
        0,
        Math.min(
          level1RoadLayout.mapSize.width - sourceWidth,
          targetX - sourceWidth * 0.5,
        ),
      );
      const sourceY = Math.max(
        0,
        Math.min(
          level1RoadLayout.mapSize.height - sourceHeight,
          targetY - sourceHeight * 0.52,
        ),
      );

      context.drawImage(
        mapImage,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        rect.width,
        rect.height,
      );

      const screenScaleX = rect.width / sourceWidth;
      const screenScaleY = rect.height / sourceHeight;
      context.setTransform(
        screenScaleX * pixelRatio,
        0,
        0,
        screenScaleY * pixelRatio,
        -sourceX * screenScaleX * pixelRatio,
        -sourceY * screenScaleY * pixelRatio,
      );
    }

    // Subtle golden route guide line
    context.save();
    context.strokeStyle = "rgba(247, 223, 163, 0.32)";
    context.lineWidth = 8;
    context.setLineDash([22, 18]);
    context.lineCap = "round";
    context.beginPath();
    COURSE_POINTS.forEach((pt, idx) => {
      if (idx === 0) context.moveTo(pt.x, pt.y);
      else context.lineTo(pt.x, pt.y);
    });
    context.stroke();
    context.restore();

    drawAsset("driving-school-building.png", 1180, 1080, 190, 190);
    drawAsset("flag.png", level1RoadLayout.finish.x, level1RoadLayout.finish.y - 78, 56, 56);
    drawAsset("parking.png", level1RoadLayout.parking.x - 45, level1RoadLayout.parking.y + 40, 74, 74);

    // Animated Parking Zone
    const pulse = 0.24 + Math.sin(performance.now() * 0.004) * 0.08;
    context.fillStyle = `rgba(201, 166, 107, ${pulse})`;
    context.fillRect(PARKING_ZONE.x, PARKING_ZONE.y, PARKING_ZONE.w, PARKING_ZONE.h);
    context.strokeStyle = parkingTime > 0 ? "#76ff03" : "#fffdf7";
    context.lineWidth = 5;
    context.strokeRect(PARKING_ZONE.x, PARKING_ZONE.y, PARKING_ZONE.w, PARKING_ZONE.h);
    context.fillStyle = "#fffdf7";
    context.font = "800 36px Inter, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("P", PARKING_ZONE.x + PARKING_ZONE.w / 2, PARKING_ZONE.y + PARKING_ZONE.h / 2);

    if (parkingTime > 0) {
      const holdRatio = Math.min(1, parkingTime / level1RoadLayout.parking.holdSeconds);
      context.strokeStyle = "#76ff03";
      context.lineWidth = 8;
      context.beginPath();
      context.arc(
        PARKING_ZONE.x + PARKING_ZONE.w / 2,
        PARKING_ZONE.y + PARKING_ZONE.h / 2,
        52,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * holdRatio,
      );
      context.stroke();
    }

    ROAD_GUIDE_BARRIERS.forEach((barrier) => {
      const barrierImage = drawWorld.loadedImages?.get("baricate.png");
      context.save();
      context.translate(barrier.x, barrier.y);
      context.rotate(barrier.angle);
      if (barrierImage?.complete && barrierImage.naturalWidth) {
        context.drawImage(barrierImage, -85, -70, 170, 140);
      }
      context.restore();
    });

    cones.forEach((cone) => {
      context.save();
      context.translate(cone.x, cone.y);
      context.rotate(cone.fallen ? 1.25 : 0);
      const coneImage = drawWorld.loadedImages?.get("cones.png");
      if (coneImage?.complete && coneImage.naturalWidth) {
        context.drawImage(coneImage, -32, -32, 64, 64);
      } else {
        context.fillStyle = "#ef7b50";
        context.beginPath();
        context.moveTo(0, -18);
        context.lineTo(13, 9);
        context.lineTo(-13, 9);
        context.closePath();
        context.fill();
      }
      context.restore();
    });

    if (car) {
      context.save();
      context.translate(car.x, car.y);
      context.rotate(car.angle + Math.PI / 2);
      context.fillStyle = "rgba(16,24,39,.24)";
      context.beginPath();
      context.ellipse(4, 8, 38, 24, 0, 0, Math.PI * 2);
      context.fill();
      const carImage = drawWorld.loadedImages?.get("car.png");
      if (carImage?.complete && carImage.naturalWidth) {
        context.drawImage(carImage, -48, -48, 96, 96);
      } else {
        context.fillStyle = "#e95650";
        context.strokeStyle = "#263d55";
        context.lineWidth = 3;
        context.beginPath();
        context.roundRect(-27, -18, 54, 36, 11);
        context.fill();
        context.stroke();
      }
      context.restore();
    }

    context.restore();

    // Compact Minimap (top-right under pause)
    if (car && rect.width > 480) {
      const mmW = 136;
      const mmH = 76;
      const mmX = rect.width - mmW - 16;
      const mmY = 74;
      context.save();
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.fillStyle = "rgba(16, 24, 39, 0.78)";
      context.strokeStyle = "#c9a66b";
      context.lineWidth = 2;
      context.beginPath();
      context.roundRect(mmX, mmY, mmW, mmH, 8);
      context.fill();
      context.stroke();

      const sx = mmW / level1RoadLayout.mapSize.width;
      const sy = mmH / level1RoadLayout.mapSize.height;

      // Route on minimap
      context.strokeStyle = "rgba(247, 223, 163, 0.65)";
      context.lineWidth = 2.5;
      context.beginPath();
      COURSE_POINTS.forEach((pt, idx) => {
        const px = mmX + pt.x * sx;
        const py = mmY + pt.y * sy;
        if (idx === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      });
      context.stroke();

      // Parking P dot
      context.fillStyle = "#76ff03";
      context.fillRect(
        mmX + PARKING_ZONE.x * sx,
        mmY + PARKING_ZONE.y * sy,
        Math.max(6, PARKING_ZONE.w * sx),
        Math.max(6, PARKING_ZONE.h * sy),
      );

      // Live car dot
      context.fillStyle = "#ef5350";
      context.beginPath();
      context.arc(mmX + car.x * sx, mmY + car.y * sy, 4, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  function gameLoop(time) {
    frameId = requestAnimationFrame(gameLoop);
    if (document.hidden) {
      previousTime = time;
      return;
    }
    if (state !== "playing") {
      previousTime = time;
      drawWorld();
      return;
    }

    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    updatePhysics(delta);
    drawWorld();
  }

  function syncControl(element, controlName) {
    const setControl = (value) => {
      controls[controlName] = value;
    };
    element.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      element.setPointerCapture?.(event.pointerId);
      setControl(true);
    });
    element.addEventListener("pointerup", () => setControl(false));
    element.addEventListener("pointercancel", () => setControl(false));
    element.addEventListener("lostpointercapture", () => setControl(false));
  }

  scene.querySelectorAll("[data-driving-control]").forEach((control) => {
    syncControl(control, control.dataset.drivingControl);
  });

  const keydownHandler = (event) => {
    if (state !== "playing" && event.key !== "Escape") return;
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
      event.preventDefault();
      keys.add(key);
    }
    if (event.key === "Escape" && state === "playing") pauseGame();
  };

  const keyupHandler = (event) => {
    keys.delete(event.key.toLowerCase());
  };

  const blurHandler = () => {
    keys.clear();
    Object.keys(controls).forEach((control) => {
      controls[control] = false;
    });
  };

  window.addEventListener("keydown", keydownHandler);
  window.addEventListener("keyup", keyupHandler);
  window.addEventListener("blur", blurHandler);

  const resizeObserver = new ResizeObserver(resizeAndDraw);
  resizeObserver.observe(canvas);

  startButton.addEventListener("click", beginPlaying);
  pauseButton.addEventListener("click", pauseGame);
  resumeButton.addEventListener("click", resumeGame);
  restartButton.addEventListener("click", () => {
    pauseMenu.hidden = true;
    resetGame();
    state = "playing";
  });
  retryButton.addEventListener("click", () => {
    failed.hidden = true;
    resetGame();
    state = "playing";
  });
  nextButton.addEventListener("click", () => {
    if (state !== "completed") return;
    try {
      localStorage.setItem("ritika-driving-school:scene03-complete", "true");
    } catch {
      // Completion remains in memory if storage is unavailable.
    }
    scene.classList.add("is-leaving");
    window.dispatchEvent(new CustomEvent("driving-school:scene04-ready"));
  });

  function updateOrientation(isLandscape) {
    if (!started) return;
    if (isLandscape) {
      gate.hidden = true;
      scene.hidden = false;
      scene.classList.remove("is-paused");
      if (state === "paused-by-portrait") {
        state = portraitPreviousState || "tutorial";
        previousTime = performance.now();
      }
    } else {
      portraitPreviousState = state;
      if (state === "playing") {
        state = "paused-by-portrait";
        car.speed = 0;
      } else if (state === "idle" || state === "tutorial" || state === "paused") {
        state = "paused-by-portrait";
      }
      scene.classList.add("is-paused");
      gate.hidden = false;
    }
  }

  function startScene03() {
    if (started) return;
    started = true;
    state = "tutorial";
    resetGame();
    const mapImage = new Image();
    mapImage.src = "./public/assets/driving-school/MAP.png";
    mapImage.onload = () => {
      const loadedImages = drawWorld.loadedImages || (drawWorld.loadedImages = new Map());
      loadedImages.set("MAP.png", mapImage);
    };
    scene02?.classList.add("is-leaving");
    gate.hidden = true;
    scene.hidden = false;
    scene.classList.remove("is-paused");
    tutorial.hidden = false;
    resizeAndDraw();

    cleanupOrientation?.();
    cleanupOrientation = addOrientationListeners(updateOrientation);
    frameId = requestAnimationFrame(gameLoop);
  }

  window.addEventListener("driving-school:scene03-ready", startScene03);

  window.addEventListener("beforeunload", () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
    cleanupOrientation?.();
    resizeObserver.disconnect();
    window.removeEventListener("keydown", keydownHandler);
    window.removeEventListener("keyup", keyupHandler);
    window.removeEventListener("blur", blurHandler);
  });
}
