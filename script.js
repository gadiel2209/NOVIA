/* =========================================================
   CONFIGURACIÓN INICIAL Y ESTADO GUARDADO
   Inicio de la relación: 18 de noviembre de 2026 a las 9:00 p. m.
   Aniversario de 1 mes: 18 de diciembre de 2026 a las 9:00 p. m.
   ========================================================= */
const STORAGE_KEY = "anniversary_1m_data_v2";

const DEFAULT_DATA = {
  herName: "Mi Amor",
  myName: "Tu novio ❤️",
  startDate: "2026-11-18T21:00",
  letterMessage:
    "Parece increíble que ya haya pasado un mes desde aquel 18 de noviembre a las 9 de la noche en que empezamos esta historia juntos. En este tiempo me he dado cuenta de lo afortunado que soy de tenerte en mi vida. Me encanta tu forma de ser, cómo iluminas mis días y lo bien que se siente estar contigo. Este es apenas el primer capítulo de todo lo bonito que quiero vivir contigo.",
  couponReward:
    "Válido por: Una cita romántica especial, tu comida favorita y abrazos ilimitados."
};

let appData = loadSavedData();

function loadSavedData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_DATA, ...JSON.parse(saved) } : { ...DEFAULT_DATA };
  } catch (e) {
    return { ...DEFAULT_DATA };
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  } catch (e) {
    console.warn("No se pudo guardar en localStorage:", e);
  }
}

function parseStartDateTime(dateTimeStr) {
  const [datePart, timePart = "21:00"] = dateTimeStr.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  return new Date(year, month - 1, day, hour || 0, minute || 0, 0);
}

/* =========================================================
   APLICAR TEXTOS A LA INTERFAZ
   ========================================================= */
function renderTexts() {
  document.getElementById("display-her-name").textContent = appData.herName;
  document.getElementById("coupon-her-name").textContent = appData.herName;
  document.getElementById("display-my-name").textContent = appData.myName;
  document.getElementById("display-letter-message").textContent = appData.letterMessage;
  document.getElementById("display-coupon-reward").textContent = appData.couponReward;

  const dateObj = parseStartDateTime(appData.startDate);
  const formattedDate = dateObj.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  const formattedTime = dateObj.toLocaleTimeString("es-MX", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
  document.getElementById("display-start-date").textContent = `${formattedDate} a las ${formattedTime}`;
}

/* =========================================================
   CONTADOR EN TIEMPO REAL
   ========================================================= */
let milestoneCelebrated = false;

function updateCounter() {
  const start = parseStartDateTime(appData.startDate);
  const now = new Date();
  let diff = Math.max(0, now - start);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  diff -= days * (1000 * 60 * 60 * 24);

  const hours = Math.floor(diff / (1000 * 60 * 60));
  diff -= hours * (1000 * 60 * 60);

  const minutes = Math.floor(diff / (1000 * 60));
  diff -= minutes * (1000 * 60);

  const seconds = Math.floor(diff / 1000);

  document.getElementById("days").textContent = String(days);
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");

  // Calcular fecha exacta del 1er mes (1 mes después de start)
  const oneMonthTarget = new Date(
    start.getFullYear(),
    start.getMonth() + 1,
    start.getDate(),
    start.getHours(),
    start.getMinutes(),
    0
  );

  const statusEl = document.getElementById("milestone-status");
  if (now >= oneMonthTarget) {
    statusEl.textContent = "🎉 ¡Feliz Primer Mes cumplido hoy a las 9:00 p. m.! ❤️";
    if (!milestoneCelebrated && !document.getElementById("main-content").classList.contains("hidden")) {
      milestoneCelebrated = true;
      launchConfettiBurst(90);
    }
  } else {
    const remainingMs = oneMonthTarget - now;
    const remDays = Math.floor(remainingMs / (1000 * 60 * 60 * 24));
    const remHours = Math.floor((remainingMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const remMins = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));

    if (remDays > 0) {
      statusEl.textContent = `✨ Faltan ${remDays}d ${remHours}h ${remMins}m para nuestro 1er mes (18 dic, 9:00 p. m.)`;
    } else {
      statusEl.textContent = `✨ ¡Hoy a las 9:00 p. m. cumplimos el mes! Faltan ${remHours}h ${remMins}m`;
    }
  }
}

/* =========================================================
   SOBRE DIGITAL INTERACTIVO
   ========================================================= */
const envelope = document.getElementById("envelope");
const envelopeOverlay = document.getElementById("envelope-overlay");
const mainContent = document.getElementById("main-content");

function openEnvelope() {
  if (envelope.classList.contains("open")) return;
  envelope.classList.add("open");
  launchConfettiBurst(80);

  setTimeout(() => {
    envelopeOverlay.classList.add("fade-out");
    mainContent.classList.remove("hidden");
    triggerScrollReveal();
  }, 900);
}

envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") openEnvelope();
});

/* =========================================================
   GALERÍA POLAROID (CARGA DESDE img/ + SUBIDA INTERACTIVA)
   ========================================================= */
const selectedPhotoFiles = [null, null, null, null];

document.querySelectorAll(".polaroid-photo").forEach((photoBox) => {
  const slot = Number(photoBox.dataset.slot);
  const fileInput = document.querySelector(`.hidden-file-input[data-slot="${slot}"]`);
  const imgEl = document.getElementById(`photo-img-${slot}`);
  const phEl = document.getElementById(`photo-ph-${slot}`);

  // Si aún no existe img/fotoX.jpg en la carpeta, mostrar placeholder sin icono roto
  imgEl.addEventListener("error", () => {
    imgEl.classList.add("hidden");
    phEl.classList.remove("hidden");
  });

  imgEl.addEventListener("load", () => {
    if (imgEl.getAttribute("src")) {
      imgEl.classList.remove("hidden");
      phEl.classList.add("hidden");
    }
  });

  photoBox.addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    selectedPhotoFiles[slot] = file;

    const reader = new FileReader();
    reader.onload = (event) => {
      imgEl.src = event.target.result;
      imgEl.classList.remove("hidden");
      phEl.classList.add("hidden");
      launchConfettiBurst(25);
    };
    reader.readAsDataURL(file);
  });
});

// Guardar las fotos seleccionadas dentro de la carpeta local img/ como foto1.jpg..foto4.jpg
document.getElementById("export-photos-btn").addEventListener("click", async () => {
  const hasAnyFile = selectedPhotoFiles.some((f) => f !== null);
  if (!hasAnyFile) {
    alert("Primero haz clic en alguna tarjeta Polaroid para elegir una foto nueva.");
    return;
  }

  // En Chrome/Edge de escritorio permite elegir la carpeta img/ y guardar directo ahí
  if ("showDirectoryPicker" in window) {
    try {
      const dirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
      for (let i = 0; i < selectedPhotoFiles.length; i++) {
        const file = selectedPhotoFiles[i];
        if (!file) continue;
        const fileHandle = await dirHandle.getFileHandle(`foto${i + 1}.jpg`, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(file);
        await writable.close();
      }
      alert("¡Listo! Las fotos se guardaron como foto1.jpg - foto4.jpg en la carpeta seleccionada.");
      return;
    } catch (err) {
      if (err.name === "AbortError") return;
    }
  }

  // Respaldo: descarga las fotos ya renombradas para moverlas a img/
  selectedPhotoFiles.forEach((file, i) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = `foto${i + 1}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
});

/* =========================================================
   PREGUNTA FINAL JUGUETONA Y CUPÓN
   ========================================================= */
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const playfulMsg = document.getElementById("playful-msg");
const couponContainer = document.getElementById("coupon-container");

const dodgeMessages = [
  "¿Segura? Piénsalo bien 😜",
  "¡Error 404: Esa opción no existe! 💕",
  "Ese botón es solo de adorno 🙈",
  "¡Intenta con el botón rojo mejor! ❤️",
  "¿Cómo que pensarlo? ¡Si hacemos gran equipo! 🥰"
];
let dodgeIndex = 0;

function dodgeNoButton() {
  const offsetX = (Math.random() - 0.5) * 180;
  const offsetY = (Math.random() - 0.5) * 70;
  noBtn.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  playfulMsg.textContent = dodgeMessages[dodgeIndex % dodgeMessages.length];
  dodgeIndex++;
}

noBtn.addEventListener("mouseenter", dodgeNoButton);
noBtn.addEventListener("click", dodgeNoButton);

yesBtn.addEventListener("click", () => {
  couponContainer.classList.remove("hidden");
  playfulMsg.textContent = "¡Sabía que dirías que sí! Te quiero muchísimo ❤️";
  noBtn.classList.add("hidden");
  launchConfettiBurst(110);
});

/* =========================================================
   ABRAZO VIRTUAL Y PARTÍCULAS (CANVAS)
   ========================================================= */
document.getElementById("send-love-btn").addEventListener("click", () => {
  launchConfettiBurst(55);
});

const canvas = document.getElementById("particles-canvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfettiBurst(count = 50) {
  const emojis = ["❤️", "💖", "✨", "💕", "🌸"];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * 260,
      y: canvas.height / 2 + (Math.random() - 0.5) * 160,
      vx: (Math.random() - 0.5) * 9,
      vy: (Math.random() - 1.2) * 9,
      size: 14 + Math.random() * 14,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      alpha: 1,
      gravity: 0.16
    });
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.alpha -= 0.012;

    if (p.alpha > 0) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.font = `${p.size}px serif`;
      ctx.fillText(p.emoji, p.x, p.y);
      ctx.restore();
    }
  });

  particles = particles.filter((p) => p.alpha > 0);
  requestAnimationFrame(animateParticles);
}
animateParticles();

/* =========================================================
   MELODÍA SUAVE INTEGRADA (WEB AUDIO API - SIN ARCHIVOS EXTRA)
   ========================================================= */
let audioCtx = null;
let musicInterval = null;
let isMusicPlaying = false;

const musicBtn = document.getElementById("music-toggle");
const musicLabel = document.getElementById("music-label");
const musicIcon = document.getElementById("music-icon");

function playGentleNote(freq, duration = 0.6) {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

musicBtn.addEventListener("click", () => {
  if (isMusicPlaying) {
    clearInterval(musicInterval);
    isMusicPlaying = false;
    musicLabel.textContent = "Melodía: Off";
    musicIcon.textContent = "🎵";
  } else {
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46];
    let step = 0;
    playGentleNote(melody[0]);
    musicInterval = setInterval(() => {
      step = (step + 1) % melody.length;
      playGentleNote(melody[step]);
    }, 650);
    isMusicPlaying = true;
    musicLabel.textContent = "Melodía: On";
    musicIcon.textContent = "🎶";
  }
});

/* =========================================================
   MODAL DE PERSONALIZACIÓN
   ========================================================= */
const editorModal = document.getElementById("editor-modal");
const openEditorBtn = document.getElementById("open-editor-btn");
const closeEditorBtn = document.getElementById("close-editor-btn");
const saveSettingsBtn = document.getElementById("save-settings-btn");
const previewModeBtn = document.getElementById("preview-mode-btn");

openEditorBtn.addEventListener("click", () => {
  document.getElementById("input-her-name").value = appData.herName;
  document.getElementById("input-my-name").value = appData.myName;
  document.getElementById("input-start-date").value = appData.startDate;
  document.getElementById("input-letter-message").value = appData.letterMessage;
  document.getElementById("input-coupon-reward").value = appData.couponReward;
  editorModal.classList.remove("hidden");
});

closeEditorBtn.addEventListener("click", () => {
  editorModal.classList.add("hidden");
});

saveSettingsBtn.addEventListener("click", () => {
  appData.herName = document.getElementById("input-her-name").value.trim() || DEFAULT_DATA.herName;
  appData.myName = document.getElementById("input-my-name").value.trim() || DEFAULT_DATA.myName;
  appData.startDate = document.getElementById("input-start-date").value || DEFAULT_DATA.startDate;
  appData.letterMessage = document.getElementById("input-letter-message").value.trim() || DEFAULT_DATA.letterMessage;
  appData.couponReward = document.getElementById("input-coupon-reward").value.trim() || DEFAULT_DATA.couponReward;

  saveData();
  renderTexts();
  updateCounter();
  editorModal.classList.add("hidden");
  launchConfettiBurst(40);
});

previewModeBtn.addEventListener("click", () => {
  editorModal.classList.add("hidden");
  openEditorBtn.classList.add("hidden");
});

/* =========================================================
   ANIMACIÓN AL HACER SCROLL
   ========================================================= */
function triggerScrollReveal() {
  const reveals = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.12 }
  );
  reveals.forEach((el) => observer.observe(el));
}

// Inicialización
renderTexts();
updateCounter();
setInterval(updateCounter, 1000);