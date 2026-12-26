const FINAL_COMPLETION_KEY = "ritika-driving-school:final-complete";
const CERTIFICATE_KEY = "ritika-driving-school:graduation-certificate";
const CERTIFICATE_WIDTH = 1800;
const CERTIFICATE_HEIGHT = 1273;
const ASSETS = "./public/assets/driving-school/";

const dialogue = [
  { text: "Well, Ritika...", expression: "smile" },
  {
    text: "After all those turns, cones, parking disasters and questionable driving decisions...",
    expression: "wink",
  },
  {
    text: "I am proud to announce that you have successfully completed my driving school!",
    expression: "happy",
  },
  { text: "Honestly, I never thought we'd make it this far.", expression: "surprised" },
  { text: "Especially me.", expression: "confident" },
  { text: "CONGRATULATIONS, RITIKA!", expression: "happy" },
];

export function initializeDrivingSchoolGraduation() {
  const screen = document.querySelector(".screen--driving-school-scene");
  if (!screen) return;

  const entranceCertificateButton = screen.querySelector("[data-driving-certificate]");
  const graduation = document.createElement("section");
  graduation.className = "driving-graduation";
  graduation.hidden = true;
  graduation.setAttribute("aria-label", "Ritika's driving-school graduation");
  graduation.innerHTML = `
    <div class="driving-graduation__sky" aria-hidden="true"></div>
    <div class="driving-graduation__stage" aria-hidden="true">
      <img class="driving-graduation__building" src="${ASSETS}driving-school-building.png" alt="" draggable="false" />
      <img class="driving-graduation__flag" src="${ASSETS}flag.png" alt="" draggable="false" />
      <img class="driving-graduation__car" src="${ASSETS}car.png" alt="" draggable="false" />
      <div class="driving-graduation__confetti"></div>
    </div>
    <div class="driving-graduation__instructor">
      <img src="${ASSETS}instructor-happy.png" alt="Atharv, proud and exhausted" draggable="false" />
      <p>ATHARV<br /><span>DRIVING INSTRUCTOR</span></p>
    </div>
    <div class="driving-graduation__dialogue" role="dialog" aria-modal="true" aria-labelledby="driving-graduation-title">
      <p class="driving-graduation__kicker" id="driving-graduation-title">THE VERY LAST LESSON</p>
      <p class="driving-graduation__text" aria-live="polite"></p>
      <button type="button" data-driving-graduation-next>CONTINUE</button>
    </div>
  `;
  const confetti = graduation.querySelector(".driving-graduation__confetti");
  const confettiColors = ["#c9a66b", "#ef7b50", "#263d55", "#f5d37b", "#8ba88b"];
  for (let index = 0; index < 26; index += 1) {
    const piece = document.createElement("i");
    piece.style.setProperty("--x", `${(index * 37) % 100}%`);
    piece.style.setProperty("--delay", `${-(index % 9)}s`);
    piece.style.setProperty("--duration", `${5 + (index % 5)}s`);
    piece.style.setProperty("--color", confettiColors[index % confettiColors.length]);
    piece.style.setProperty("--turn", `${(index * 43) % 360}deg`);
    confetti.append(piece);
  }

  const preview = document.createElement("section");
  preview.className = "driving-certificate-preview";
  preview.hidden = true;
  preview.setAttribute("aria-label", "Graduation certificate preview");
  preview.setAttribute("role", "dialog");
  preview.setAttribute("aria-modal", "true");
  preview.innerHTML = `
    <header class="driving-certificate-preview__header">
      <div>
        <p>RITIKA'S DRIVING SCHOOL</p>
        <h1>YOUR GRADUATION CERTIFICATE</h1>
      </div>
      <button type="button" class="driving-certificate-preview__zoom" data-certificate-zoom>ZOOM CERTIFICATE</button>
      <button type="button" class="driving-certificate-preview__close" data-driving-certificate-close aria-label="Close certificate preview">×</button>
    </header>
    <p class="driving-certificate-preview__notice" data-certificate-notice role="status"></p>
    <div class="driving-certificate-preview__scroll">
      <div class="driving-certificate-preview__art" data-certificate-art></div>
    </div>
    <div class="driving-certificate-preview__actions">
      <button type="button" data-certificate-pdf>DOWNLOAD CERTIFICATE</button>
      <button type="button" data-certificate-png>DOWNLOAD PNG</button>
      <button type="button" data-certificate-preview-again>PREVIEW AGAIN</button>
      <button type="button" data-certificate-return data-navigate="world-map">RETURN TO THE ISLAND</button>
    </div>
    <p class="driving-certificate-preview__help">If the download does not start automatically, use your browser's Save or Share option.</p>
  `;

  screen.append(graduation, preview);

  const instructorImage = graduation.querySelector(".driving-graduation__instructor img");
  const dialogueText = graduation.querySelector(".driving-graduation__text");
  const dialogueButton = graduation.querySelector("[data-driving-graduation-next]");
  const certificateArt = preview.querySelector("[data-certificate-art]");
  const certificateNotice = preview.querySelector("[data-certificate-notice]");

  let currentCertificate = null;
  let currentLine = 0;
  let typingTimer = null;
  let storageWarning = false;
  let hasSavedCompletion = false;
  let ceremonyActive = false;
  let artworkPromise = null;

  function getCertificateArtwork() {
    if (!artworkPromise) artworkPromise = loadCertificateArtwork();
    return artworkPromise;
  }

  function readCertificate() {
    if (currentCertificate) return currentCertificate;
    try {
      if (localStorage.getItem(FINAL_COMPLETION_KEY) !== "true") return null;
      const saved = JSON.parse(localStorage.getItem(CERTIFICATE_KEY) || "null");
      if (
        saved?.completionStatus !== "completed" ||
        saved.finalExamComplete !== true ||
        saved.recipient !== "Ritika" ||
        !Number.isFinite(Date.parse(saved.completedAt)) ||
        typeof saved.certificateId !== "string" ||
        !saved.certificateId
      ) {
        return null;
      }
      currentCertificate = saved;
      return saved;
    } catch (error) {
      console.error("Could not read the saved graduation certificate.", error);
      return null;
    }
  }

  function syncCertificateAccess() {
    const saved = readCertificate();
    hasSavedCompletion = Boolean(saved);
    entranceCertificateButton.hidden = !saved;
    entranceCertificateButton.disabled = !saved;
  }

  function createCertificate(completedAt) {
    const saved = readCertificate();
    if (saved) return saved;
    if (!hasSavedCompletion) {
      throw new Error("The final driving exam has not been recorded as complete.");
    }

    const certificate = {
      completionStatus: "completed",
      finalExamComplete: true,
      recipient: "Ritika",
      completedAt,
      certificateId: generateCertificateId(completedAt),
    };
    currentCertificate = certificate;
    try {
      localStorage.setItem(CERTIFICATE_KEY, JSON.stringify(certificate));
    } catch (error) {
      storageWarning = true;
      console.error("Could not persist the graduation certificate on this device.", error);
    }
    return certificate;
  }

  function clearTypingTimer() {
    if (typingTimer !== null) window.clearTimeout(typingTimer);
    typingTimer = null;
  }

  function revealText(text, onComplete) {
    clearTypingTimer();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialogueText.textContent = text;
      onComplete();
      return;
    }

    dialogueText.textContent = "";
    let index = 0;
    const writeNext = () => {
      if (index >= text.length) {
        typingTimer = null;
        onComplete();
        return;
      }
      dialogueText.textContent += text[index];
      index += 1;
      const character = text[index - 1];
      typingTimer = window.setTimeout(writeNext, character === "." ? 75 : character === " " ? 18 : 28);
    };
    writeNext();
  }

  function showDialogueLine(index) {
    currentLine = index;
    const line = dialogue[index];
    instructorImage.src = `${ASSETS}instructor-${line.expression}.png`;
    graduation.classList.toggle("is-shocked", line.expression === "surprised");
    dialogueButton.textContent = index === dialogue.length - 1 ? "CLAIM MY CERTIFICATE" : "CONTINUE";
    dialogueButton.disabled = true;
    revealText(line.text, () => {
      dialogueButton.disabled = false;
    });
  }

  function showGraduation(certificate) {
    currentCertificate = certificate;
    ceremonyActive = true;
    clearTypingTimer();
    preview.hidden = true;
    screen.querySelectorAll(".driving-scene-02, .driving-scene-03, .driving-level-2").forEach((scene) => {
      scene.hidden = true;
      scene.classList.remove("is-leaving");
    });
    graduation.hidden = false;
    graduation.classList.remove("is-leaving");
    showDialogueLine(0);
    syncCertificateAccess();
  }

  async function showCertificatePreview() {
    const certificate = readCertificate();
    if (!certificate) {
      certificateNotice.textContent =
        "The certificate unlocks only after the final exam has been passed.";
      return;
    }

    clearTypingTimer();
    graduation.hidden = true;
    preview.hidden = false;
    certificateNotice.textContent = storageWarning
      ? "This certificate is available for this visit, but browser storage is unavailable. Download it now to keep a copy."
      : "";
    try {
      const artwork = await getCertificateArtwork();
      certificateArt.innerHTML = buildCertificateSvg(certificate, artwork);
      preview.querySelector(".driving-certificate-preview__scroll").scrollTop = 0;
      preview.querySelector(".driving-certificate-preview__scroll").scrollLeft = 0;
    } catch (error) {
      certificateArt.replaceChildren();
      certificateNotice.textContent = "The certificate artwork could not be loaded. Please refresh and try again.";
      console.error("Could not render the graduation certificate preview.", error);
    }
  }

  async function downloadCertificate(format) {
    const certificate = readCertificate();
    if (!certificate) {
      certificateNotice.textContent =
        "The certificate unlocks only after the final exam has been passed.";
      return;
    }

    certificateNotice.textContent = "Preparing your certificate…";
    try {
      const artwork = await getCertificateArtwork();
      const svg = buildCertificateSvg(certificate, artwork);
      const canvas = await renderCertificateCanvas(svg);
      const blob = format === "pdf"
        ? await createLandscapePdf(canvas)
        : await canvasToBlob(canvas, "image/png");
      const filename = format === "pdf"
        ? "Ritika_Never_Drive_Certificate.pdf"
        : "Ritika_Never_Drive_Certificate.png";
      downloadBlob(blob, filename);
      certificateNotice.textContent =
        `${filename} download requested. If it does not download automatically, use your browser's Save or Share option to keep a copy.`;
    } catch (error) {
      certificateNotice.textContent = `Could not create the ${format.toUpperCase()} certificate. Please try again.`;
      console.error(`Could not create the ${format.toUpperCase()} certificate.`, error);
    }
  }

  function handleGraduationAction() {
    if (currentLine < dialogue.length - 1) {
      showDialogueLine(currentLine + 1);
      return;
    }
    showCertificatePreview();
  }

  function handleFinalExamComplete(event) {
    try {
      hasSavedCompletion = localStorage.getItem(FINAL_COMPLETION_KEY) === "true";
    } catch (error) {
      console.error("Could not verify final-exam completion.", error);
      return;
    }
    if (!hasSavedCompletion || !event.detail?.completedAt) return;

    try {
      showGraduation(createCertificate(event.detail.completedAt));
    } catch (error) {
      console.error("Could not start the graduation ceremony.", error);
      certificateNotice.textContent = "Graduation could not be opened. Please return to the island and try again.";
      syncCertificateAccess();
    }
  }

  entranceCertificateButton.addEventListener("click", showCertificatePreview);
  dialogueButton.addEventListener("click", handleGraduationAction);
  preview.querySelector("[data-driving-certificate-close]").addEventListener("click", () => {
    preview.hidden = true;
    graduation.hidden = !ceremonyActive;
  });
  preview.querySelector("[data-certificate-pdf]").addEventListener("click", () => {
    downloadCertificate("pdf");
  });
  preview.querySelector("[data-certificate-png]").addEventListener("click", () => {
    downloadCertificate("png");
  });
  preview.querySelector("[data-certificate-preview-again]").addEventListener("click", () => {
    preview.classList.remove("is-zoomed");
    showCertificatePreview();
  });
  preview.querySelector("[data-certificate-zoom]").addEventListener("click", (event) => {
    const zoomed = preview.classList.toggle("is-zoomed");
    event.currentTarget.textContent = zoomed ? "FIT CERTIFICATE" : "ZOOM CERTIFICATE";
  });

  window.addEventListener("driving-school:final-exam-complete", handleFinalExamComplete);
  window.addEventListener("beforeunload", clearTypingTimer);
  syncCertificateAccess();
}

function generateCertificateId(completedAt) {
  const year = new Date(completedAt).getFullYear();
  const randomBytes = new Uint8Array(4);
  try {
    window.crypto.getRandomValues(randomBytes);
  } catch (error) {
    console.warn("Secure random IDs are unavailable; using a local fallback.", error);
    randomBytes.set([
      Math.floor(Math.random() * 256),
      Math.floor(Math.random() * 256),
      Math.floor(Math.random() * 256),
      Math.floor(Math.random() * 256),
    ]);
  }
  const suffix = [...randomBytes].map((value) => value.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `RDS-${year}-${suffix}`;
}

async function loadCertificateArtwork() {
  const loadDataUrl = async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Could not load certificate artwork: ${path}`);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || new Error("Could not read certificate artwork."));
      reader.readAsDataURL(blob);
    });
  };
  const [car, flag] = await Promise.all([
    loadDataUrl(`${ASSETS}car.png`),
    loadDataUrl(`${ASSETS}flag.png`),
  ]);
  return { car, flag };
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function wrapText(value, limit) {
  const words = String(value).split(/\s+/);
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (next.length > limit && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function svgTextBlock(value, { x, y, limit, lineHeight, className }) {
  return `<text class="${className}" x="${x}" y="${y}" text-anchor="middle">${wrapText(value, limit)
    .map((line, index) => `<tspan x="${x}" dy="${index === 0 ? 0 : lineHeight}">${escapeXml(line)}</tspan>`)
    .join("")}</text>`;
}

function buildCertificateSvg(certificate, artwork) {
  const completionDate = new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(certificate.completedAt));
  const mainText =
    "This certificate is proudly awarded to Ritika for successfully completing the driving lessons, surviving the obstacles, navigating the roads, and passing the final examination under the supervision of an extremely concerned instructor.";
  const closingText =
    "Congratulations! You have successfully completed driving school. The instructor recommends continuing to use public transport.";
  const disclaimer =
    "FICTIONAL GAME AWARD — NOT A DRIVING LICENCE OR LEGAL DRIVING QUALIFICATION.";

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CERTIFICATE_WIDTH} ${CERTIFICATE_HEIGHT}" role="img" aria-label="Never Drive Certificate awarded to Ritika">
      <defs>
        <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff9e9" />
          <stop offset=".52" stop-color="#f2e4c4" />
          <stop offset="1" stop-color="#fff8e4" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#9f7738" />
          <stop offset=".5" stop-color="#e0bd72" />
          <stop offset="1" stop-color="#9f7738" />
        </linearGradient>
        <filter id="seal-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#38241d" flood-opacity=".22" />
        </filter>
      </defs>
      <rect width="1800" height="1273" fill="url(#paper)" />
      <rect x="34" y="34" width="1732" height="1205" rx="26" fill="none" stroke="url(#gold)" stroke-width="14" />
      <rect x="58" y="58" width="1684" height="1157" rx="18" fill="none" stroke="#263d55" stroke-width="3" />
      <path d="M92 150h105M1603 150h105M92 1123h105M1603 1123h105" stroke="#c9a66b" stroke-width="4" />
      <text x="900" y="147" class="eyebrow">RITIKA'S DRIVING SCHOOL  •  GRADUATION AWARD</text>
      <image href="${artwork.flag}" x="1530" y="82" width="130" height="130" preserveAspectRatio="xMidYMid meet" />
      <image href="${artwork.car}" x="142" y="82" width="145" height="145" preserveAspectRatio="xMidYMid meet" />
      <text x="900" y="260" class="title">NEVER DRIVE CERTIFICATE</text>
      <text x="900" y="314" class="subtitle">OFFICIALLY SURVIVED RITIKA'S DRIVING SCHOOL</text>
      <path d="M480 354h840" stroke="url(#gold)" stroke-width="4" />
      <text x="900" y="420" class="overline">PROUDLY AWARDED TO</text>
      <text x="900" y="510" class="recipient">RITIKA</text>
      <text x="900" y="570" class="body">
        ${wrapText(mainText, 104).map((line, index) =>
    `<tspan x="900" dy="${index === 0 ? 0 : 43}">${escapeXml(line)}</tspan>`).join("")}
      </text>
      <g filter="url(#seal-shadow)">
        <rect x="565" y="690" width="670" height="88" rx="44" fill="#263d55" />
        <rect x="578" y="703" width="644" height="62" rx="31" fill="none" stroke="#e0bd72" stroke-width="3" />
        <text x="900" y="746" class="badge">SURVIVED THE FINAL EXAM  •  LICENSE TO... THINK TWICE</text>
      </g>
      ${svgTextBlock(closingText, { x: 900, y: 845, limit: 105, lineHeight: 40, className: "closing" })}
      <path d="M190 970h1420" stroke="#c9a66b" stroke-width="2" />
      <text x="310" y="1024" class="detail-label">DRIVING SCHOOL</text>
      <text x="310" y="1067" class="detail-value">Ritika's Driving School</text>
      <text x="730" y="1024" class="detail-label">INSTRUCTOR</text>
      <text x="730" y="1067" class="detail-value">Atharv</text>
      <text x="1110" y="1024" class="detail-label">COMPLETION DATE</text>
      <text x="1110" y="1067" class="detail-value">${escapeXml(completionDate)}</text>
      <text x="1500" y="1024" class="detail-label">CERTIFICATE ID</text>
      <text x="1500" y="1067" class="detail-value">${escapeXml(certificate.certificateId)}</text>
      <text x="735" y="1143" class="signature">Atharv</text>
      <text x="735" y="1172" class="signature-label">INSTRUCTOR SIGNATURE</text>
      <text x="1275" y="1142" class="status">COMPLETION STATUS: FINAL EXAM PASSED</text>
      <text x="900" y="1203" class="disclaimer">${escapeXml(disclaimer)}</text>
      <style>
        .eyebrow { fill:#8e682f; font:700 22px Arial,sans-serif; letter-spacing:5px; text-anchor:middle; }
        .title { fill:#17283c; font:700 68px Georgia,serif; letter-spacing:2px; text-anchor:middle; }
        .subtitle { fill:#a3473b; font:700 26px Arial,sans-serif; letter-spacing:3px; text-anchor:middle; }
        .overline { fill:#55606a; font:700 18px Arial,sans-serif; letter-spacing:6px; text-anchor:middle; }
        .recipient { fill:#a3473b; font:italic 82px Georgia,serif; text-anchor:middle; }
        .body { fill:#27384a; font:26px Georgia,serif; text-anchor:middle; }
        .badge { fill:#fff7e2; font:700 23px Arial,sans-serif; letter-spacing:2px; text-anchor:middle; }
        .closing { fill:#7c4437; font:italic 25px Georgia,serif; }
        .detail-label { fill:#8e682f; font:700 15px Arial,sans-serif; letter-spacing:2px; text-anchor:middle; }
        .detail-value { fill:#263d55; font:22px Georgia,serif; text-anchor:middle; }
        .signature { fill:#263d55; font:italic 34px Georgia,serif; text-anchor:middle; }
        .signature-label { fill:#66717c; font:700 12px Arial,sans-serif; letter-spacing:2px; text-anchor:middle; }
        .status { fill:#a3473b; font:700 16px Arial,sans-serif; letter-spacing:1px; text-anchor:middle; }
        .disclaimer { fill:#4f5963; font:700 16px Arial,sans-serif; letter-spacing:.6px; text-anchor:middle; }
      </style>
    </svg>
  `;
}

async function renderCertificateCanvas(svg) {
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);
  const canvas = document.createElement("canvas");
  canvas.width = CERTIFICATE_WIDTH;
  canvas.height = CERTIFICATE_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the certificate image.");

  try {
    const image = new Image();
    image.src = svgUrl;
    await image.decode();
    context.drawImage(image, 0, 0, CERTIFICATE_WIDTH, CERTIFICATE_HEIGHT);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
  return canvas;
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("The browser could not encode the certificate image."));
    }, type, quality);
  });
}

async function createLandscapePdf(canvas) {
  const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.96);
  const jpegBytes = new Uint8Array(await jpeg.arrayBuffer());
  const encoder = new TextEncoder();
  const chunks = [];
  let byteLength = 0;
  const append = (bytes) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  const appendText = (text) => append(encoder.encode(text));
  const offsets = [0];

  append(new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52, 10, 37, 226, 227, 207, 211, 10]));
  const object = (number, body) => {
    offsets[number] = byteLength;
    appendText(`${number} 0 obj\n${body}\nendobj\n`);
  };

  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(
    3,
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>",
  );
  const content = "q\n841.89 0 0 595.28 0 0 cm\n/Im0 Do\nQ\n";
  object(4, `<< /Length ${encoder.encode(content).length} >>\nstream\n${content}endstream`);
  offsets[5] = byteLength;
  appendText(
    `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${CERTIFICATE_WIDTH} /Height ${CERTIFICATE_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Interpolate true /Length ${jpegBytes.length} >>\nstream\n`,
  );
  append(jpegBytes);
  appendText("\nendstream\nendobj\n");

  const crossReferenceOffset = byteLength;
  appendText("xref\n0 6\n0000000000 65535 f \n");
  for (let number = 1; number <= 5; number += 1) {
    appendText(`${String(offsets[number]).padStart(10, "0")} 00000 n \n`);
  }
  appendText(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF\n`,
  );
  return new Blob(chunks, { type: "application/pdf" });
}

function downloadBlob(blob, filename) {
  const anchor = document.createElement("a");
  if (!("download" in anchor)) {
    throw new Error("This browser does not support direct downloads.");
  }
  const url = URL.createObjectURL(blob);
  anchor.href = url;
  anchor.download = filename;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
