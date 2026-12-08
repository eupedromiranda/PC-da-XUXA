// Sintetizador de sons retrô (sem precisar de arquivos .mp3)
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playTone(freq, duration = 0.08, type = "square") {
  if (!audioCtx) audioCtx = new AudioCtx();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playMagicSound() {
  [523, 659, 784, 1046].forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.12, "triangle"), i * 70);
  });
}

// Tela de Boot
window.addEventListener("load", () => {
  const progress = document.getElementById("boot-progress");
  const bootScreen = document.getElementById("boot-screen");
  setTimeout(() => {
    if (progress) progress.style.width = "100%";
  }, 100);
  setTimeout(() => {
    if (bootScreen) bootScreen.classList.add("hidden");
  }, 1800);
  resetIdleTimer();
});

// Proteção de Tela (manual ou automática após 35s sem mexer)
const screensaver = document.getElementById("screensaver");
let idleTimer = null;

function openScreensaver() {
  screensaver?.classList.add("active");
}

function closeScreensaver() {
  if (screensaver?.classList.contains("active")) {
    screensaver.classList.remove("active");
    playTone(580, 0.05);
  }
  resetIdleTimer();
}

function resetIdleTimer() {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(openScreensaver, 35000);
}

["mousemove", "keydown", "pointerdown"].forEach((evt) => {
  document.addEventListener(evt, () => {
    if (screensaver?.classList.contains("active") && evt !== "mousemove") {
      closeScreensaver();
    } else {
      resetIdleTimer();
    }
  });
});

screensaver?.addEventListener("mousemove", closeScreensaver);
screensaver?.addEventListener("click", closeScreensaver);

document.getElementById("btn-open-screensaver")?.addEventListener("click", () => {
  startMenu?.classList.remove("open");
  playMagicSound();
  openScreensaver();
});

// Controle de Janelas e Barra de Tarefas
let topZ = 20;

function setFocusedWindow(win) {
  document.querySelectorAll(".window").forEach((w) => w.classList.remove("focused"));
  delete win.dataset.minimized;
  topZ += 1;
  win.style.zIndex = topZ;
  win.classList.add("active", "focused");
  renderTaskbarWindows();
}

function openWindowById(id) {
  const win = document.getElementById(id);
  if (win) {
    playTone(620, 0.06);
    setFocusedWindow(win);
  }
}

function renderTaskbarWindows() {
  const container = document.getElementById("taskbar-windows");
  if (!container) return;
  container.innerHTML = "";

  document.querySelectorAll(".window").forEach((win) => {
    const isOpen = win.classList.contains("active");
    const isFocused = win.classList.contains("focused");
    if (!isOpen && !win.dataset.minimized) return;

    const titleText = win.querySelector(".window-header span")?.textContent || "Janela";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `task-item raised ${isFocused ? "active-task" : ""}`;
    btn.textContent = titleText;

    btn.addEventListener("click", () => {
      if (win.dataset.minimized === "true") {
        delete win.dataset.minimized;
        playTone(640, 0.05);
        setFocusedWindow(win);
      } else if (win.classList.contains("focused")) {
        win.classList.remove("active", "focused");
        win.dataset.minimized = "true";
        playTone(340, 0.05);
        renderTaskbarWindows();
      } else {
        setFocusedWindow(win);
      }
    });

    container.appendChild(btn);
  });
}

document.querySelectorAll(".desktop-icon").forEach((icon) => {
  icon.addEventListener("click", () => {
    openWindowById(icon.getAttribute("data-open"));
  });
});

document.querySelectorAll(".window").forEach((win) => {
  win.addEventListener("mousedown", () => {
    if (win.classList.contains("active")) {
      setFocusedWindow(win);
    }
  });
});

document.querySelectorAll(".btn-min").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const win = document.getElementById(btn.getAttribute("data-min"));
    if (!win) return;
    playTone(340, 0.06);
    win.classList.remove("active", "focused");
    win.dataset.minimized = "true";
    renderTaskbarWindows();
  });
});

document.querySelectorAll(".btn-close").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    playTone(300, 0.07);
    const win = document.getElementById(btn.getAttribute("data-close"));
    if (!win) return;
    delete win.dataset.minimized;
    win.classList.remove("active", "focused");
    renderTaskbarWindows();
  });
});

// Arrastar e Redimensionar Janelas
let activeDrag = null;
let activeResize = null;
let offsetX = 0;
let offsetY = 0;
let startWidth = 0;
let startHeight = 0;
let startMouseX = 0;
let startMouseY = 0;

document.querySelectorAll(".window-header").forEach((header) => {
  header.addEventListener("mousedown", (e) => {
    if (e.target.closest("button")) return;
    const win = header.parentElement;
    setFocusedWindow(win);
    activeDrag = win;
    const rect = win.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
  });
});

document.querySelectorAll(".resize-handle").forEach((handle) => {
  handle.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    const win = handle.parentElement;
    setFocusedWindow(win);
    activeResize = win;
    const rect = win.getBoundingClientRect();
    startWidth = rect.width;
    startHeight = rect.height;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
  });
});

document.addEventListener("mousemove", (e) => {
  if (activeDrag) {
    const maxX = Math.max(0, window.innerWidth - activeDrag.offsetWidth);
    const maxY = Math.max(0, window.innerHeight - 46 - activeDrag.offsetHeight);
    activeDrag.style.left = `${Math.max(0, Math.min(e.clientX - offsetX, maxX))}px`;
    activeDrag.style.top = `${Math.max(0, Math.min(e.clientY - offsetY, maxY))}px`;
  }

  if (activeResize) {
    const maxW = window.innerWidth - activeResize.offsetLeft - 8;
    const maxH = window.innerHeight - 46 - activeResize.offsetTop - 8;
    const nextW = Math.max(270, Math.min(startWidth + (e.clientX - startMouseX), maxW));
    const nextH = Math.max(150, Math.min(startHeight + (e.clientY - startMouseY), maxH));
    activeResize.style.width = `${nextW}px`;
    activeResize.style.height = `${nextH}px`;
  }
});

document.addEventListener("mouseup", () => {
  activeDrag = null;
  activeResize = null;
});

// Menu Iniciar
const startBtn = document.getElementById("start-btn");
const startMenu = document.getElementById("start-menu");

if (startBtn && startMenu) {
  startBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    playTone(500, 0.05);
    startMenu.classList.toggle("open");
  });

  document.addEventListener("click", (e) => {
    if (!startMenu.contains(e.target) && e.target !== startBtn) {
      startMenu.classList.remove("open");
    }
  });

  startMenu.querySelectorAll("li[data-open]").forEach((item) => {
    item.addEventListener("click", () => {
      openWindowById(item.getAttribute("data-open"));
      startMenu.classList.remove("open");
    });
  });
}

// Papel de Parede e CRT
const wallpapers = ["#ff4da6", "#7b2cbf", "#00b4d8", "#ff9f1c"];
let wpIndex = 0;

document.getElementById("btn-mudar-fundo")?.addEventListener("click", () => {
  wpIndex = (wpIndex + 1) % wallpapers.length;
  document.body.style.backgroundColor = wallpapers[wpIndex];
  playMagicSound();
  startMenu?.classList.remove("open");
});

document.getElementById("btn-toggle-crt")?.addEventListener("click", () => {
  document.body.classList.toggle("crt-active");
  playMagicSound();
  startMenu?.classList.remove("open");
});

// Som Teste
document.getElementById("btn-som-teste")?.addEventListener("click", playMagicSound);

// Mural de Recadinhos
const recados = [
  "Oi! Hoje o dia tá ótimo pra inventar alguma coisa legal.",
  "Dica clássica: salve seu desenho no Paint antes de fechar!",
  "Lembrete: beber água também faz parte da missão.",
  "Modo nostalgia ativado com sucesso ⭐",
  "Se clicar na estrela várias vezes, você vira campeão da área de trabalho."
];

document.getElementById("btn-novo-recado")?.addEventListener("click", () => {
  const box = document.getElementById("recado-box");
  if (!box) return;
  const msg = recados[Math.floor(Math.random() * recados.length)];
  box.textContent = msg;
  playTone(740, 0.07, "triangle");
});

// Sorte do Dia
const sortes = [
  { frase: "Uma ideia bem boba vai virar um projeto legal.", cor: "Rosa Choque" },
  { frase: "Você vai achar um atalho que economiza tempo.", cor: "Amarelo Ouro" },
  { frase: "Hora de testar algo novo sem medo de errar.", cor: "Azul Céu" },
  { frase: "Alguém vai rir com alguma coisa que você criar hoje.", cor: "Roxo Estrela" }
];

document.getElementById("btn-sortear")?.addEventListener("click", () => {
  const item = sortes[Math.floor(Math.random() * sortes.length)];
  const num = Math.floor(1 + Math.random() * 99);
  const fraseEl = document.getElementById("sorte-frase");
  const extraEl = document.getElementById("sorte-extra");
  if (fraseEl) fraseEl.textContent = item.frase;
  if (extraEl) extraEl.textContent = `Cor da sorte: ${item.cor} | Número: ${String(num).padStart(2, "0")}`;
  playMagicSound();
});

// Jogo Pegar Estrela
const gameArena = document.getElementById("game-arena");
const starTarget = document.getElementById("star-target");
const gameScoreEl = document.getElementById("game-score");
let score = 0;

function moveStarRandomly() {
  if (!gameArena || !starTarget) return;
  const maxX = Math.max(0, gameArena.clientWidth - 36);
  const maxY = Math.max(0, gameArena.clientHeight - 36);
  starTarget.style.left = `${Math.floor(Math.random() * maxX)}px`;
  starTarget.style.top = `${Math.floor(Math.random() * maxY)}px`;
}

starTarget?.addEventListener("click", () => {
  score += 1;
  if (gameScoreEl) gameScoreEl.textContent = `Pontos: ${score}`;
  playTone(880, 0.06, "triangle");
  moveStarRandomly();
});

document.getElementById("btn-reset-game")?.addEventListener("click", () => {
  score = 0;
  if (gameScoreEl) gameScoreEl.textContent = "Pontos: 0";
  playTone(320, 0.06);
  moveStarRandomly();
});

// Lixeira
document.getElementById("btn-empty-trash")?.addEventListener("click", () => {
  const list = document.getElementById("trash-list");
  const msg = document.getElementById("trash-msg");
  if (!list || !msg) return;
  list.innerHTML = "<li>Lixeira vazia!</li>";
  list.classList.add("empty");
  msg.textContent = "Tudo limpo por aqui.";
  playMagicSound();
});

// Diário (localStorage)
const notepad = document.getElementById("notepad-area");
const btnSalvar = document.getElementById("btn-salvar");
const STORAGE_KEY = "pc_da_xuxa_notas";

if (notepad && btnSalvar) {
  notepad.value = localStorage.getItem(STORAGE_KEY) || "";
  btnSalvar.addEventListener("click", () => {
    localStorage.setItem(STORAGE_KEY, notepad.value);
    playMagicSound();
    btnSalvar.textContent = "Salvo! ⭐";
    setTimeout(() => {
      btnSalvar.textContent = "Salvar no navegador";
    }, 1200);
  });
}

// Aplicativo Paint
const canvas = document.getElementById("paint-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const sizeInput = document.getElementById("paint-size");
const btnEraser = document.getElementById("btn-eraser");
const btnClearPaint = document.getElementById("btn-clear-paint");
const btnDownloadPaint = document.getElementById("btn-download-paint");
const swatches = document.querySelectorAll(".color-swatch");

let currentColor = "#ff1493";
let isEraser = false;
let isDrawing = false;
let lastX = 0;
let lastY = 0;

function fillCanvasWhite() {
  if (!canvas || !ctx) return;
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

if (canvas && ctx) {
  fillCanvasWhite();

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function startDrawing(e) {
    isDrawing = true;
    const { x, y } = getCanvasCoords(e);
    lastX = x;
    lastY = y;
  }

  function draw(e) {
    if (!isDrawing) return;
    const { x, y } = getCanvasCoords(e);
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.strokeStyle = isEraser ? "#ffffff" : currentColor;
    ctx.lineWidth = sizeInput ? Number(sizeInput.value) : 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    lastX = x;
    lastY = y;
  }

  function stopDrawing() {
    isDrawing = false;
  }

  canvas.addEventListener("pointerdown", startDrawing);
  canvas.addEventListener("pointermove", draw);
  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointerleave", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);

  swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      currentColor = swatch.getAttribute("data-color");
      isEraser = false;
      btnEraser?.classList.remove("active-tool");
      swatches.forEach((s) => s.classList.remove("active"));
      swatch.classList.add("active");
      playTone(700, 0.04);
    });
  });

  btnEraser?.addEventListener("click", () => {
    isEraser = !isEraser;
    btnEraser.classList.toggle("active-tool", isEraser);
    if (isEraser) {
      swatches.forEach((s) => s.classList.remove("active"));
    } else {
      const activeSwatch = [...swatches].find(
        (s) => s.getAttribute("data-color") === currentColor
      );
      if (activeSwatch) activeSwatch.classList.add("active");
    }
    playTone(420, 0.05);
  });

  btnClearPaint?.addEventListener("click", () => {
    fillCanvasWhite();
    playTone(260, 0.09);
  });

  btnDownloadPaint?.addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = "desenho-pc-da-xuxa.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    playMagicSound();
  });
}

// Relógio da Barra de Tarefas
function updateClock() {
  const clockEl = document.getElementById("clock");
  if (!clockEl) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  clockEl.textContent = `${hh}:${mm}`;
}

updateClock();
setInterval(updateClock, 1000);