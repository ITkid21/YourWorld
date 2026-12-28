import { createJourneyScreens } from "./screens.js";
import { initializeEarthViews } from "./earth.js";
import { initializeIslandViews } from "./island.js";
import { initializeDrivingSchoolScene } from "./driving-school-scene.js";
import { initializeDrivingSchoolScene02 } from "./driving-school-scene-02.js";
import { initializeDrivingSchoolScene03 } from "./driving-school-scene-03.js";
import { initializeDrivingSchoolLevel2, initializeDrivingSchoolLevel3 } from "./driving-school-level-2.js";
import { initializeDrivingSchoolGraduation } from "./driving-school-graduation.js";
import { initializeHeadDancer } from "./head-dancer.js";
import { initializeFoodRepublic } from "./food-republic.js";
import { initializeCookingSurvival } from "./cooking-survival.js";

const starPositions = [
  [34.1795, 60.641, 2.20513, 1],
  [132.3077, 211.6923, 1.10256, 2],
  [230.4359, 362.7436, 1.10256, 3],
  [328.5641, 513.7949, 1.10256, 4],
  [2.20513, 664.8462, 1.10256, 5],
  [100.3333, 143.3333, 2.20513, 6],
  [198.4615, 294.3846, 1.10256, 3],
  [296.5897, 445.4359, 1.10256, 4],
  [394.7179, 596.4872, 1.10256, 5],
  [68.359, 74.9744, 1.10256, 2],
  [166.4872, 226.0256, 2.20513, 7],
  [264.6154, 377.0769, 1.10256, 4],
  [362.7436, 528.1282, 1.10256, 5],
  [36.3846, 679.1795, 1.10256, 2],
  [134.5128, 157.6667, 1.10256, 3],
  [232.641, 308.7179, 2.20513, 8],
  [330.7692, 459.7692, 1.10256, 5],
  [4.41026, 610.8205, 1.10256, 2],
  [102.5385, 89.3077, 1.10256, 3],
  [200.6667, 240.359, 1.10256, 4],
  [298.7949, 391.4103, 2.20513, 1],
  [396.9231, 542.4615, 1.10256, 2],
  [70.5641, 693.5128, 1.10256, 3],
  [168.6923, 172, 1.10256, 4],
  [266.8205, 323.0513, 1.10256, 5],
  [364.9487, 474.1026, 2.20513, 6],
  [38.5897, 625.1538, 1.10256, 3],
  [136.7179, 103.641, 1.10256, 4],
  [234.8462, 254.6923, 1.10256, 5],
  [332.9744, 405.7436, 1.10256, 2],
  [6.61538, 556.7949, 2.20513, 7],
  [104.7436, 707.8462, 1.10256, 4],
  [202.8718, 186.3333, 1.10256, 5],
  [301, 337.3846, 1.10256, 2],
];

const experience = document.querySelector("#experience");
createJourneyScreens();
initializeEarthViews();
initializeIslandViews();
initializeDrivingSchoolScene();
initializeDrivingSchoolScene02();
initializeDrivingSchoolScene03();
initializeDrivingSchoolLevel2();
initializeDrivingSchoolLevel3();
initializeDrivingSchoolGraduation();
initializeHeadDancer();
initializeFoodRepublic();
initializeCookingSurvival();

const starfield = document.querySelector(".screen--invitation .starfield");
const starScales = [0.75, 1, 1.22, 1.55];
const starBrightness = [0.55, 0.72, 0.9, 1];
starPositions.forEach(([x, y, size, asset]) => {
  const depth = (asset - 1) % starScales.length;
  const starSize = size * starScales[depth];
  const star = document.createElement("img");
  star.src = `./src/assets/star-${asset}.svg`;
  star.alt = "";
  star.setAttribute("aria-hidden", "true");
  star.draggable = false;
  star.style.left = `${(x / 430) * 100}%`;
  star.style.top = `${(y / 932) * 100}%`;
  star.style.width = `${(starSize / 430) * 100}cqw`;
  star.style.height = `${(starSize / 430) * 100}cqw`;
  star.style.opacity = String(starBrightness[depth]);
  if (depth === 3) {
    star.style.filter = "drop-shadow(0 0 2px rgb(143 190 255 / 48%))";
  }
  starfield.append(star);
});

const routes = {
  invitation: { screen: "invitation" },
  "boarding-pass": { screen: "boarding-pass" },
  "world-map": { screen: "world-map" },
  ambition: { screen: "ambition" },
  "quiet-kingdom": { screen: "quiet-kingdom" },
  "chaos-club": { screen: "chaos-club" },
  "head-dancer-award": { screen: "head-dancer-award" },
  "driving-department": { screen: "driving-department" },
  "cooking-survival": { screen: "cooking-survival" },
  "food-republic": { screen: "food-republic" },
  "somewhere-else": { screen: "somewhere-else" },
  connection: { screen: "connection" },
  "birthday-finale": { screen: "birthday-finale" },
  "birthday-letter": { screen: "birthday-letter" },
  "connection-locked": { screen: "world-map", modal: "connection-locked" },
  "unofficial-certificate": { screen: "driving-department", modal: "unofficial-certificate" },
  "cooking-report": { screen: "cooking-survival", modal: "cooking-report" },
  "wishlist-added": { screen: "somewhere-else", modal: "wishlist-added" },
};

const screens = [...experience.querySelectorAll(".screen")];
let currentRouteName = null;

function showScreen(routeName) {
  const route = routes[routeName];
  if (!route) throw new Error(`Unknown screen: ${routeName}`);

  const activeScreen = screens.find((candidate) => candidate.dataset.screen === route.screen);
  if (!activeScreen) throw new Error(`Screen not found: ${route.screen}`);
  if (currentRouteName !== null && currentRouteName !== routeName) {
    document.activeElement?.blur?.();
  }

  screens.forEach((candidate) => {
    const isActive = candidate === activeScreen;
    candidate.classList.toggle("is-active", isActive);
    candidate.setAttribute("aria-hidden", String(!isActive));
    candidate.inert = !isActive;
  });

  experience.classList.toggle("is-long", route.screen === "birthday-letter");
  experience.querySelectorAll("[data-modal]").forEach((modal) => {
    const isActive = modal.dataset.modal === route.modal;
    modal.hidden = !isActive;
    modal.inert = !isActive;
    modal.setAttribute("aria-hidden", String(!isActive));
  });

  const connectionLabel = experience.querySelector("[data-connection-label]");
  if (connectionLabel) {
    connectionLabel.textContent =
      route.modal === "connection-locked" ? "A special chapter" : "Explore five to unlock";
  }
  currentRouteName = routeName;
}

function syncScreenWithHash() {
  const routeName = location.hash ? location.hash.slice(1) : "invitation";
  showScreen(routeName);
}

experience.addEventListener("click", (event) => {
  const control = event.target.closest("[data-navigate]");
  if (!control || !experience.contains(control)) return;

  const destination = control.dataset.navigate;
  if (!routes[destination]) throw new Error(`Unknown screen: ${destination}`);
  const nextHash = destination === "invitation" ? "" : `#${destination}`;
  if (location.hash !== nextHash) {
    history.pushState({ screen: destination }, "", nextHash || location.pathname);
  }
  showScreen(destination);
  const route = routes[destination];
  const screen = screens.find((candidate) => candidate.dataset.screen === route.screen);
  const focusTarget = route.modal
    ? screen.querySelector(`[data-modal="${route.modal}"] h1`)
    : screen.querySelector("h1");
  (focusTarget || screen.querySelector("[data-navigate]"))?.focus({ preventScroll: true });
});

window.addEventListener("popstate", syncScreenWithHash);
window.addEventListener("hashchange", syncScreenWithHash);
syncScreenWithHash();
