/* 1. Canvas Fireworks & Starfield */
const canvas = document.getElementById("skyCanvas");
const ctx = canvas.getContext("2d");
let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

const stars = Array.from({ length: 130 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: Math.random() * 1.6 + 0.3,
  alpha: Math.random(),
  speed: Math.random() * 0.015 + 0.005,
}));

const particles = [];
const palette = ["#f5d07a", "#fde8b2", "#f4a4b8", "#ffcad4", "#ffffff", "#e6b85c"];

function createFirework(x, y, count = 58) {
  const color = palette[Math.floor(Math.random() * palette.length)];
  const secondary = palette[Math.floor(Math.random() * palette.length)];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * 4.5 + 1.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: Math.random() * 0.016 + 0.011,
      color: i % 2 === 0 ? color : secondary,
      size: Math.random() * 2.4 + 1,
    });
  }
}

function animateSky() {
  ctx.clearRect(0, 0, width, height);

  stars.forEach((s) => {
    s.alpha += s.speed;
    const a = 0.25 + 0.75 * Math.abs(Math.sin(s.alpha));
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 245, 220, ${a})`;
    ctx.fill();
  });

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.045;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.life -= p.decay;

    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = p.color;
    ctx.fill();
    ctx.restore();
  }

  requestAnimationFrame(animateSky);
}
animateSky();

setInterval(() => {
  if (Math.random() < 0.75) {
    createFirework(
      width * (0.15 + Math.random() * 0.7),
      height * (0.12 + Math.random() * 0.35),
      44
    );
  }
}, 2400);

document.addEventListener("click", (e) => {
  if (e.target.closest("button, input, textarea, .envelope-wrapper, .letter-paper, .book")) {
    return;
  }
  createFirework(e.clientX, e.clientY, 64);
  spawnHeart(e.clientX);
});

/* 2. Floating Hearts */
const heartsLayer = document.getElementById("heartsLayer");
function spawnHeart(x = Math.random() * window.innerWidth) {
  const heart = document.createElement("div");
  heart.className = "floating-heart";
  heart.textContent = Math.random() > 0.4 ? "♥" : "✨";
  heart.style.left = `${x}px`;
  heart.style.color = Math.random() > 0.5 ? "#f4a4b8" : "#f5d07a";
  heart.style.fontSize = `${0.8 + Math.random() * 1.1}rem`;
  heart.style.animationDuration = `${6 + Math.random() * 5}s`;
  heartsLayer.appendChild(heart);
  setTimeout(() => heart.remove(), 11000);
}

/* 3. Celebrate Button */
document.getElementById("celebrateBtn").addEventListener("click", () => {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      createFirework(
        width * (0.15 + Math.random() * 0.7),
        height * (0.15 + Math.random() * 0.45),
        70
      );
      spawnHeart(Math.random() * width);
      spawnHeart(Math.random() * width);
    }, i * 260);
  }
  playChimeChord();
});

/* 4. Envelope Interaction (Passcode + Pop-up Letter) */
const LETTER_PASSCODE = "280209"; // change to your secret passcode

const envelope = document.getElementById("envelope");
const envelopeHint = document.getElementById("envelopeHint");
const letterBackdrop = document.getElementById("letterBackdrop");
const closeLetterBtn = document.getElementById("closeLetterBtn");

const passcodeBackdrop = document.getElementById("passcodeBackdrop");
const passcodeCard = passcodeBackdrop.querySelector(".passcode-card");
const passcodeForm = document.getElementById("passcodeForm");
const passcodeInput = document.getElementById("passcodeInput");
const passcodeError = document.getElementById("passcodeError");
const closePasscodeBtn = document.getElementById("closePasscodeBtn");

let letterUnlocked = false;

function openPasscodePrompt() {
  if (letterUnlocked) {
    openLetter();
    return;
  }
  passcodeBackdrop.classList.add("open");
  passcodeBackdrop.setAttribute("aria-hidden", "false");
  passcodeError.textContent = "";
  passcodeInput.value = "";
  setTimeout(() => passcodeInput.focus(), 100);
}

function closePasscodePrompt() {
  passcodeBackdrop.classList.remove("open");
  passcodeBackdrop.setAttribute("aria-hidden", "true");
}

function openLetter() {
  envelope.classList.add("open");
  letterBackdrop.classList.add("open");
  letterBackdrop.setAttribute("aria-hidden", "false");
  envelopeHint.textContent = "Letter opened — tap to view again";
  createFirework(width / 2, height * 0.35, 50);
  playChimeChord();
}

function closeLetter() {
  letterBackdrop.classList.remove("open");
  letterBackdrop.setAttribute("aria-hidden", "true");
  setTimeout(() => {
    envelope.classList.remove("open");
    envelopeHint.textContent = "Tap the seal to open";
  }, 450);
}

envelope.addEventListener("click", openPasscodePrompt);
envelope.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openPasscodePrompt();
  }
});

passcodeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (passcodeInput.value.trim() === LETTER_PASSCODE) {
    letterUnlocked = true;
    closePasscodePrompt();
    openLetter();
  } else {
    passcodeError.textContent = "Incorrect passcode — try again.";
    passcodeCard.classList.remove("shake");
    void passcodeCard.offsetWidth; // restart animation
    passcodeCard.classList.add("shake");
  }
});

closePasscodeBtn.addEventListener("click", closePasscodePrompt);
passcodeBackdrop.addEventListener("click", (e) => {
  if (e.target === passcodeBackdrop) closePasscodePrompt();
});

closeLetterBtn.addEventListener("click", closeLetter);
letterBackdrop.addEventListener("click", (e) => {
  if (e.target === letterBackdrop) closeLetter();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (passcodeBackdrop.classList.contains("open")) closePasscodePrompt();
    if (letterBackdrop.classList.contains("open")) closeLetter();
  }
});

/* 5. Sky Lantern Wish Sender */
const wishForm = document.getElementById("wishForm");
const wishInput = document.getElementById("wishInput");
const wishStatus = document.getElementById("wishStatus");

wishForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = wishInput.value.trim();
  if (!text) return;

  const lantern = document.createElement("div");
  lantern.className = "lantern";
  lantern.textContent = `“${text}”`;
  lantern.style.left = `${20 + Math.random() * 60}%`;
  document.body.appendChild(lantern);

  wishInput.value = "";
  wishStatus.textContent = "Your wish is floating into the 2027 sky ✨";
  playChimeChord();
  setTimeout(() => lantern.remove(), 9500);
});

/* 6. Web Audio API Ambient Chimes */
let audioCtx = null;
let chimeInterval = null;
let chimesOn = false;
const chimeBtn = document.getElementById("chimeBtn");
const chimeIcon = document.getElementById("chimeIcon");
const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];

function playTone(freq, duration = 2.6, vol = 0.045) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(vol, audioCtx.currentTime + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playChimeChord() {
  if (!chimesOn) return;
  [0, 2, 3].forEach((idx, i) => {
    setTimeout(() => playTone(notes[idx], 2.8, 0.04), i * 160);
  });
}

chimeBtn.addEventListener("click", () => {
  chimesOn = !chimesOn;
  chimeIcon.textContent = chimesOn ? "🎵" : "🔇";
  if (chimesOn) {
    playChimeChord();
    chimeInterval = setInterval(() => {
      const f = notes[Math.floor(Math.random() * notes.length)];
      playTone(f, 3, 0.032);
    }, 2200);
  } else {
    clearInterval(chimeInterval);
  }
});

/* 7. Photo Gallery Book */
const bookPages = [
  { src: "photos/memory-1.jpg", alt: "Memory 1", date: "2026", className: "photo-1" },
  { src: "photos/memory-2.jpg", alt: "Memory 2", date: "2026" },
  { src: "photos/memory-3.jpg", alt: "Memory 3", date: "2026" },
  { src: "photos/memory-4.jpg", alt: "Memory 4", date: "2026" },
  { src: "photos/memory-5.jpg", alt: "Memory 5", date: "2026" },
  { src: "photos/memory-6.jpg", alt: "Memory 6", date: "2026" },
  { src: "photos/memory-7.jpg", alt: "Memory 7", date: "2026, our very first", className: "photo-7" },
];

let currentPage = 0;

const bookImage = document.getElementById("bookImage");
const bookDate = document.getElementById("bookDate");
const bookCounter = document.getElementById("bookCounter");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");

function renderBookPage() {
  const page = bookPages[currentPage];
  bookImage.src = page.src;
  bookImage.alt = page.alt;
  bookImage.className = page.className || "";
  bookDate.textContent = page.date;
  bookCounter.textContent = `Page ${currentPage + 1} of ${bookPages.length}`;

  prevPageBtn.disabled = currentPage === 0;
  nextPageBtn.disabled = currentPage === bookPages.length - 1;
}

function goToPage(nextIndex) {
  if (nextIndex < 0 || nextIndex >= bookPages.length) return;
  currentPage = nextIndex;
  renderBookPage();
}

prevPageBtn.addEventListener("click", () => goToPage(currentPage - 1));
nextPageBtn.addEventListener("click", () => goToPage(currentPage + 1));

document.addEventListener("keydown", (e) => {
  if (letterBackdrop.classList.contains("open")) return;
  if (e.key === "ArrowRight") goToPage(currentPage + 1);
  if (e.key === "ArrowLeft") goToPage(currentPage - 1);
});

renderBookPage();