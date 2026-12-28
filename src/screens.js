const assets = "./src/assets/";
const unit = (value) => `${(value / 430) * 100}cqw`;

function box(parent, tag, rect, options = {}) {
  const element = document.createElement(tag);
  element.className = options.className || "placed";
  element.style.left = unit(rect.x);
  element.style.top = unit(rect.y);
  if (rect.w !== undefined) element.style.width = unit(rect.w);
  if (rect.h !== undefined) element.style.height = unit(rect.h);
  if (options.background) element.style.background = options.background;
  if (options.color) element.style.color = options.color;
  if (options.radius !== undefined) element.style.borderRadius = unit(options.radius);
  if (options.border) element.style.border = `${unit(options.border.width)} solid ${options.border.color}`;
  if (options.overflow) element.style.overflow = options.overflow;
  if (options.zIndex !== undefined) element.style.zIndex = options.zIndex;
  if (options.route) {
    element.dataset.navigate = options.route;
    element.setAttribute("aria-label", options.ariaLabel || options.label || "Open screen");
  }
  parent.append(element);
  return element;
}

function text(parent, content, rect, style = {}) {
  const element = document.createElement(style.heading ? "h1" : "p");
  element.className = "placed placed-text";
  element.textContent = content;
  element.style.left = unit(rect.x);
  element.style.top = unit(rect.y);
  if (rect.w !== undefined) element.style.width = unit(rect.w);
  if (rect.h !== undefined) element.style.height = unit(rect.h);
  element.style.fontFamily =
    style.font === "serif" ? '"Cormorant Garamond", serif' : '"Inter", sans-serif';
  element.style.fontSize = unit(style.size || 11.026);
  element.style.fontWeight = String(style.weight || 400);
  element.style.lineHeight = String(style.lineHeight || 1.35);
  element.style.color = style.color || "#e9e0ce";
  element.style.textAlign = style.align || "left";
  if (style.italic) element.style.fontStyle = "italic";
  if (style.nowrap) element.style.whiteSpace = "nowrap";
  if (style.centerX) element.style.transform = "translateX(-50%)";
  if (style.letterSpacing) element.style.letterSpacing = unit(style.letterSpacing);
  if (style.heading) element.tabIndex = -1;
  parent.append(element);
  return element;
}

function image(parent, src, rect, alt = "") {
  const element = document.createElement("img");
  element.className = "placed placed-image";
  element.src = `${assets}${src}`;
  element.alt = alt;
  element.draggable = false;
  element.style.left = unit(rect.x);
  element.style.top = unit(rect.y);
  element.style.width = unit(rect.w);
  element.style.height = unit(rect.h);
  parent.append(element);
  return element;
}

function imagePercent(parent, src, rect) {
  const element = document.createElement("img");
  element.className = "placed-image-percent";
  element.src = `${assets}${src}`;
  element.alt = "";
  element.draggable = false;
  element.style.left = `${rect.x}%`;
  element.style.top = `${rect.y}%`;
  element.style.width = `${rect.w}%`;
  element.style.height = `${rect.h}%`;
  parent.append(element);
  return element;
}

function control(parent, rect, options = {}) {
  const element = box(parent, "button", rect, {
    className: "placed placed-control",
    background: options.background || "#263d55",
    color: options.color || "#f5f3ed",
    radius: options.radius || 0,
    border: options.border,
    overflow: "hidden",
    route: options.route,
    ariaLabel: options.ariaLabel || options.label,
  });
  element.type = "button";
  element.style.display = "flex";
  element.style.alignItems = "center";
  element.style.justifyContent = "center";
  element.style.fontFamily = options.font === "serif" ? '"Cormorant Garamond", serif' : '"Inter", sans-serif';
  element.style.fontSize = unit(options.size || 11.026);
  element.style.fontWeight = String(options.weight || 600);
  element.style.lineHeight = String(options.lineHeight || 1.35);
  element.style.textAlign = options.align || "center";
  element.style.whiteSpace = options.nowrap ? "nowrap" : "pre-line";
  if (options.label) element.textContent = options.label;
  return element;
}

function screen(id, background) {
  const section = document.createElement("section");
  section.className = "screen screen--generated";
  section.dataset.screen = id;
  section.setAttribute("aria-hidden", "true");
  section.inert = true;
  section.style.background = background;
  const content = document.createElement("div");
  content.className = "screen-content";
  section.append(content);
  document.querySelector("#experience").append(section);
  return content;
}

function header(content, progress, kicker, kickerY = 77.18) {
  text(content, "THE WORLD IS YOURS", { x: 30.87, y: 30.87, w: 198.462 }, {
    size: 9.923, weight: 600, color: "#e9e0ce",
  });
  text(content, progress, { x: 335.18, y: 30.87, w: 63.949 }, {
    size: 9.923, weight: 500, color: "#c9a66b",
  });
  box(content, "div", { x: 30.87, y: 52.92, w: 368.256, h: 1.103 }, {
    background: "rgba(89,106,121,.55)",
  });
  if (kicker) {
    text(content, kicker, { x: 30.87, y: kickerY, w: 368.256 }, {
      size: 11.026, weight: 600, color: "#c9a66b",
    });
  }
}

function bottomNav(content) {
  box(content, "div", { x: 0, y: 845.67, w: 430, h: 1.103 }, {
    background: "rgba(89,106,121,.5)",
  });
  const nav = document.createElement("nav");
  nav.className = "bottom-nav generated-nav";
  nav.setAttribute("aria-label", "Main navigation");
  const items = [
    ["⌂", "HOME", "invitation"],
    ["✧", "EXPLORE", "world-map"],
    ["▤", "PASSPORT", "boarding-pass"],
    ["☆", "WISHLIST", "somewhere-else"],
    ["◖", "SOUND", null],
  ];
  items.forEach(([icon, label, route]) => {
    const item = route ? document.createElement("button") : document.createElement("span");
    item.className = `bottom-nav__item${label === "EXPLORE" ? " bottom-nav__item--selected" : ""}`;
    if (route) {
      item.type = "button";
      item.dataset.navigate = route;
      item.setAttribute("aria-label", label);
    } else {
      item.setAttribute("aria-hidden", "true");
    }
    const iconElement = document.createElement("span");
    iconElement.className = "bottom-nav__icon";
    iconElement.textContent = icon;
    const labelElement = document.createElement("span");
    labelElement.className = "bottom-nav__label";
    labelElement.textContent = label;
    item.append(iconElement, labelElement);
    nav.append(item);
  });
  content.append(nav);
}

function addNext(content, label, route, y = 789.44, height = 46.308) {
  control(content, { x: 30.87, y, w: 368.256, h: height }, {
    label, route, background: "#263d55", color: "#c9a66b", size: 11.026,
  });
}

function destinationCard(content, card, route) {
  const button = control(content, { x: card.x, y: card.y, w: 179.718, h: 103.641 }, {
    route, ariaLabel: `Open ${card.title}`,
    background: "#1a2b3e", color: "#f5f3ed",
    border: { width: 1.103, color: card.border || "#485d6f" },
  });
  button.style.display = "block";
  text(button, card.number, { x: 12.13, y: 12.13, w: 33.077 }, {
    size: 11.026, weight: 600, color: "#c9a66b",
  });
  text(button, card.title, { x: 12.13, y: 35.28, w: 158.769 }, {
    size: 11.026, weight: 600, lineHeight: 1.1, color: "#f5f3ed",
  });
  const description = text(button, card.description, { x: 12.13, y: 61.74, w: 154.359 }, {
    size: 11.026, color: "#a8b6c5",
  });
  if (card.id === "connection") description.dataset.connectionLabel = "";
}

function addMapArt(content, locked = false) {
  const art = box(content, "div", { x: 47.41, y: 134.51, w: 335.4, h: 335.4 }, {
    className: "placed map-art",
    overflow: "hidden",
  });
  if (locked) art.classList.add("map-art--locked");
  if (!locked) {
    const island = document.createElement("canvas");
    island.className = "island-view";
    island.dataset.islandView = "";
    island.setAttribute("role", "img");
    island.setAttribute("aria-label", "Interactive 3D island. Drag to explore.");
    island.tabIndex = 0;
    island.setAttribute("width", "1");
    island.setAttribute("height", "1");
    art.append(island);

    const loading = document.createElement("div");
    loading.className = "island-loading";
    loading.dataset.islandLoading = "";
    loading.setAttribute("role", "status");
    loading.textContent = "Preparing your island...";
    art.append(loading);
  } else {
    imagePercent(art, "locked-map-stars.svg", {
      x: 4.47, y: 6.75, w: 90.83, h: 87.32,
    });
  }
}

function buildWorldMap() {
  const content = screen("world-map", "#101827");
  addMapArt(content);
  header(content, "02 / 09", "CHOOSE YOUR WORLD");
  text(content, "An atlas of you.", { x: 30.87, y: 100.33, w: 368.256 }, {
    font: "serif", size: 41.897, weight: 500, color: "#f5f3ed",
  });
  [
    { number: "01", title: "AMBITION DISTRICT", description: "Dream beyond", x: 30.87, y: 453.15, id: "ambition" },
    { number: "02", title: "QUIET KINGDOM", description: "Find your calm", x: 219.41, y: 453.15, id: "quiet-kingdom" },
    { number: "03", title: "CHAOS CLUB", description: "Cause a little trouble", x: 30.87, y: 570.03, id: "chaos-club" },
    { number: "04", title: "FOOD REPUBLIC", description: "Take a seat", x: 219.41, y: 570.03, id: "food-republic" },
    { number: "05", title: "SOMEWHERE ELSE", description: "Collect possibilities", x: 30.87, y: 686.9, id: "somewhere-else" },
    { number: "✦", title: "CONNECTION", description: "Explore five to unlock", x: 219.41, y: 686.9, id: "connection" },
  ].forEach((card) => destinationCard(content, card, card.id === "connection" ? "connection-locked" : card.id));
  text(content, "FIVE WORLDS. ONE LITTLE UNIVERSE.", { x: 30.87, y: 813.69, w: 363.846 }, {
    size: 9.923, weight: 500, color: "#c9a66b",
  });
  bottomNav(content);
  buildModal(content, "connection-locked", {
    icon: "✳",
    title: "One more constellation",
    message: "Explore all five worlds first. This chapter is waiting for you.",
    button: "RETURN TO MAP →",
    route: "world-map",
  });
}

const cityBuildings = [
  [0, 243.67, 63.949, 151.051, "#2c4052", 8.82, 46.308, [265.72, 296.59, 327.46, 358.33]],
  [60.64, 181.92, 39.692, 212.795, "#23394b", 69.46, 22.051, [203.97, 234.85, 265.72, 296.59, 327.46, 358.33]],
  [102.54, 226.03, 60.641, 168.692, "#2c4052", 111.36, 43, [248.08, 278.95, 309.82, 340.69, 371.56]],
  [168.69, 141.13, 50.718, 253.59, "#23394b", 177.51, 33.077, [163.18, 194.05, 224.92, 255.79, 286.67, 317.54, 348.41]],
  [222.72, 201.77, 41.897, 192.949, "#2c4052", 231.54, 24.256, [223.82, 254.69, 285.56, 316.44, 347.31]],
  [269.03, 159.87, 63.949, 234.846, "#23394b", 277.85, 46.308, [181.92, 212.79, 243.67, 274.54, 305.41, 336.28, 367.15]],
  [337.38, 231.54, 41.897, 163.179, "#2c4052", 346.21, 24.256, [253.59, 284.46, 315.33, 346.21]],
  [381.49, 194.05, 48.513, 200.667, "#23394b", 390.31, 30.872, [216.1, 246.97, 277.85, 308.72, 339.59, 370.46]],
];

function buildAmbition() {
  const content = screen("ambition", "#172536");
  box(content, "div", { x: 0, y: 52.92, w: 430, h: 341.795 }, { background: "#6d665b" });
  box(content, "div", { x: 0, y: 264.62, w: 430, h: 130.103 }, { background: "#33475a" });
  image(content, "ambition-sun.svg", { x: 282.26, y: 90.41, w: 132.308, h: 132.308 });
  cityBuildings.forEach(([x, y, w, h, color, lineX, lineW, lineYs]) => {
    box(content, "div", { x, y, w, h }, { background: color });
    lineYs.forEach((lineY) => box(content, "div", {
      x: lineX, y: lineY, w: lineW, h: 1.103,
    }, { background: "rgba(201,166,107,.35)" }));
  });
  header(content, "03 / 09", "WORLD 01  /  AMBITION DISTRICT", 59.54);
  text(content, "Dream beyond\nthe familiar.", { x: 30.87, y: 425.59, w: 368.256, h: 100 }, {
    heading: true, font: "serif", size: 47.41, weight: 500, lineHeight: 1.03, color: "#f5f3ed",
  });
  text(content,
    "To the girl who dreams beyond the boundaries of the familiar.\n\nKeep building your own path. Keep choosing independence. Keep chasing the things that make you feel alive.",
    { x: 30.87, y: 573.33, w: 368.256, h: 145 }, {
      size: 16.538, lineHeight: 1.55, color: "#e9e0ce",
    });
  text(content, "Don’t let anyone convince you that your dreams are too big.", {
    x: 30.87, y: 744.23, w: 352.821,
  }, { size: 14.333, weight: 500, lineHeight: 1.4, color: "#c9a66b" });
  addNext(content, "CONTINUE TO QUIET KINGDOM  →", "quiet-kingdom");
  bottomNav(content);
}

function buildQuietKingdom() {
  const content = screen("quiet-kingdom", "#1b3342");
  box(content, "div", { x: 0, y: 52.92, w: 430, h: 363.846 }, { background: "#6d8a8e" });
  image(content, "quiet-mountains.svg", { x: 0, y: 176.41, w: 430, h: 237.051 });
  header(content, "04 / 09", "WORLD 02  /  QUIET KINGDOM", 59.54);
  text(content, "Room to\njust be.", { x: 30.87, y: 425.59, w: 368.256, h: 100 }, {
    heading: true, font: "serif", size: 47.41, weight: 500, lineHeight: 1.03, color: "#f5f3ed",
  });
  text(content,
    "Not everyone gets to know every side of you.\n\nAnd that’s okay.\n\nSome people are quiet around the world, but completely themselves around the few who matter.",
    { x: 30.87, y: 573.33, w: 368.256, h: 172 }, {
      size: 16.538, lineHeight: 1.55, color: "#e9e0ce",
    });
  addNext(content, "CONTINUE TO CHAOS CLUB  →", "chaos-club");
  bottomNav(content);
}

function buildChaosClub() {
  const content = screen("chaos-club", "#171a32");
  box(content, "div", { x: 253.59, y: 88.21, w: 198.462, h: 270.128 }, {
    background: "rgba(73,51,95,.6)", radius: 88.205,
  });
  box(content, "div", { x: -33.08, y: 148.85, w: 259.103, h: 176.41 }, {
    background: "rgba(37,68,106,.65)", radius: 88.205,
  });
  [30.87, 83.79, 136.72, 189.64, 242.56, 295.49, 348.41, 401.33].forEach((x, index) => {
    const tops = [121.28, 156.56, 191.85];
    box(content, "div", { x, y: tops[index % 3], w: 1.103, h: 143.333 }, {
      background: "rgba(201,166,107,.22)",
    });
  });
  header(content, "05 / 09", "WORLD 03  /  CHAOS CLUB", 82.69);
  text(content, "QUIET AROUND\nSTRANGERS.\nABSOLUTE MENACE\nAROUND SELECTED\nPEOPLE.", {
    x: 30.87, y: 119.08, w: 368.256, h: 190,
  }, { font: "serif", size: 34.179, weight: 500, lineHeight: 1, color: "#f5f3ed" });
  text(content, "A few highly unofficial attractions.", { x: 30.87, y: 317.54, w: 368.256 }, {
    size: 14.333, color: "#a8b6c5",
  });
  [
    ["01", "The head-dancer game", "ENTER HEAD DANCER  ↗", "head-dancer-award", 375.97],
    ["02", "Driving department", "TAKE THE ASSESSMENT  ↗", "driving-department", 507.18],
    ["03", "Cooking survival test", "ENTER THE KITCHEN  ↗", "cooking-survival", 638.38],
  ].forEach(([number, title, caption, route, y]) => {
    const card = control(content, { x: 30.87, y, w: 368.256, h: 110.256 }, {
      route, ariaLabel: `Open ${title}`, background: "rgba(36,51,77,.9)", color: "#f5f3ed",
      border: { width: 1.103, color: "rgba(154,134,173,.5)" },
    });
    card.style.display = "block";
    text(card, number, { x: 18.74, y: 18.74, w: 33.077 }, {
      size: 11.026, weight: 600, color: "#c9a66b",
    });
    text(card, title, { x: 62.85, y: 12.13, w: 275.641 }, {
      font: "serif", size: 25.359, weight: 500, color: "#f5f3ed",
    });
    text(card, caption, { x: 62.85, y: 63.95, w: 264.615 }, {
      size: 9.923, weight: 600, color: "#c9a66b",
    });
  });
  addNext(content, "CONTINUE TO FOOD REPUBLIC  →", "food-republic");
  bottomNav(content);
}

function buildAward() {
  const content = screen("head-dancer-award", "#101827");
  content.classList.add("head-dancer-content");
  content.innerHTML = `
    <main class="head-dancer" data-head-dancer>
      <div class="head-dancer__world" data-hd-world aria-hidden="true">
        <canvas data-hd-world-canvas></canvas>
      </div>
      <header class="head-dancer__header">
        <button class="head-dancer__back" type="button" data-navigate="chaos-club">← CHAOS CLUB</button>
        <p>RITIKA'S UNOFFICIAL RHYTHM TRIAL</p>
        <span aria-hidden="true">✦</span>
      </header>

      <section class="head-dancer__intro" data-hd-view="intro" aria-labelledby="head-dancer-title">
        <div class="head-dancer__intro-copy">
          <p class="head-dancer__eyebrow">THE 5,000-POINT RHYTHM CHALLENGE</p>
          <h1 id="head-dancer-title" tabindex="-1">HEAD<br />DANCER</h1>
          <p class="head-dancer__lede">Hit 50 blocks. Score 5,000. Reveal one very unusual dance floor.</p>
          <p class="head-dancer__asset-status" data-hd-asset-status role="status">
            Ritika's original 2D dance avatar is ready. The game loads Atharv's supplied 3D head model before play.
          </p>
          <div class="head-dancer__intro-actions">
            <button type="button" class="head-dancer__button head-dancer__button--primary" data-hd-start>START THE TUTORIAL</button>
            <button type="button" class="head-dancer__button" data-hd-open-certificate hidden>VIEW MY CERTIFICATE</button>
          </div>
          <p class="head-dancer__controls-hint">D / F / J / K · tap a lane · or click its column</p>
        </div>
        <div class="head-dancer__light-orbit" aria-hidden="true"><i></i><i></i><i></i><b>✦</b></div>
      </section>

      <section class="head-dancer__game" data-hd-view="game" aria-label="Head Dancer rhythm game" hidden>
        <div class="head-dancer__hud">
          <div><span>PHASE</span><strong data-hd-round>WARM UP</strong></div>
          <div><span>SCORE</span><strong data-hd-score>00000</strong></div>
          <div><span>COMBO</span><strong data-hd-combo>0</strong></div>
          <div><span>ACCURACY</span><strong data-hd-accuracy>100%</strong></div>
        </div>
        <div class="head-dancer__progress" role="progressbar" aria-label="Score progress to the head reveal" aria-valuemin="0" aria-valuemax="5000" aria-valuenow="0">
          <span data-hd-progress></span>
        </div>
        <div class="head-dancer__round-title" aria-live="polite">
          <p data-hd-round-name>LET'S START DANCING!</p>
          <span data-hd-round-subtitle>WARM UP</span>
        </div>
        <div class="head-dancer__stage">
          <div class="head-dancer__performer" data-hd-performer role="img" aria-label="Ritika's 2D dance avatar"></div>
          <div class="head-dancer__lanes" data-hd-lanes>
            <button class="head-dancer__lane" type="button" data-lane="0" aria-label="Lane D">
              <span class="head-dancer__lane-key">D</span><span class="head-dancer__lane-notes"></span>
            </button>
            <button class="head-dancer__lane" type="button" data-lane="1" aria-label="Lane F">
              <span class="head-dancer__lane-key">F</span><span class="head-dancer__lane-notes"></span>
            </button>
            <button class="head-dancer__lane" type="button" data-lane="2" aria-label="Lane J">
              <span class="head-dancer__lane-key">J</span><span class="head-dancer__lane-notes"></span>
            </button>
            <button class="head-dancer__lane" type="button" data-lane="3" aria-label="Lane K">
              <span class="head-dancer__lane-key">K</span><span class="head-dancer__lane-notes"></span>
            </button>
            <div class="head-dancer__hit-line" aria-hidden="true"></div>
          </div>
          <p class="head-dancer__feedback" data-hd-feedback aria-live="polite"></p>
        </div>
        <div class="head-dancer__bottom">
          <p class="head-dancer__misses">MISSES <strong data-hd-misses>0</strong></p>
          <button class="head-dancer__mute" type="button" data-hd-mute aria-pressed="false">SOUND ON</button>
        </div>
      </section>

      <section class="head-dancer__panel" data-hd-view="panel" role="dialog" aria-modal="true" aria-labelledby="head-dancer-panel-title" hidden>
        <p class="head-dancer__eyebrow" data-hd-panel-kicker>GET READY</p>
        <h2 id="head-dancer-panel-title" data-hd-panel-title>TUTORIAL</h2>
        <p data-hd-panel-copy>Hit a lane when its glowing block reaches the gold line. D, F, J, K match the four lanes; tapping or clicking the lane works too. Every block hit is worth exactly 100 points. Keep going until you reach 10,000.</p>
        <button type="button" class="head-dancer__button head-dancer__button--primary" data-hd-panel-action>LET'S GO</button>
        <button type="button" class="head-dancer__back" data-navigate="chaos-club">← LEAVE GAME</button>
      </section>

      <section class="head-dancer__reveal" data-hd-view="reveal" role="dialog" aria-modal="true" aria-labelledby="head-dancer-reveal-title" hidden>
        <p class="head-dancer__eyebrow">5,000 POINTS. NO TURNING BACK.</p>
        <h2 id="head-dancer-reveal-title">WAIT... WHAT IS THIS STAGE?</h2>
        <p>Ritika, the dance floor was Atharv's head the whole time.</p>
        <div class="head-dancer__reveal-avatar" data-hd-reveal-avatar role="img" aria-label="Ritika dancing on top of Atharv's head"></div>
        <button type="button" class="head-dancer__button head-dancer__button--primary" data-hd-reveal-next>MEET THE VERY TIRED OWNER</button>
      </section>

      <section class="head-dancer__dialogue" data-hd-view="dialogue" role="dialog" aria-modal="true" aria-labelledby="head-dancer-dialogue-title" hidden>
        <p class="head-dancer__dialogue-speaker" id="head-dancer-dialogue-title">ATHARV</p>
        <p class="head-dancer__dialogue-line" data-hd-dialogue-line aria-live="polite"></p>
        <button type="button" class="head-dancer__button head-dancer__button--primary" data-hd-dialogue-next>CONTINUE</button>
      </section>

      <section class="head-dancer__certificate" data-hd-view="certificate" role="dialog" aria-modal="true" aria-labelledby="head-dancer-certificate-title" hidden>
        <div class="head-dancer__certificate-art" data-hd-certificate-art>
          <p class="head-dancer__certificate-kicker">RITIKA'S CHAOS CLUB PRESENTS</p>
          <h2 id="head-dancer-certificate-title">CERTIFIED<br />HEAD DANCER</h2>
          <p class="head-dancer__certificate-award">AWARDED TO</p>
          <p class="head-dancer__certificate-name">RITIKA</p>
          <p class="head-dancer__certificate-copy">For exceptional rhythm, outstanding dance skills, and the extraordinary ability to turn someone's head into a dance stage.</p>
          <p class="head-dancer__certificate-score">FINAL SCORE <strong data-hd-certificate-score>10,000</strong></p>
          <p class="head-dancer__certificate-meta"><span data-hd-certificate-date></span><span data-hd-certificate-id></span></p>
          <p class="head-dancer__certificate-disclaimer">FICTIONAL GAME AWARD — NOT A DANCE LICENSE OR LEGAL QUALIFICATION.</p>
        </div>
        <p class="head-dancer__certificate-status" data-hd-certificate-status role="status"></p>
        <div class="head-dancer__intro-actions">
          <button type="button" class="head-dancer__button head-dancer__button--primary" data-hd-download>DOWNLOAD PNG</button>
          <button type="button" class="head-dancer__button" data-hd-replay>PLAY AGAIN</button>
          <button type="button" class="head-dancer__button" data-navigate="world-map">RETURN TO THE ISLAND</button>
        </div>
      </section>

      <section class="head-dancer__asset-error" data-hd-view="asset-error" role="alertdialog" aria-modal="true" aria-labelledby="head-dancer-error-title" hidden>
        <p class="head-dancer__eyebrow">STAGE LOAD ERROR</p>
        <h2 id="head-dancer-error-title">THE HEAD STAGE DIDN'T LOAD</h2>
        <p data-hd-error-message>The supplied Atharv head model could not be loaded.</p>
        <button type="button" class="head-dancer__button head-dancer__button--primary" data-hd-retry-load>TRY LOADING AGAIN</button>
        <button type="button" class="head-dancer__back" data-navigate="chaos-club">← BACK TO CHAOS CLUB</button>
      </section>
    </main>
  `;
}

function buildDriving() {
  const content = screen("driving-department", "#101827");
  content.parentElement.classList.add("screen--driving-school-scene");
  content.classList.add("driving-school-scene");

  const arrival = document.createElement("section");
  arrival.className = "driving-arrival";
  arrival.setAttribute("aria-label", "Ritika's Driving School entrance");
  arrival.innerHTML = `
    <div class="driving-arrival__sky" aria-hidden="true">
      <div class="driving-arrival__sun"></div>
      <div class="driving-arrival__cloud driving-arrival__cloud--one"></div>
      <div class="driving-arrival__cloud driving-arrival__cloud--two"></div>
    </div>
    <div class="driving-arrival__scene" aria-hidden="true">
      <div class="driving-arrival__road"></div>
      <img class="driving-arrival__building-art" src="./public/assets/driving-school/driving-school-building.png" alt="" draggable="false" />
      <img class="driving-arrival__car-art" src="./public/assets/driving-school/car.png" alt="" draggable="false" />
      <img class="driving-arrival__tires-art" src="./public/assets/driving-school/tire-stack.png" alt="" draggable="false" />
      <img class="driving-arrival__cones-art" src="./public/assets/driving-school/cones.png" alt="" draggable="false" />
      <img class="driving-arrival__flag-art" src="./public/assets/driving-school/flag.png" alt="" draggable="false" />
    </div>
    <div class="driving-arrival__copy">
      <p class="driving-arrival__kicker">ARRIVAL / 02</p>
      <h1>RITIKA'S DRIVING SCHOOL</h1>
      <p class="driving-arrival__subtitle">Learn to drive. Hopefully.</p>
      <button class="driving-arrival__enter" type="button" data-driving-enter>ENTER DRIVING SCHOOL</button>
      <button class="driving-arrival__certificate" type="button" data-driving-certificate hidden>VIEW MY CERTIFICATE</button>
    </div>
  `;

  const dialogue = document.createElement("section");
  dialogue.className = "driving-dialogue";
  dialogue.hidden = true;
  dialogue.innerHTML = `
    <div class="driving-dialogue__panel" role="dialog" aria-modal="true" aria-labelledby="driving-dialogue-title">
      <img class="driving-dialogue__instructor" src="./public/assets/driving-school/instructor-main.png" alt="" draggable="false" />
      <div class="driving-dialogue__bubble">
        <p class="driving-dialogue__kicker" id="driving-dialogue-title">A VERY SERIOUS INSTRUCTOR'S NOTE</p>
        <p class="driving-dialogue__text" data-driving-dialogue-text aria-live="polite"></p>
        <button class="driving-dialogue__continue" type="button" data-driving-dialogue-next hidden>LET'S DO THIS!</button>
      </div>
    </div>
  `;

  const gate = document.createElement("section");
  gate.className = "driving-orientation-gate";
  gate.hidden = true;
  gate.setAttribute("aria-label", "Rotate device to landscape");
  gate.innerHTML = `
    <div class="driving-orientation-gate__glow"></div>
    <div class="driving-phone-wrap" aria-hidden="true">
      <div class="driving-phone-arrow driving-phone-arrow--one"></div>
      <div class="driving-phone-arrow driving-phone-arrow--two"></div>
      <div class="driving-phone">
        <div class="driving-phone__speaker"></div>
        <div class="driving-phone__screen"><span>RITU</span><i></i></div>
      </div>
    </div>
    <div class="driving-orientation-gate__copy">
      <p>ONE LITTLE THING BEFORE WE START...</p>
      <h2>Please rotate your phone to landscape mode for the driving lesson!</h2>
      <button type="button" data-driving-rotate>ROTATE YOUR DEVICE ↻</button>
      <button type="button" class="driving-orientation-gate__manual" data-driving-manual>I'VE ROTATED MY PHONE</button>
      <p class="driving-orientation-gate__note" data-driving-orientation-note>If your browser cannot lock rotation, turn your device manually.</p>
    </div>
  `;

  const handoff = document.createElement("section");
  handoff.className = "driving-handoff";
  handoff.hidden = true;
  handoff.innerHTML = `<div class="driving-handoff__line"></div><p>Alright, student! Let's meet your instructor.</p>`;

  content.append(arrival, dialogue, gate, handoff);
}

function buildCooking() {
  const content = screen("cooking-survival", "#101827");
  content.classList.add("cooking-survival-content");
  content.innerHTML = `
    <main class="cs-shell" data-cooking-survival>
      <section class="cs-gate" data-cs-gate hidden aria-label="Rotate device to landscape">
        <div class="cs-gate__card">
          <p class="cs-gate__eyebrow">CHAOS CLUB · COOKING SURVIVAL</p>
          <h2>Rotate to Landscape</h2>
          <p>Shahi Paneer Kitchen is a horizontal 16:9 cooking game. Turn your phone sideways to grab &amp; drop ingredients!</p>
          <div class="cs-gate__actions">
            <button type="button" class="cs-btn cs-btn--primary" data-cs-manual-rotate>CONTINUE ANYWAY</button>
            <button type="button" class="cs-btn" data-navigate="chaos-club">← BACK TO CHAOS CLUB</button>
          </div>
        </div>
      </section>

      <section class="cs-sim" data-cs-sim aria-label="Shahi Paneer Cooking Survival">
        <div class="cs-viewport">
          <div class="cs-stage" data-cs-cutting-overlay data-cs-blender-overlay>
            <img class="cs-bg" data-cs-bg alt="Shahi Paneer kitchen station" draggable="false" />
            <div class="cs-face-layer" data-cs-face-layer>
              <img class="cs-face" data-cs-face alt="" aria-hidden="true" draggable="false" />
            </div>
            <div class="cs-dropzone" data-cs-dropzone hidden>
              <span data-cs-dropzone-label>DROP HERE</span>
            </div>
            <div class="cs-source-hotspot" data-cs-source-hotspot hidden role="button" tabindex="0">
              <span data-cs-source-label>GRAB</span>
            </div>
            <div class="cs-spice-overlay" data-cs-spice-overlay hidden></div>
            <div class="cs-ambulance-banner" data-cs-ambulance hidden role="status">
              🚑 WEE-OO WEE-OO! SENIOR CHEF EN ROUTE TO HOSPITAL...
            </div>
          </div>

          <header class="cs-hud-top">
            <div class="cs-hud-left">
              <button class="cs-pill-btn" type="button" data-navigate="chaos-club">← CHAOS CLUB</button>
              <span class="cs-scene-pill" data-cs-scene-label>SCENE 01 / 07 · WELCOME</span>
            </div>
            <div class="cs-prep-tray" data-cs-prep-tray hidden aria-label="Prepared ingredients"></div>
          </header>

          <aside class="cs-dialogue" data-cs-dialogue aria-live="polite">
            <strong class="cs-speaker" data-cs-speaker>CHEF ATHARV</strong>
            <p class="cs-dialogue-text" data-cs-dialogue-text></p>
          </aside>

          <footer class="cs-controls" data-cs-controls></footer>

          <section class="cs-ending" data-cs-ending hidden role="dialog" aria-modal="true" aria-labelledby="cs-cert-title">
            <div class="cs-ending-card">
              <div class="cs-cert">
                <p class="cs-cert__kicker">🚑 AMBULANCE RETURN DELIVERY</p>
                <h2 id="cs-cert-title">CERTIFICATE OF PERMANENT COOKING SUSPENSION</h2>
                <p class="cs-cert__awarded">Awarded to: <strong>RITIKA</strong></p>
                <p class="cs-cert__quote">
                  "For extraordinary bravery, questionable culinary decisions and successfully sending the Head Chef into retirement."
                </p>
                <p class="cs-cert__stamp">OFFICIALLY ADVISED TO NEVER COOK AGAIN.</p>
              </div>
              <div class="cs-voucher">
                <p class="cs-voucher__label">🎁 ZOMATO BIRTHDAY VOUCHER (EMERGENCY FOOD SUPPLY)</p>
                <code class="cs-voucher__code">[ADD ZOMATO VOUCHER CODE HERE]</code>
              </div>
              <div class="cs-ending-actions">
                <button type="button" class="cs-btn cs-btn--primary" data-cs-restart>COOK AGAIN ↺</button>
                <button type="button" class="cs-btn" data-navigate="chaos-club">BACK TO CHAOS CLUB</button>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  `;
}

function buildFoodRepublic() {
  const content = screen("food-republic", "#1b120e");
  content.classList.add("food-republic-content");
  content.innerHTML = `
    <main class="fr-shell" data-food-republic>
      <section class="fr-gate" data-fr-gate hidden aria-label="Rotate device to landscape">
        <div class="fr-gate__card">
          <p class="fr-gate__eyebrow">WORLD 04 · OCTOPUS CAFÉ</p>
          <h2>Rotate to Landscape</h2>
          <p>Octopus Café is a widescreen 16:9 restaurant game. Turn your device sideways to enter the kitchen.</p>
          <div class="fr-gate__actions">
            <button type="button" class="fr-btn fr-btn--primary" data-fr-manual-rotate>CONTINUE ANYWAY</button>
            <button type="button" class="fr-btn" data-navigate="world-map">← BACK TO ISLAND</button>
          </div>
        </div>
      </section>

      <section class="fr-sim" data-fr-sim aria-label="Octopus Café 3D Restaurant Simulation">
        <div class="fr-viewport">
          <img class="fr-bg" data-fr-bg alt="Octopus Café restaurant interior" draggable="false" />
          <div class="fr-customer-layer" data-fr-customer-layer></div>
          <canvas class="fr-canvas" data-fr-canvas aria-label="3D Octopus Chef in the café kitchen"></canvas>

          <div class="fr-loading" data-fr-loading role="status">Opening Octopus Café...</div>
          <div class="fr-error" data-fr-error hidden>
            <p>Could not load Chef Octopus.</p>
            <button type="button" class="fr-btn fr-btn--primary" data-fr-retry>RETRY</button>
          </div>

          <header class="fr-hud-top">
            <div class="fr-hud-left">
              <button type="button" class="fr-pill-btn" data-navigate="world-map">← ISLAND</button>
              <nav class="fr-tabs" aria-label="Café game modes">
                <button type="button" class="fr-tab is-active" data-fr-tab="hub">CAFÉ HUB</button>
                <button type="button" class="fr-tab" data-fr-tab="unread">1. UNREAD</button>
                <button type="button" class="fr-tab" data-fr-tab="ignore">2. IGNORE HIM</button>
                <button type="button" class="fr-tab" data-fr-tab="annoy">3. ANNOY HIM</button>
              </nav>
              <span class="fr-progress-pill" data-fr-progress-badge>0 / 3 DONE</span>
              <span class="fr-tip-pill" data-fr-tip-badge>TIPS ₹0</span>
              <button type="button" class="fr-pill-btn" data-fr-music aria-label="Toggle Octopus Café music" aria-pressed="true">♫ MUSIC ON</button>
              <button type="button" class="fr-pill-btn fr-pill-btn--gold" data-navigate="somewhere-else">NEXT WORLD →</button>
            </div>

            <aside class="fr-order-card" data-fr-order-panel aria-live="polite"></aside>
          </header>

          <aside class="fr-customer-slot" data-fr-customer-bubble aria-live="polite">
            <div class="fr-customer-bubble">
              <strong data-fr-customer-status>Atharv · Waiting at Counter</strong>
              <p data-fr-customer-line></p>
            </div>
          </aside>

          <footer class="fr-tray" data-fr-tray></footer>

          <div class="fr-result-modal" data-fr-result-modal hidden role="dialog" aria-modal="true">
            <div class="fr-result-card">
              <p class="fr-result-kicker">SHIFT COMPLETE</p>
              <h2 data-fr-result-title></h2>
              <p data-fr-result-copy></p>
              <p class="fr-result-reveal" data-fr-result-reveal hidden></p>
              <div class="fr-result-actions">
                <button type="button" class="fr-btn fr-btn--primary" data-fr-result-replay>PLAY AGAIN</button>
                <button type="button" class="fr-btn" data-fr-result-hub>CAFÉ HUB</button>
                <button type="button" class="fr-btn" data-navigate="world-map">RETURN TO ISLAND</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  `;
}

const postcards = [
  ["JAPAN", "SUN & CITY", "postcard-japan.svg", "#835e5b", 30.87, 306.51],
  ["SWITZERLAND", "ALPINE AIR", "postcard-switzerland.svg", "#526c78", 219.41, 306.51],
  ["ITALY", "LONG LUNCHES", "postcard-italy.svg", "#92775d", 30.87, 445.44],
  ["ICELAND", "NORTHERN LIGHT", "postcard-iceland.svg", "#506e79", 219.41, 445.44],
  ["FRANCE", "SLOW MORNINGS", "postcard-france.svg", "#81766c", 30.87, 584.36],
  ["NEW ZEALAND", "OPEN ROADS", "postcard-new-zealand.svg", "#526d68", 219.41, 584.36],
];

function addPostcard(content, [place, subtitle, asset, color, x, y]) {
  const card = control(content, { x, y, w: 179.718, h: 124.59 }, {
    route: "wishlist-added", ariaLabel: `Add ${place} to the travel journal`, background: color,
  });
  card.style.display = "block";
  imagePercent(card, "postcard-sun.svg", { x: 60.12, y: -14.17, w: 49.08, h: 70.79 });
  imagePercent(card, asset, { x: 0, y: 0, w: 100, h: 56.64 });
  box(card, "div", { x: 0, y: 71.67, w: 179.718, h: 1.103 }, {
    background: "rgba(233,224,206,.3)",
  });
  text(card, place, { x: 13.23, y: 81.59, w: 143.333 }, {
    size: 11.026, weight: 600, color: "#f5f3ed",
  });
  text(card, "＋", { x: 151.05, y: 79.38, w: 19.846 }, {
    size: 17.641, weight: 500, color: "#f5f3ed",
  });
  text(card, subtitle, { x: 13.23, y: 101.44, w: 148.846 }, {
    size: 8.821, weight: 500, color: "#e9e0ce",
  });
}

function buildSomewhereElse() {
  const content = screen("somewhere-else", "#101827");
  header(content, "07 / 09", "WORLD 05  /  SOMEWHERE ELSE", 81.59);
  text(content, "The world is big.\nYour life should be\nfull of stories.", {
    x: 30.87, y: 113.56, w: 368.256, h: 134,
  }, { heading: true, font: "serif", size: 41.897, weight: 500, lineHeight: 1, color: "#f5f3ed" });
  text(content, "A few possibilities for your travel journal.", {
    x: 30.87, y: 263.51, w: 368.256,
  }, { size: 14.333, color: "#a8b6c5" });
  postcards.forEach((postcard) => addPostcard(content, postcard));
  text(content, "TAP A PLACE TO ADD IT TO YOUR JOURNAL", {
    x: 30.87, y: 746.44, w: 368.256,
  }, { size: 9.923, weight: 600, color: "#c9a66b" });
  control(content, { x: 30.87, y: 771.79, w: 368.256, h: 57.333 }, {
    route: "connection", label: "CONTINUE THE JOURNEY  →", background: "#263d55",
    color: "#f5f3ed", radius: 2.205, size: 11.026,
  });
  bottomNav(content);
  buildModal(content, "wishlist-added", {
    icon: "✳",
    title: "A story for later",
    message: "Your chosen place has been tucked into your travel journal. The world can wait until you are ready.",
    button: "KEEP EXPLORING →",
    route: "somewhere-else",
  });
}

const connectionStars = [
  [34.18, 60.64, 2.205, 1], [132.31, 211.69, 1.103, 2], [230.44, 362.74, 1.103, 3],
  [328.56, 513.79, 1.103, 4], [2.21, 664.85, 1.103, 5], [100.33, 143.33, 2.205, 6],
  [198.46, 294.38, 1.103, 3], [296.59, 445.44, 1.103, 4], [394.72, 596.49, 1.103, 5],
  [68.36, 74.97, 1.103, 2], [166.49, 226.03, 2.205, 7], [264.62, 377.08, 1.103, 4],
  [362.74, 528.13, 1.103, 5], [36.38, 679.18, 1.103, 2], [134.51, 157.67, 1.103, 3],
  [232.64, 308.72, 2.205, 8], [330.77, 459.77, 1.103, 5], [4.41, 610.82, 1.103, 2],
  [102.54, 89.31, 1.103, 3], [200.67, 240.36, 1.103, 4], [298.79, 391.41, 2.205, 1],
  [396.92, 542.46, 1.103, 2], [70.56, 693.51, 1.103, 3], [168.69, 172, 1.103, 4],
  [266.82, 323.05, 1.103, 5], [364.95, 474.1, 2.205, 6], [38.59, 625.15, 1.103, 3],
  [136.72, 103.64, 1.103, 4], [234.85, 254.69, 1.103, 5], [332.97, 405.74, 1.103, 2],
  [6.62, 556.79, 2.205, 7], [104.74, 707.85, 1.103, 4], [202.87, 186.33, 1.103, 5],
  [301, 337.38, 1.103, 2], [399.13, 488.44, 1.103, 3], [72.77, 639.49, 2.205, 7],
  [170.9, 117.97, 1.103, 4], [269.03, 269.03, 1.103, 1], [367.15, 420.08, 1.103, 2],
  [40.79, 571.13, 1.103, 3], [138.92, 722.18, 2.205, 1], [237.05, 200.67, 1.103, 2],
  [335.18, 351.72, 1.103, 3], [8.82, 502.77, 1.103, 4], [106.95, 653.82, 1.103, 5],
  [205.08, 132.31, 2.205, 6], [303.21, 283.36, 1.103, 2], [401.33, 434.41, 1.103, 3],
];

function buildConnection() {
  const content = screen("connection", "#101827");
  connectionStars.forEach(([x, y, size, asset]) => {
    image(content, `star-${asset}.svg`, { x, y, w: size, h: size });
  });
  header(content, "08 / 09", "THE LAST CONSTELLATION", 83.79);
  image(content, "star-9.svg", { x: 81.59, y: 260.21, w: 9.923, h: 9.923 });
  image(content, "star-10.svg", { x: 326.36, y: 194.05, w: 8.821, h: 8.821 });
  const connectionLine = box(content, "div", { x: 86.4, y: 232.75, w: 245.872, h: 1.103 }, {
    background: "rgba(201,166,107,.7)",
  });
  connectionLine.style.transform = "rotate(-15deg)";
  text(content, "11TH GRADE", { x: 30.87, y: 291.08, w: 110.256 }, {
    size: 9.923, weight: 500, color: "#a8b6c5",
  });
  text(content, "STILL HERE", { x: 287.77, y: 224.92, w: 115.769 }, {
    size: 9.923, weight: 500, color: "#a8b6c5",
  });
  text(content, "Some connections\ndon’t need daily\nreminders.", {
    x: 30.87, y: 373.77, w: 368.256, h: 158,
  }, { heading: true, font: "serif", size: 46.308, weight: 500, lineHeight: 1, color: "#f5f3ed" });
  text(content,
    "Funny how some people become part of your life without ever being in the same room.\n\nWe became friends back in 11th grade. We haven’t met yet. Sometimes months pass without a conversation.\n\nBut whenever we reconnect, it never really feels like we’ve been away.",
    { x: 30.87, y: 545.77, w: 368.256, h: 195 },
  { size: 14.333, lineHeight: 1.45, color: "#e9e0ce" });
  control(content, { x: 30.87, y: 775.1, w: 368.256, h: 57.333 }, {
    route: "birthday-finale", label: "ONE MORE THING  →", background: "#c9a66b",
    color: "#101827", radius: 2.205, size: 11.026,
  });
  bottomNav(content);
}

function buildFinale() {
  const content = screen("birthday-finale", "#273c4c");
  box(content, "div", { x: 0, y: 439.92, w: 430, h: 490.641 }, {
    background: "#1b3342",
  });
  image(content, "finale-ellipse.svg", { x: -38.59, y: 341.79, w: 507.179, h: 507.179 });
  box(content, "div", { x: 0, y: 540.26, w: 430, h: 390.308 }, {
    background: "rgba(16,24,39,.2)",
  });
  header(content, "09 / 09", "THE FINAL REVEAL", 102.54);
  text(content, "HAPPY BIRTHDAY,\nRITIKA!", { x: 30.87, y: 167.59, w: 368.256, h: 168 }, {
    heading: true, font: "serif", size: 55.13, weight: 500, lineHeight: 1, color: "#f5f3ed",
  });
  text(content, "THE WORLD IS YOURS.", { x: 30.87, y: 374.87, w: 368.256 }, {
    size: 14.333, weight: 600, color: "#c9a66b",
  });
  text(content,
    "Some friendships don’t need constant conversations. Some dreams don’t need permission. And some people deserve the whole world.",
    { x: 41.9, y: 561.21, w: 346.205, h: 92 },
    { size: 16.538, lineHeight: 1.55, color: "#e9e0ce", align: "center" });
  control(content, { x: 30.87, y: 744.23, w: 368.256, h: 57.333 }, {
    route: "birthday-letter", label: "OPEN YOUR LETTER  →", background: "#c9a66b",
    color: "#101827", radius: 2.205, size: 11.026,
  });
  bottomNav(content);
}

function buildBirthdayLetter() {
  const content = screen("birthday-letter", "#e9e0ce");
  text(content, "A LETTER FOR RITU", { x: 30.87, y: 38.59, w: 368.256 }, {
    size: 11.026, weight: 600, color: "#263d55",
  });
  box(content, "div", { x: 30.87, y: 63.95, w: 368.256, h: 1.103 }, {
    background: "rgba(38,61,85,.35)",
  });
  text(content, "Dear Ritu,", { x: 30.87, y: 99.23, w: 368.256, h: 63 }, {
    font: "serif", size: 31, weight: 500, lineHeight: 1.35, color: "#101827",
  });
  text(content,
    "Happy Birthday, Mari Pyaari Octopus! 🐙 It’s funny how we became friends back in 11th, and somehow this friendship has continued growing without us even meeting in person. We don’t necessarily talk every day. Sometimes months pass, life gets busy, and we disappear into our own worlds. But whenever we reconnect, it never really feels like we’ve been away. And honestly, I wouldn’t trade your random chaos, your dancing-on-my-head sessions, your food obsession, or your questionable relationship with cooking for anything. Jokes apart, I genuinely hope you get to experience everything you’ve dreamed about. Travel the world, explore new places, become independent in every way you want, achieve your ambitions, try new things, and create a life that makes you happy. Don’t let anything make you feel that your dreams are too big. And someday, hopefully, we’ll finally meet instead of being two people who exist only on each other’s screens. Until then, keep being ambitious, keep being a foodie, keep annoying me, and please don’t burn the kitchen. Here’s to another year of your adventures. Happy Birthday, Ritu! — Your favourite online human (and emergency food supply)",
    { x: 30.87, y: 174.21, w: 368.256, h: 984 },
    { size: 15.436, lineHeight: 1.55, color: "#263d55" });
  box(content, "div", { x: 30.87, y: 1207.31, w: 368.256, h: 1.103 }, {
    background: "rgba(38,61,85,.35)",
  });
  text(content, "YOUR NEXT ADVENTURE IS WAITING.", { x: 30.87, y: 1234.87, w: 368.256 }, {
    size: 11.026, weight: 600, color: "#263d55",
  });
  control(content, { x: 30.87, y: 1267.95, w: 368.256, h: 57.333 }, {
    route: "invitation", label: "REPLAY THE JOURNEY  ↺", background: "#263d55",
    color: "#e9e0ce", radius: 2.205, size: 11.026,
  });
}

function buildModal(content, id, options) {
  const overlay = document.createElement("div");
  overlay.className = "prototype-modal";
  overlay.dataset.modal = id;
  overlay.hidden = true;
  overlay.inert = true;
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("role", "dialog");
  const panel = box(overlay, "div", { x: 30.87, y: 271.23, w: 368.256, h: 363.846 }, {
    className: "placed modal-panel",
    background: "#e9e0ce",
    overflow: "hidden",
  });
  text(panel, options.icon, { x: 26.46, y: 24.26, w: 308.718, h: 52 }, {
    align: "center", size: 39.692, weight: 400, color: "#263d55",
  });
  text(panel, options.title, { x: 26.46, y: 81.59, w: 315.333, h: 86 }, {
    heading: true, font: "serif", size: 34.179, weight: 500, lineHeight: 1,
    color: "#101827", align: "center",
  });
  text(panel, options.message, { x: 26.46, y: 168.69, w: 315.333, h: 78 }, {
    size: 13.231, lineHeight: 1.45, color: "#263d55", align: "center",
  });
  control(panel, { x: 26.46, y: 278.95, w: 315.333, h: 55.128 }, {
    route: options.route, label: options.button,
    background: "#263d55", color: "#e9e0ce", size: 9.923,
  });
  content.append(overlay);
}

export function createJourneyScreens() {
  buildWorldMap();
  buildAmbition();
  buildQuietKingdom();
  buildChaosClub();
  buildAward();
  buildDriving();
  buildCooking();
  buildFoodRepublic();
  buildSomewhereElse();
  buildConnection();
  buildFinale();
  buildBirthdayLetter();
}
