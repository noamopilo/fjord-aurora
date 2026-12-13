const startBtn = document.getElementById("start-btn");
const introScreen = document.getElementById("intro-screen");
const appScreen = document.getElementById("app-screen");
const newFjordBtn = document.getElementById("new-fjord-btn");
const textInput = document.getElementById("text-input");
const canvas = document.getElementById("aurora-canvas");
const ctx = canvas.getContext("2d");

let isStarted = false;
let animationId = null;
const bgVideo = document.getElementById("bg-video");

const loader = document.getElementById("loader");

startBtn.addEventListener("click", () => {
  loader.classList.add("show");

  setTimeout(() => {
    introScreen.classList.add("hidden");
    appScreen.classList.remove("hidden");
    bgVideo.pause();

    if (!isStarted) {
      initAll();
      isStarted = true;
    }
    startAnimation();
    loader.classList.remove("show");
  }, 700);
});

const runesMap = {
  a: "ᚨ",
  b: "ᛒ",
  c: "ᚲ",
  d: "ᛞ",
  e: "ᛖ",
  f: "ᚠ",
  g: "ᚷ",
  h: "ᚺ",
  i: "ᛁ",
  j: "ᛃ",
  k: "ᚲ",
  l: "ᛚ",
  m: "ᛗ",
  n: "ᚾ",
  o: "ᛟ",
  p: "ᛈ",
  q: "ᚲ",
  r: "ᚱ",
  s: "ᛊ",
  t: "ᛏ",
  u: "ᚢ",
  v: "ᚠ",
  w: "ᚹ",
  x: "ᚲᛊ",
  y: "ᛃ",
  z: "ᛉ",
  " ": "  ",
};

function textToRunes(text) {
  return text
    .toLowerCase()
    .split("")
    .map((l) => runesMap[l] || l)
    .join("");
}

let goalCursorX = window.innerWidth / 2;
let goalCursorY = window.innerHeight * 0.35;
let cursorX = goalCursorX;
let cursorY = goalCursorY;
let cursorSpeed = 0;
let isFollowingCursor = true;

canvas.addEventListener("click", () => {
  isFollowingCursor = !isFollowingCursor;
});

window.addEventListener("mousemove", (e) => {
  if (!isFollowingCursor) return;
  cursorSpeed = Math.min(
    45,
    Math.hypot(e.clientX - goalCursorX, e.clientY - goalCursorY),
  );
  goalCursorX = e.clientX;
  goalCursorY = e.clientY;
});

let stars = [];
let farMountains = [];
let midMountains = [];
let closeMountains = [];
let time = 0;
let colorMix = 0;
let goalColorMix = 0;

function tint(blue, green, t, alpha) {
  const c = blue.map((v, i) => Math.round(v + (green[i] - v) * t));
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`;
}

newFjordBtn.addEventListener("click", generateFjord);

function generateFjord() {
  const w = canvas.width;
  const horizon = canvas.height * 0.78;

  stars = [];
  for (let i = 0; i < 150; i++) {
    stars.push({
      x: Math.random() * w,
      y: Math.random() * horizon * 0.85,
      size: Math.random() * 1.8 + 0.3,
      blynk: Math.random() * Math.PI * 2,
    });
  }

  farMountains = makeMountains(w, horizon, canvas.height * 0.53, 0.35, 0.5);
  midMountains = makeMountains(w, horizon, canvas.height * 0.47, 0.55, 0.48);
  closeMountains = makeMountains(w, horizon, canvas.height * 0.39, 0.75, 0.53);
}

function makeMountains(width, horizon, maxHeight, roughness, fjordPosition) {
  const points = [];
  const steps = 90;
  let noiseLevel = Math.random() * 10;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * width;

    const distanceToFjord = Math.abs(t - fjordPosition) * 2;
    const fjordProfile = 0.2 + Math.pow(Math.min(1.2, distanceToFjord), 1.4);

    noiseLevel += 0.28;
    const tops =
      Math.sin(noiseLevel * 1.3) * 0.4 +
      Math.cos(noiseLevel * 3.1) * 0.25 +
      Math.sin(noiseLevel * 7.4) * 0.12 +
      (Math.random() - 0.5) * 0.12 * roughness;

    const height = Math.max(8, fjordProfile * maxHeight * (0.75 + tops * 0.5));
    points.push({ x, y: horizon - height });
  }
  return points;
}

function drawAurora(horizon, isReflection = false) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.filter = isReflection ? "blur(6px)" : "blur(8px)";

  const t = colorMix;
  const curtains = [
    {
      blue: [37, 99, 235],
      green: [30, 255, 110],
      alpha: 0.5,
      height: 200,
      freq: 0.0035,
      speed: 0.9,
      offset: 0,
    },
    {
      blue: [56, 189, 248],
      green: [120, 255, 80],
      alpha: 0.4,
      height: 230,
      freq: 0.0045,
      speed: -0.6,
      offset: 2,
    },
    {
      blue: [96, 165, 250],
      green: [60, 255, 170],
      alpha: 0.35,
      height: 170,
      freq: 0.0025,
      speed: 1.2,
      offset: 4,
    },
  ];

  curtains.forEach((c) => {
    const bottomPoints = [];
    const topPoints = [];
    const steps = 50;

    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * canvas.width;
      const dx = x - cursorX;
      const distance = Math.abs(dx);
      const cusorForce = Math.exp(-(distance * distance) / 55000);

      const wave =
        Math.sin(x * c.freq + time * c.speed + c.offset) * 45 +
        Math.cos(x * 0.008 - time * 0.7) * 25;

      const cursorPullY = (cursorY - horizon * 0.42) * cusorForce * 0.85;
      let yBottom = horizon * 0.46 + wave + cursorPullY;
      let ribbonHeight = c.height + cusorForce * (95 + cursorSpeed * 1.5);

      if (isReflection) {
        const distanceToWater = horizon - yBottom;
        yBottom = horizon + distanceToWater * 0.65;
        ribbonHeight *= 0.6;
        bottomPoints.push({ x, y: yBottom });
        topPoints.push({ x, y: yBottom + ribbonHeight });
      } else {
        bottomPoints.push({ x, y: yBottom });
        topPoints.push({ x, y: yBottom - ribbonHeight });
      }
    }

    ctx.beginPath();
    ctx.moveTo(bottomPoints[0].x, bottomPoints[0].y);
    for (let i = 1; i < bottomPoints.length; i++) {
      ctx.lineTo(bottomPoints[i].x, bottomPoints[i].y);
    }
    for (let i = topPoints.length - 1; i >= 0; i--) {
      ctx.lineTo(topPoints[i].x, topPoints[i].y);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(
      0,
      isReflection ? horizon : horizon * 0.1,
      0,
      isReflection ? canvas.height : horizon * 0.65,
    );

    const a = Math.min(1, c.alpha * (1 + t * 0.5));
    grad.addColorStop(0, tint(c.blue, c.green, t, 0));
    grad.addColorStop(0.5, tint(c.blue, c.green, t, a));
    grad.addColorStop(1, tint(c.blue, c.green, t, a * 0.8));

    ctx.fillStyle = grad;
    ctx.fill();
  });

  if (!isReflection) {
    const cursorGlow = ctx.createRadialGradient(
      cursorX,
      cursorY,
      10,
      cursorX,
      cursorY,
      200,
    );
    cursorGlow.addColorStop(0, tint([125, 211, 252], [80, 255, 140], t, 0.35));
    cursorGlow.addColorStop(0.5, tint([96, 165, 250], [60, 255, 120], t, 0.12));
    cursorGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cursorGlow;
    ctx.fillRect(0, 0, canvas.width, horizon);
  }
  ctx.restore();
}

function drawMountainLayer(points, horizon, colorTop, colorBottom) {
  ctx.save();
  const grad = ctx.createLinearGradient(
    0,
    horizon - canvas.height * 0.45,
    0,
    horizon,
  );
  grad.addColorStop(0, colorTop);
  grad.addColorStop(1, colorBottom);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  points.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.lineTo(canvas.width, horizon);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRunes(horizon) {
  const input = textInput.value.trim();
  const runeText = textToRunes(input);
  if (!runeText) return;

  ctx.save();
  ctx.textAlign = "center";
  const letters = runeText.split("");
  const charWidth = Math.min(44, (canvas.width * 0.8) / letters.length);
  const startX = canvas.width / 2 - ((letters.length - 1) * charWidth) / 2;

  ctx.save();
  ctx.filter = "blur(30px)";
  ctx.fillStyle = "rgba(2, 8, 20, 0.55)";
  ctx.beginPath();
  ctx.ellipse(
    canvas.width / 2,
    horizon * 0.34 + 15,
    letters.length * charWidth * 0.5 + 60,
    65,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();

  letters.forEach((rune, i) => {
    const x = startX + i * charWidth;
    const floatY = Math.sin(time * 2.5 + i * 0.6) * 8;
    const dx = x - cursorX;
    const dy = horizon * 0.34 - cursorY;
    const dist = Math.hypot(dx, dy);
    const cursorBoost = Math.max(0, 1 - dist / 240);

    const y = horizon * 0.34 + floatY - cursorBoost * 28;
    const size = 40 + Math.sin(time * 3 + i) * 3 + cursorBoost * 15;

    ctx.font = `bold ${Math.round(size)}px serif`;
    ctx.shadowColor = cursorBoost > 0.2 ? "#c084fc" : "#048a5d";
    ctx.shadowBlur = 18 + cursorBoost * 28;
    ctx.fillStyle = `rgba(200, 250, 229, ${0.88 + cursorBoost * 0.12})`;
    ctx.fillText(rune, x, y);
  });

  ctx.font = "italic 24px 'Cormorant Garamond', serif";
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgb(92, 96, 100)";
  ctx.fillText(`"${input}"`, canvas.width / 2, horizon * 0.34 + 44);
  ctx.restore();
}

function initAll() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  generateFjord();
}

function animate() {
  animationId = requestAnimationFrame(animate);
  time += 0.018;
  cursorX += (goalCursorX - cursorX) * 0.08;
  cursorY += (goalCursorY - cursorY) * 0.08;
  cursorSpeed *= 0.92;
  colorMix += (goalColorMix - colorMix) * 0.08;

  const horizon = canvas.height * 0.78;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon);
  skyGrad.addColorStop(0, "#02040a");
  skyGrad.addColorStop(0.5, "#071529");
  skyGrad.addColorStop(1, "#0e2942");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, horizon);

  stars.forEach((s) => {
    const brightness = 0.4 + Math.sin(time * 2 + s.blynk) * 0.4;
    ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  });

  drawAurora(horizon, false);

  drawMountainLayer(farMountains, horizon, "#0d2238", "#071322");
  drawMountainLayer(midMountains, horizon, "#071322", "#030912");
  drawMountainLayer(closeMountains, horizon, "#030811", "#010308");

  const waterGrad = ctx.createLinearGradient(0, horizon, 0, canvas.height);
  waterGrad.addColorStop(0, "#040e1c");
  waterGrad.addColorStop(1, "#010206");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, horizon, canvas.width, canvas.height - horizon);

  ctx.save();
  ctx.filter = "blur(12px)";
  const mist = ctx.createLinearGradient(0, horizon - 70, 0, horizon + 25);
  mist.addColorStop(0, "rgba(14, 41, 66, 0)");
  mist.addColorStop(0.65, tint([37, 99, 235], [30, 255, 110], colorMix, 0.14));
  mist.addColorStop(1, "rgba(4, 14, 28, 0)");
  ctx.fillStyle = mist;
  ctx.fillRect(-20, horizon - 70, canvas.width + 40, 95);
  ctx.restore();

  drawAurora(horizon, true);

  ctx.save();
  for (let y = horizon + 4; y < canvas.height; y += 7) {
    const depth = (y - horizon) / (canvas.height - horizon);
    const waveOffset = Math.sin(y * 0.25 + time * 2.5) * (12 * depth);

    ctx.strokeStyle = tint(
      [147, 197, 253],
      [120, 255, 160],
      colorMix,
      0.03 + depth * 0.05,
    );
    ctx.lineWidth = 0.3 + depth * 1;

    ctx.beginPath();
    for (let x = 0; x < canvas.width; x += 90) {
      const startX = x + waveOffset + Math.sin(y + x) * 20;
      const rippleLength = 35 + depth * 45;
      ctx.moveTo(startX, y);
      ctx.lineTo(startX + rippleLength, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  drawRunes(horizon);
}

function startAnimation() {
  if (animationId === null) animate();
}

function stopAnimation() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

document.querySelectorAll(".fact").forEach((box) => {
  const facts = box.getAttribute("data-facts").split("|");
  const textElement = box.querySelector(".fact-text");
  const btn = box.querySelector(".next-fact-btn");
  let index = 0;

  btn.addEventListener("click", () => {
    index = (index + 1) % facts.length;
    textElement.textContent = facts[index];
  });
});

const backBtn = document.getElementById("back-btn");

backBtn.addEventListener("click", () => {
  loader.classList.add("show");

  setTimeout(() => {
    stopAnimation();
    appScreen.classList.add("hidden");
    introScreen.classList.remove("hidden");
    bgVideo.play();
    startBtn.textContent = "Continue Journey";
    loader.classList.remove("show");
  }, 700);
});

document.addEventListener("visibilitychange", () => {
  if (appScreen.classList.contains("hidden")) return;
  document.hidden ? stopAnimation() : startAnimation();
});

const slider = document.getElementById("color-slider");
const thumb = document.getElementById("slider-thumb");

function setSlider(clientY) {
  const rect = slider.getBoundingClientRect();
  const pos = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
  thumb.style.top = `calc(${pos} * (100% - 28px) + 14px)`;
  goalColorMix = pos;
}

slider.addEventListener("pointerdown", (e) => {
  slider.setPointerCapture(e.pointerId);
  slider.classList.add("dragging");
  setSlider(e.clientY);
});

slider.addEventListener("pointermove", (e) => {
  if (slider.hasPointerCapture(e.pointerId)) setSlider(e.clientY);
});

slider.addEventListener("pointerup", () => {
  slider.classList.remove("dragging");
});

const bgAudio = document.getElementById("bg-audio");
const muteBtn = document.getElementById("mute-btn");
const muteIcon = document.getElementById("mute-icon");

muteIcon.src = "volume-mute.svg";

window.addEventListener(
  "click",
  (e) => {
    if (e.target === muteBtn || muteBtn.contains(e.target)) return;
    if (bgAudio.paused) {
      bgAudio.play();
      muteIcon.src = "volume.svg";
    }
  },
  { once: true },
);

muteBtn.addEventListener("click", () => {
  if (bgAudio.paused) {
    bgAudio.play();
    muteIcon.src = "volume.svg";
  } else {
    bgAudio.pause();
    muteIcon.src = "volume-mute.svg";
  }
});

const shareBtn = document.getElementById("share-btn");
const copied = document.getElementById("copied");

shareBtn.addEventListener("click", () => {
  const msg = textInput.value.trim();
  const url = `${window.location.origin}${window.location.pathname}?msg=${encodeURIComponent(msg)}`;
  navigator.clipboard.writeText(url);

  copied.classList.add("show");
  setTimeout(() => copied.classList.remove("show"), 1500);
});

window.addEventListener("load", () => {
  const params = new URLSearchParams(window.location.search);
  const sharedMsg = params.get("msg");

  if (sharedMsg) {
    textInput.value = sharedMsg;
    setTimeout(() => {
      startBtn.click();
    }, 100);
  }
});

const saveBtn = document.getElementById("save-btn");

saveBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "aurora-fjord.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

const weatherElement = document.getElementById("weather");

async function loadWeather() {
  try {
    const url =
      "https://api.open-meteo.com/v1/forecast?latitude=69.65&longitude=18.96&current=temperature_2m,cloud_cover,is_day";
    const res = await fetch(url);
    const data = await res.json();
    const temp = Math.round(data.current.temperature_2m);
    const dark = data.current.is_day === 0;
    const clear = data.current.cloud_cover < 50;

    weatherElement.textContent = `Tromsø ${temp}°C · Aurora ${dark && clear ? "visible" : "not visible"}`;
  } catch {
    weatherElement.textContent = "";
  }
}

loadWeather();
setInterval(loadWeather, 10 * 60 * 1000);

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.remove("show"), 1500);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") window.location.hash = "#";
});
