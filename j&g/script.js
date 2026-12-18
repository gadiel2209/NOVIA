/* =========================================================
   CONFIGURACIÓN INICIAL Y ESTADO GUARDADO
   Inicio de la relación: 18 de noviembre de 2026 a las 9:00 p. m.
   Aniversario de 1 mes: 18 de diciembre de 2026 a las 9:00 p. m.
   ========================================================= */
const STORAGE_KEY = "anniversary_1m_data_v3";
const BLOQUEAR_HASTA_LA_HORA = false; // Cambia a false temporalmente si quieres abrirlo antes para probar o editar

/* =========================================================
   CONEXIÓN A SUPABASE STORAGE (FOTOS EN LA NUBE SIN GIT)
   Ya está conectado a tu proyecto de Supabase (bucket público: "fotos").
   NUNCA pongas aquí la llave "secret" ni "service_role".
   ========================================================= */
const SUPABASE_URL = "https://cawdatrwphnvcyxqxhrg.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_5dzTAA4oxipwi7seMRA5ag_7ZXci0QS";
const SUPABASE_BUCKET = "fotos";

function initSupabaseClient() {
  const url = SUPABASE_URL.trim();
  const key = SUPABASE_PUBLISHABLE_KEY.trim();
  if (
    typeof window.supabase === "undefined" ||
    !url ||
    !key ||
    url.includes("PEGA_AQUI") ||
    key.includes("PEGA_AQUI") ||
    !url.startsWith("https://")
  ) {
    return null;
  }
  try {
    return window.supabase.createClient(url, key);
  } catch (err) {
    console.warn("No se pudo iniciar Supabase:", err);
    return null;
  }
}

const supabaseClient = initSupabaseClient();

const DEFAULT_DATA = {
  herName: "Mi Amor",
  myName: "Tu novio ❤️",
  startDate: "2026-11-18T21:00",
  letterMessage:
    "Me parece increíble que ya pasó un mes a tu lado, amor. Aún recuerdo el día en que te pedí ser mi novia y lo nervioso que estaba. En este tiempo que llevamos me he dado cuenta de que soy muy afortunado de tenerte en mi vida. Amo cómo eres, cómo haces mis días más felices con solo un mensaje y lo hermoso que me siento estando contigo. Este es apenas el primer capítulo de nuestra historia.",
  couponReward:
    "Válido por: Un día haciendo el plan tranquilo que tú elijas, toda mi atención, abrazos y besos ilimitados."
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

function getOneMonthTarget() {
  const start = parseStartDateTime(appData.startDate);
  return new Date(
    start.getFullYear(),
    start.getMonth() + 1,
    start.getDate(),
    start.getHours(),
    start.getMinutes(),
    0
  );
}

function isSameCalendarDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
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

  const oneMonthTarget = getOneMonthTarget();
  const formattedTime = oneMonthTarget.toLocaleTimeString("es-MX", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });

  const statusEl = document.getElementById("milestone-status");
  if (now >= oneMonthTarget) {
    if (isSameCalendarDay(now, oneMonthTarget)) {
      statusEl.textContent = `🎉 ¡Feliz Primer Mes cumplido hoy a las ${formattedTime}! ❤️`;
    } else {
      const targetDateStr = oneMonthTarget.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long"
      });
      statusEl.textContent = `🎉 ¡Feliz Primer Mes cumplido el ${targetDateStr} a las ${formattedTime}! ❤️`;
    }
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
      statusEl.textContent = `✨ Faltan ${remDays}d ${remHours}h ${remMins}m para nuestro 1er mes (18 dic, ${formattedTime})`;
    } else {
      statusEl.textContent = `✨ ¡Hoy a las ${formattedTime} cumplimos el mes! Faltan ${remHours}h ${remMins}m`;
    }
  }
}

/* =========================================================
   SOBRE DIGITAL INTERACTIVO (BLOQUEADO HASTA LAS 9:00 P. M.)
   ========================================================= */
const envelope = document.getElementById("envelope");
const envelopeOverlay = document.getElementById("envelope-overlay");
const mainContent = document.getElementById("main-content");
const sealIcon = document.getElementById("seal-icon");
const envelopeCountdown = document.getElementById("envelope-countdown");
const envelopeHint = document.getElementById("envelope-hint");
let lockMsgTimeout = null;

function isEnvelopeUnlocked() {
  if (!BLOQUEAR_HASTA_LA_HORA) return true;
  return new Date() >= getOneMonthTarget();
}

function updateEnvelopeLock() {
  if (envelope.classList.contains("open")) return;

  const target = getOneMonthTarget();
  const now = new Date();
  const formattedTime = target.toLocaleTimeString("es-MX", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });

  if (!BLOQUEAR_HASTA_LA_HORA || now >= target) {
    envelope.classList.remove("locked");
    envelope.setAttribute("aria-disabled", "false");
    sealIcon.textContent = "❤️";
    envelopeCountdown.classList.add("hidden");
    if (!lockMsgTimeout) {
      envelopeHint.textContent = "Toca el sello de corazón para abrir";
    }
    return;
  }

  envelope.classList.add("locked");
  envelope.setAttribute("aria-disabled", "true");
  sealIcon.textContent = "🔒";
  envelopeCountdown.classList.remove("hidden");

  const totalSec = Math.max(0, Math.ceil((target - now) / 1000));
  const remDays = Math.floor(totalSec / 86400);
  const remHours = Math.floor((totalSec % 86400) / 3600);
  const remMins = Math.floor((totalSec % 3600) / 60);
  const remSecs = totalSec % 60;

  if (remDays > 0) {
    envelopeCountdown.textContent = `⏳ ${remDays}d ${String(remHours).padStart(2, "0")}h ${String(remMins).padStart(2, "0")}m ${String(remSecs).padStart(2, "0")}s`;
  } else {
    envelopeCountdown.textContent = `⏳ ${String(remHours).padStart(2, "0")}:${String(remMins).padStart(2, "0")}:${String(remSecs).padStart(2, "0")}`;
  }

  if (!lockMsgTimeout) {
    if (isSameCalendarDay(now, target)) {
      envelopeHint.textContent = `Se abrirá hoy a las ${formattedTime} ❤️`;
    } else {
      const formattedDate = target.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long"
      });
      envelopeHint.textContent = `Se abrirá el ${formattedDate} a las ${formattedTime} ❤️`;
    }
  }
}

function showLockedFeedback() {
  const target = getOneMonthTarget();
  const formattedTime = target.toLocaleTimeString("es-MX", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });

  envelope.classList.remove("shake");
  void envelope.offsetWidth;
  envelope.classList.add("shake");

  envelopeHint.textContent = `¡Aún no es hora! Vuelve a las ${formattedTime} 🙈`;
  clearTimeout(lockMsgTimeout);
  lockMsgTimeout = setTimeout(() => {
    lockMsgTimeout = null;
    updateEnvelopeLock();
  }, 2500);
}

function openEnvelope() {
  if (envelope.classList.contains("open")) return;
  if (!isEnvelopeUnlocked()) {
    showLockedFeedback();
    return;
  }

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
   GALERÍA POLAROID (NUBE SUPABASE + RESPALDO LOCAL img/)
   ========================================================= */
const selectedPhotoFiles = [null, null, null, null];
const isUploadingSlot = [false, false, false, false];
const polaroidSaveBar = document.getElementById("polaroid-save-bar");
const photoUploadStatus = document.getElementById("photo-upload-status");
const exportPhotosModalBtn = document.getElementById("export-photos-btn");
let statusHideTimeout = null;

function setPhotoStatus(message, type = "info", autoHideMs = 0) {
  if (!photoUploadStatus) return;
  clearTimeout(statusHideTimeout);
  photoUploadStatus.textContent = message;
  photoUploadStatus.classList.remove("hidden", "is-error", "is-success");
  if (type === "error") photoUploadStatus.classList.add("is-error");
  if (type === "success") photoUploadStatus.classList.add("is-success");

  if (autoHideMs > 0) {
    statusHideTimeout = setTimeout(() => {
      photoUploadStatus.classList.add("hidden");
    }, autoHideMs);
  }
}

// Convierte cualquier imagen estándar (PNG, WebP, etc.) a un JPG real y ligero
function convertToJpegBlob(file, maxSize = 1600, quality = 0.88) {
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        let width = img.naturalWidth;
        let height = img.naturalHeight;
        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = width;
        tempCanvas.height = height;
        const tempCtx = tempCanvas.getContext("2d");
        tempCtx.fillStyle = "#ffffff";
        tempCtx.fillRect(0, 0, width, height);
        tempCtx.drawImage(img, 0, 0, width, height);

        tempCanvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            resolve(blob || file);
          },
          "image/jpeg",
          quality
        );
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

function getCloudPhotoUrl(slot) {
  const fileName = `foto${slot + 1}.jpg`;
  const { data } = supabaseClient.storage
    .from(SUPABASE_BUCKET)
    .getPublicUrl(fileName);
  return `${data.publicUrl}?t=${Date.now()}`;
}

function loadInitialPhotos() {
  for (let slot = 0; slot < 4; slot++) {
    const imgEl = document.getElementById(`photo-img-${slot}`);
    if (supabaseClient) {
      imgEl.src = getCloudPhotoUrl(slot);
    } else {
      imgEl.src = `img/foto${slot + 1}.jpg`;
    }
  }
}

// Ocultar el botón de respaldo local cuando Supabase ya está activo
if (supabaseClient && exportPhotosModalBtn) {
  exportPhotosModalBtn.classList.add("hidden");
}

document.querySelectorAll(".polaroid-photo").forEach((photoBox) => {
  const slot = Number(photoBox.dataset.slot);
  const fileInput = document.querySelector(`.hidden-file-input[data-slot="${slot}"]`);
  const imgEl = document.getElementById(`photo-img-${slot}`);
  const phEl = document.getElementById(`photo-ph-${slot}`);

  // Si aún no hay foto subida (ni en Supabase ni en img/), mostrar el emoji placeholder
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

  photoBox.addEventListener("click", () => {
    if (!isUploadingSlot[slot]) fileInput.click();
  });

  fileInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    selectedPhotoFiles[slot] = file;

    // Vista previa instantánea en pantalla
    const reader = new FileReader();
    reader.onload = (event) => {
      imgEl.src = event.target.result;
      imgEl.classList.remove("hidden");
      phEl.classList.add("hidden");
    };
    reader.readAsDataURL(file);

    // Si Supabase aún no está configurado, mostrar la barra de respaldo local
    if (!supabaseClient) {
      polaroidSaveBar.classList.remove("hidden");
      launchConfettiBurst(20);
      setPhotoStatus(
        "Vista previa lista. Para que se vea en cualquier teléfono, pega tu URL y llave pública en script.js.",
        "info",
        6500
      );
      fileInput.value = "";
      return;
    }

    // Subida automática a Supabase Storage (visible al instante en cualquier teléfono)
    isUploadingSlot[slot] = true;
    photoBox.classList.add("uploading");
    setPhotoStatus(`⏳ Subiendo foto ${slot + 1} para que ambos la vean...`, "info");

    try {
      const jpegBlob = await convertToJpegBlob(file);
      const fileName = `foto${slot + 1}.jpg`;
      const contentType = jpegBlob.type || file.type || "image/jpeg";

      const { error } = await supabaseClient.storage
        .from(SUPABASE_BUCKET)
        .upload(fileName, jpegBlob, {
          contentType,
          cacheControl: "60",
          upsert: true
        });

      if (error) {
        console.error("Error al subir a Supabase:", error);
        let hint = error.message;
        if (/row-level security|policy/i.test(hint)) {
          hint = "Faltan las políticas SQL en Supabase (ejecuta supabase-setup.sql en SQL Editor).";
        } else if (/bucket not found/i.test(hint)) {
          hint = 'No existe el bucket "fotos" en Storage. Créalo como Public bucket.';
        }
        setPhotoStatus(`❌ No se pudo guardar la foto ${slot + 1}: ${hint}`, "error");
        return;
      }

      setPhotoStatus(
        `✅ ¡Foto ${slot + 1} guardada! Ya se ve desde cualquier teléfono ❤️`,
        "success",
        5000
      );
      launchConfettiBurst(30);
    } catch (err) {
      console.error("Error inesperado al subir:", err);
      setPhotoStatus(
        `❌ Ocurrió un error al subir la foto ${slot + 1}. Intenta de nuevo.`,
        "error"
      );
    } finally {
      isUploadingSlot[slot] = false;
      photoBox.classList.remove("uploading");
      fileInput.value = "";
    }
  });
});

// Respaldo: guardar las fotos elegidas dentro de la carpeta img/ (si Supabase no está configurado)
async function exportSelectedPhotosToImg() {
  const hasAnyFile = selectedPhotoFiles.some((f) => f !== null);
  if (!hasAnyFile) {
    alert("Primero haz clic en alguna tarjeta Polaroid para elegir una foto nueva.");
    return;
  }

  if ("showDirectoryPicker" in window) {
    try {
      const dirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
      for (let i = 0; i < selectedPhotoFiles.length; i++) {
        const file = selectedPhotoFiles[i];
        if (!file) continue;
        const jpegBlob = await convertToJpegBlob(file);
        const fileHandle = await dirHandle.getFileHandle(`foto${i + 1}.jpg`, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(jpegBlob);
        await writable.close();
      }
      alert("¡Listo! Las fotos se guardaron como foto1.jpg - foto4.jpg en la carpeta seleccionada.");
      return;
    } catch (err) {
      if (err.name === "AbortError") return;
    }
  }

  let count = 0;
  for (let i = 0; i < selectedPhotoFiles.length; i++) {
    const file = selectedPhotoFiles[i];
    if (!file) continue;
    const jpegBlob = await convertToJpegBlob(file);
    const url = URL.createObjectURL(jpegBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `foto${i + 1}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    count++;
    if (count > 0) {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  alert("Fotos descargadas como foto1.jpg - foto4.jpg.");
}

if (exportPhotosModalBtn) {
  exportPhotosModalBtn.addEventListener("click", exportSelectedPhotosToImg);
}
const polaroidExportBtn = document.getElementById("polaroid-export-btn");
if (polaroidExportBtn) {
  polaroidExportBtn.addEventListener("click", exportSelectedPhotosToImg);
}

loadInitialPhotos();

/* =========================================================
   PREGUNTA FINAL JUGUETONA Y CUPÓN
   ========================================================= */
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const playfulMsg = document.getElementById("playful-msg");
const couponContainer = document.getElementById("coupon-container");

const dodgeMessages = [
  "Ándale, amor… sabes que sí quieres ❤️",
  "¿De verdad lo vas a pensar? Yo ya te elegí a ti 🙈",
  "Ese botón no sirve, mejor dale al de al lado 💕",
  "Ni lo intentes, no te vas a escapar de mí 😘",
  "Con esa sonrisa que tienes, ¿me vas a decir que lo piensas? 🥰",
  "Pista: el botón correcto es el rojo 💖",
  "Bueno… si logras atraparlo, igual te doy abrazos y besos 😜"
];

const noBtnLabels = [
  "¿Segura, amor? 👀",
  "Aquí no es 🙈",
  "Ups, me moví 😜",
  "Casi me atrapas 🙈",
  "Sé que sí quieres 💕",
  "Mejor el otro 👉",
  "Ándale, dale al rojo ❤️"
];

let dodgeIndex = 0;

function dodgeNoButton() {
  const offsetX = (Math.random() - 0.5) * 180;
  const offsetY = (Math.random() - 0.5) * 70;
  noBtn.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  playfulMsg.textContent = dodgeMessages[dodgeIndex % dodgeMessages.length];
  noBtn.textContent = noBtnLabels[dodgeIndex % noBtnLabels.length];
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
  updateEnvelopeLock();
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
    { threshold: 0.05 }
  );
  reveals.forEach((el) => observer.observe(el));
}

// Inicialización
renderTexts();
updateCounter();
updateEnvelopeLock();
setInterval(() => {
  updateCounter();
  updateEnvelopeLock();
}, 1000);
