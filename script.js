const startBtn = document.getElementById("start-btn");
const introScreen = document.getElementById("intro-screen");
const appScreen = document.getElementById("app-screen");
const newFjordBtn = document.getElementById("new-fjord-btn");
const textInput = document.getElementById("text-input");
const canvas = document.getElementById("aurora-canvas");
const ctx = canvas.getContext("2d");

startBtn.addEventListener("click", () => {
  introScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  initAll();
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
  ctx.filter = isReflection ? "blur(22px)" : "blur(24px)";

  const curtains = [
    {
      colorTop: "rgba(16, 185, 129, 0)",
      colorMid: "rgba(16, 185, 129, 0.45)",
      colorBot: "rgba(52, 211, 153, 0.15)",
      height: 220,
      freq: 0.0035,
      speed: 0.9,
      offset: 0,
    },
    {
      colorTop: "rgba(139, 92, 246, 0)",
      colorMid: "rgba(168, 85, 247, 0.35)",
      colorBot: "rgba(6, 182, 212, 0.12)",
      height: 260,
      freq: 0.0045,
      speed: -0.6,
      offset: 2,
    },
    {
      colorTop: "rgba(52, 211, 153, 0)",
      colorMid: "rgba(110, 231, 183, 0.32)",
      colorBot: "rgba(16, 185, 129, 0.05)",
      height: 180,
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
    grad.addColorStop(0, c.colorTop);
    grad.addColorStop(0.5, c.colorMid);
    grad.addColorStop(1, c.colorBot);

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
    cursorGlow.addColorStop(0, "rgba(110, 231, 183, 0.35)");
    cursorGlow.addColorStop(0.5, "rgba(168, 85, 247, 0.12)");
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
    ctx.shadowColor = cursorBoost > 0.2 ? "#c084fc" : "#10b981";
    ctx.shadowBlur = 18 + cursorBoost * 28;
    ctx.fillStyle = `rgba(200, 250, 229, ${0.88 + cursorBoost * 0.12})`;
    ctx.fillText(rune, x, y);
  });

  ctx.font = "14px sans-serif";
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(97, 103, 110, 0.75)";
  ctx.fillText(`"${input}"`, canvas.width / 2, horizon * 0.34 + 44);
  ctx.restore();
}

function initAll() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  generateFjord();

  function animate() {
    time += 0.018;
    cursorX += (goalCursorX - cursorX) * 0.08;
    cursorY += (goalCursorY - cursorY) * 0.08;
    cursorSpeed *= 0.92;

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
    mist.addColorStop(0.65, "rgba(16, 185, 129, 0.14)");
    mist.addColorStop(1, "rgba(4, 14, 28, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(-20, horizon - 70, canvas.width + 40, 95);
    ctx.restore();

    drawAurora(horizon, true);

    ctx.save();
    for (let y = horizon + 4; y < canvas.height; y += 7) {
      const depth = (y - horizon) / (canvas.height - horizon);
      const waveOffset = Math.sin(y * 0.25 + time * 2.5) * (12 * depth);

      ctx.strokeStyle = `rgba(110, 231, 183, ${0.03 + depth * 0.05})`;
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
    requestAnimationFrame(animate);
  }
  animate();
}

document.querySelectorAll(".fact").forEach((box) => {
  const facts = box.getAttribute("data-facts").split("|");
  const textElement = box.querySelector(".fact-text");
  const btn = box.querySelector(".next-fact-btn");
  let index = 0;

  btn.addEventListener("click", () => {
    index = (index - 1) % facts.length;
    textElement.textContent = facts[index];
  });
});
