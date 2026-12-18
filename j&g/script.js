/* =========================================================
   CONFIGURACIÓN INICIAL Y ESTADO GUARDADO
   Inicio de la relación: 18 de noviembre de 2026 a las 9:00 p. m.
   Aniversario de 1 mes: 18 de diciembre de 2026 a las 9:00 p. m.
   ========================================================= */
const STORAGE_KEY = "anniversary_1m_data_v3";
const BLOQUEAR_HASTA_LA_HORA = false; // Cambia a false temporalmente si quieres abrirlo antes para probar o editar
const ENVELOPE_PASSWORD = "1010"; // Contraseña para abrir el sobre
const PASSWORD_HINT = "tu cumpleaños"; // Pista que se muestra al pedir la contraseña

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

const passwordModal = document.getElementById("password-modal");
const passwordModalCard = document.getElementById("password-modal-card");
const passwordForm = document.getElementById("password-form");
const passwordInput = document.getElementById("envelope-password-input");
const passwordError = document.getElementById("password-error");
const togglePasswordBtn = document.getElementById("toggle-password-btn");
const closePasswordBtn = document.getElementById("close-password-btn");
const cancelPasswordBtn = document.getElementById("cancel-password-btn");

let isPasswordUnlocked = false;

function showPasswordModal() {
  passwordError.classList.add("hidden");
  passwordError.textContent = "";
  passwordInput.value = "";
  passwordInput.type = "password";
  togglePasswordBtn.textContent = "👁️";
  passwordModal.classList.remove("hidden");
  passwordInput.focus();
}

function hidePasswordModal() {
  passwordModal.classList.add("hidden");
  passwordError.classList.add("hidden");
  passwordError.textContent = "";
}

function showPasswordError(message) {
  passwordError.textContent = message;
  passwordError.classList.remove("hidden");
  passwordModalCard.classList.remove("shake");
  void passwordModalCard.offsetWidth;
  passwordModalCard.classList.add("shake");
  passwordInput.focus();
  passwordInput.select();
}

function performEnvelopeOpen() {
  envelope.classList.add("open");
  launchConfettiBurst(80);

  setTimeout(() => {
    envelopeOverlay.classList.add("fade-out");
    mainContent.classList.remove("hidden");
    triggerScrollReveal();
  }, 900);
}

function openEnvelope() {
  if (envelope.classList.contains("open")) return;
  if (!isEnvelopeUnlocked()) {
    showLockedFeedback();
    return;
  }
  if (!isPasswordUnlocked) {
    showPasswordModal();
    return;
  }

  performEnvelopeOpen();
}

passwordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const entered = passwordInput.value.trim();

  if (!entered) {
    showPasswordError(`Escribe la contraseña primero 🙈 Pista: ${PASSWORD_HINT}`);
    return;
  }

  if (entered === ENVELOPE_PASSWORD) {
    isPasswordUnlocked = true;
    hidePasswordModal();
    performEnvelopeOpen();
  } else {
    showPasswordError(`Contraseña incorrecta 😅 Pista: ${PASSWORD_HINT}`);
  }
});

togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.textContent = isHidden ? "🙈" : "👁️";
  passwordInput.focus();
});

closePasswordBtn.addEventListener("click", hidePasswordModal);
cancelPasswordBtn.addEventListener("click", hidePasswordModal);

passwordModal.addEventListener("click", (e) => {
  if (e.target === passwordModal) hidePasswordModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !passwordModal.classList.contains("hidden")) {
    hidePasswordModal();
  }
});

envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openEnvelope();
  }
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
  prepareCouponImage();
  launchConfettiBurst(110);
});

/* =========================================================
   GENERAR Y DESCARGAR EL CUPÓN COMO IMAGEN PNG
   (Sin mostrar vista previa duplicada debajo)
   ========================================================= */
const downloadCouponBtn = document.getElementById("download-coupon-btn");
const couponDownloadStatus = document.getElementById("coupon-download-status");

let cachedCouponDataUrl = "";
let couponStatusTimeout = null;
let couponRenderVersion = 0;

function setCouponDownloadStatus(message, type = "info", autoHideMs = 0) {
  if (!couponDownloadStatus) return;
  clearTimeout(couponStatusTimeout);
  couponDownloadStatus.textContent = message;
  couponDownloadStatus.classList.remove("hidden", "is-error", "is-success");
  if (type === "error") couponDownloadStatus.classList.add("is-error");
  if (type === "success") couponDownloadStatus.classList.add("is-success");

  if (autoHideMs > 0) {
    couponStatusTimeout = setTimeout(() => {
      couponDownloadStatus.classList.add("hidden");
    }, autoHideMs);
  }
}

function traceRoundedRect(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.lineTo(x + w - rr, y);
  c.arcTo(x + w, y, x + w, y + rr, rr);
  c.lineTo(x + w, y + h - rr);
  c.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  c.lineTo(x + rr, y + h);
  c.arcTo(x, y + h, x, y + h - rr, rr);
  c.lineTo(x, y + rr);
  c.arcTo(x, y, x + rr, y, rr);
  c.closePath();
}

function traceTicketPath(c, x, y, w, h, r, notchR) {
  const cy = y + h / 2;
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.arcTo(x + w, y, x + w, y + r, r);
  c.lineTo(x + w, cy - notchR);
  c.arc(x + w, cy, notchR, -Math.PI / 2, Math.PI / 2, true);
  c.lineTo(x + w, y + h - r);
  c.arcTo(x + w, y + h, x + w - r, y + h, r);
  c.lineTo(x + r, y + h);
  c.arcTo(x, y + h, x, y + h - r, r);
  c.lineTo(x, cy + notchR);
  c.arc(x, cy, notchR, Math.PI / 2, -Math.PI / 2, true);
  c.lineTo(x, y + r);
  c.arcTo(x, y, x + r, y, r);
  c.closePath();
}

function drawVectorHeart(c, cx, cy, size, fill) {
  c.save();
  c.translate(cx, cy);
  c.beginPath();
  const topCurveHeight = size * 0.3;
  c.moveTo(0, topCurveHeight);
  c.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
  c.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.45, 0, size);
  c.bezierCurveTo(0, (size + topCurveHeight) / 1.45, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
  c.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.restore();
}

function drawVectorSparkle(c, cx, cy, outerR, fill) {
  c.save();
  c.translate(cx, cy);
  c.beginPath();
  const innerR = outerR * 0.32;
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.restore();
}

function wrapCanvasText(c, text, maxWidth) {
  const paragraphs = String(text || "").split(/\r?\n/);
  const lines = [];

  paragraphs.forEach((paragraph) => {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      return;
    }

    let current = "";
    words.forEach((word) => {
      const candidate = current ? `${current} ${word}` : word;
      if (c.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        if (c.measureText(word).width <= maxWidth) {
          current = word;
        } else {
          let chunk = "";
          for (const ch of word) {
            if (c.measureText(chunk + ch).width <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) lines.push(chunk);
              chunk = ch;
            }
          }
          current = chunk;
        }
      }
    });
    if (current) lines.push(current);
  });

  return lines.length > 0 ? lines : [""];
}

function renderCouponCanvas() {
  const W = 1200;
  const outerPad = 48;
  const ticketX = outerPad;
  const ticketW = W - outerPad * 2;
  const maxHeadingW = ticketW - 190;
  const maxRewardW = ticketW - 220;

  // Lienzo temporal para medir líneas de texto antes de fijar la altura
  const measureCanvas = document.createElement("canvas");
  const mctx = measureCanvas.getContext("2d");

  const headingText = `¡Felicidades, ${appData.herName}!`;
  let headingSize = 58;
  mctx.font = `700 ${headingSize}px "Playfair Display", Georgia, serif`;
  while (headingSize > 42 && mctx.measureText(headingText).width > maxHeadingW) {
    headingSize -= 2;
    mctx.font = `700 ${headingSize}px "Playfair Display", Georgia, serif`;
  }
  const headingLines = wrapCanvasText(mctx, headingText, maxHeadingW);
  const headingLineH = Math.round(headingSize * 1.2);

  const rewardSize = 34;
  const rewardLineH = 50;
  mctx.font = `600 ${rewardSize}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
  const rewardLines = wrapCanvasText(mctx, appData.couponReward, maxRewardW);

  const topInnerPad = 70;
  const badgeH = 52;
  const gapAfterBadge = 40;
  const headingH = headingLines.length * headingLineH;
  const gapAfterHeading = 24;
  const flourishH = 26;
  const gapAfterFlourish = 32;
  const rewardH = rewardLines.length * rewardLineH;
  const gapBeforeDivider = 36;
  const gapAfterDivider = 28;
  const metaH = 34;
  const gapAfterMeta = 22;
  const footerH = 28;
  const bottomInnerPad = 62;

  const contentH =
    topInnerPad +
    badgeH +
    gapAfterBadge +
    headingH +
    gapAfterHeading +
    flourishH +
    gapAfterFlourish +
    rewardH +
    gapBeforeDivider +
    2 +
    gapAfterDivider +
    metaH +
    gapAfterMeta +
    footerH +
    bottomInnerPad;

  const ticketH = Math.max(664, contentH);
  const H = ticketH + outerPad * 2;
  const ticketY = outerPad;

  const cCanvas = document.createElement("canvas");
  cCanvas.width = W;
  cCanvas.height = H;
  const c = cCanvas.getContext("2d");

  // Fondo exterior crema-rosado
  const bgGrad = c.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, "#fff1f2");
  bgGrad.addColorStop(0.5, "#ffe4e6");
  bgGrad.addColorStop(1, "#fdf2f8");
  c.fillStyle = bgGrad;
  c.fillRect(0, 0, W, H);

  // Sombra suave detrás del boleto
  c.save();
  c.shadowColor = "rgba(180, 128, 30, 0.24)";
  c.shadowBlur = 38;
  c.shadowOffsetY = 16;
  traceTicketPath(c, ticketX, ticketY, ticketW, ticketH, 34, 28);
  const ticketGrad = c.createLinearGradient(ticketX, ticketY, ticketX + ticketW, ticketY + ticketH);
  ticketGrad.addColorStop(0, "#fffdf5");
  ticketGrad.addColorStop(0.5, "#fffbeb");
  ticketGrad.addColorStop(1, "#fef3c7");
  c.fillStyle = ticketGrad;
  c.fill();
  c.restore();

  // Borde exterior dorado sutil
  traceTicketPath(c, ticketX, ticketY, ticketW, ticketH, 34, 28);
  c.lineWidth = 3;
  c.strokeStyle = "rgba(212, 175, 55, 0.55)";
  c.stroke();

  // Borde interior punteado dorado (alejado de las muescas laterales)
  c.save();
  traceRoundedRect(c, ticketX + 42, ticketY + 26, ticketW - 84, ticketH - 52, 22);
  c.setLineDash([12, 9]);
  c.lineWidth = 3;
  c.strokeStyle = "#d4af37";
  c.stroke();
  c.restore();

  // Detalles suaves en las esquinas
  drawVectorHeart(c, ticketX + 82, ticketY + 56, 20, "rgba(225, 29, 72, 0.2)");
  drawVectorHeart(c, ticketX + ticketW - 82, ticketY + 56, 20, "rgba(225, 29, 72, 0.2)");
  drawVectorSparkle(c, ticketX + 82, ticketY + ticketH - 64, 13, "rgba(212, 175, 55, 0.55)");
  drawVectorSparkle(c, ticketX + ticketW - 82, ticketY + ticketH - 64, 13, "rgba(212, 175, 55, 0.55)");

  // Centrar verticalmente el bloque de contenido si el boleto quedó con alto mínimo
  const extraSpace = Math.max(0, ticketH - contentH);
  let cursorY = ticketY + topInnerPad + extraSpace / 2;
  const centerX = W / 2;

  c.textAlign = "center";
  c.textBaseline = "middle";

  // Insignia superior dorada
  const badgeText = "CUPÓN OFICIAL DE 1ER MES";
  c.font = '700 22px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  const badgeW = c.measureText(badgeText).width + 110;
  traceRoundedRect(c, centerX - badgeW / 2, cursorY, badgeW, badgeH, 999);
  c.fillStyle = "#d4af37";
  c.fill();

  drawVectorSparkle(c, centerX - badgeW / 2 + 28, cursorY + badgeH / 2, 10, "#ffffff");
  drawVectorSparkle(c, centerX + badgeW / 2 - 28, cursorY + badgeH / 2, 10, "#ffffff");
  c.fillStyle = "#ffffff";
  c.fillText(badgeText, centerX, cursorY + badgeH / 2 + 1);
  cursorY += badgeH + gapAfterBadge;

  // Título principal
  c.font = `700 ${headingSize}px "Playfair Display", Georgia, serif`;
  c.fillStyle = "#78350f";
  headingLines.forEach((line) => {
    c.fillText(line, centerX, cursorY + headingLineH / 2);
    cursorY += headingLineH;
  });
  cursorY += gapAfterHeading;

  // Ornamento central con corazón
  c.strokeStyle = "rgba(212, 175, 55, 0.65)";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(centerX - 150, cursorY + flourishH / 2);
  c.lineTo(centerX - 28, cursorY + flourishH / 2);
  c.moveTo(centerX + 28, cursorY + flourishH / 2);
  c.lineTo(centerX + 150, cursorY + flourishH / 2);
  c.stroke();
  drawVectorHeart(c, centerX, cursorY + 2, 22, "#e11d48");
  cursorY += flourishH + gapAfterFlourish;

  // Texto del premio
  c.font = `600 ${rewardSize}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
  c.fillStyle = "#92400e";
  rewardLines.forEach((line) => {
    c.fillText(line, centerX, cursorY + rewardLineH / 2);
    cursorY += rewardLineH;
  });
  cursorY += gapBeforeDivider;

  // Línea divisoria punteada
  c.save();
  c.setLineDash([8, 8]);
  c.lineWidth = 2;
  c.strokeStyle = "rgba(212, 175, 55, 0.55)";
  c.beginPath();
  c.moveTo(ticketX + 110, cursorY);
  c.lineTo(ticketX + ticketW - 110, cursorY);
  c.stroke();
  c.restore();
  cursorY += 2 + gapAfterDivider;

  // Metadatos del cupón
  c.font = '700 24px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  c.fillStyle = "#b45309";
  const leftMeta = "Válido: Cuando tú digas";
  const rightMeta = "Sin fecha de expiración";
  const sepText = "•";
  const metaY = cursorY + metaH / 2;

  const wLeft = c.measureText(leftMeta).width;
  const wSep = c.measureText(sepText).width;
  const wRight = c.measureText(rightMeta).width;
  const iconPad = 28;
  const totalMetaW = wLeft + iconPad + 24 + wSep + 24 + wRight + iconPad;
  let mx = centerX - totalMetaW / 2;

  c.textAlign = "left";
  c.fillText(leftMeta, mx, metaY);
  mx += wLeft + 14;
  drawVectorHeart(c, mx + 4, metaY - 9, 18, "#e11d48");
  mx += iconPad + 10;
  c.fillText(sepText, mx, metaY);
  mx += wSep + 24;
  c.fillText(rightMeta, mx, metaY);
  mx += wRight + 14;
  drawVectorSparkle(c, mx + 4, metaY, 10, "#d4af37");

  cursorY += metaH + gapAfterMeta;

  // Firma y fecha del 1er mes
  const targetDate = getOneMonthTarget();
  const formattedTarget = targetDate.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  c.textAlign = "center";
  c.font = '600 20px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  c.fillStyle = "rgba(161, 98, 7, 0.85)";
  c.fillText(`De: ${appData.myName}   •   1er Mes (${formattedTarget})`, centerX, cursorY + footerH / 2);

  return cCanvas;
}

function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(",");
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/png";
  const binary = atob(parts[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function getReadyCouponDataUrl() {
  if (cachedCouponDataUrl) return cachedCouponDataUrl;
  cachedCouponDataUrl = renderCouponCanvas().toDataURL("image/png");
  return cachedCouponDataUrl;
}

function prepareCouponImage() {
  cachedCouponDataUrl = "";
  const myVersion = ++couponRenderVersion;

  const runRender = () => {
    if (myVersion !== couponRenderVersion) return;
    try {
      cachedCouponDataUrl = renderCouponCanvas().toDataURL("image/png");
    } catch (err) {
      console.warn("No se pudo pre-generar la imagen del cupón:", err);
    }
  };

  if (document.fonts && document.fonts.ready) {
    Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1200))
    ]).then(runRender);
  } else {
    runRender();
  }
}

function triggerCouponDownload(dataUrl) {
  const a = document.createElement("a");
  let blobUrl = "";

  try {
    const blob = dataUrlToBlob(dataUrl);
    blobUrl = URL.createObjectURL(blob);
    a.href = blobUrl;
  } catch (err) {
    a.href = dataUrl;
  }

  a.download = "cupon-primer-mes.png";
  document.body.appendChild(a);
  a.click();
  a.remove();

  if (blobUrl) {
    setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
  }
}

if (downloadCouponBtn) {
  downloadCouponBtn.addEventListener("click", () => {
    try {
      const dataUrl = getReadyCouponDataUrl();
      triggerCouponDownload(dataUrl);
      setCouponDownloadStatus(
        "✅ ¡Cupón descargado como cupon-primer-mes.png!",
        "success",
        5000
      );
    } catch (err) {
      console.error("Error al descargar el cupón:", err);
      setCouponDownloadStatus(
        "❌ No se pudo generar la imagen. Intenta de nuevo.",
        "error"
      );
    }
  });
}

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
  prepareCouponImage();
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
prepareCouponImage();
setInterval(() => {
  updateCounter();
  updateEnvelopeLock();
}, 1000);