// ====== EDIT THIS ======
const SONGS = [
  { title: "Humsafar",            image: "assets/images/image1.jpg", audio: "assets/audio/audio1.mp3" },
  { title: "Yes, Yes I Love You", image: "assets/images/image2.jpg", audio: "assets/audio/audio2.mp3" },
  { title: "O Sanam",             image: "assets/images/image3.jpg", audio: "assets/audio/audio3.mp3" },
  { title: "Bol Na Halke Halke",              image: "assets/images/image4.jpg", audio: "assets/audio/audio4.mp3" },
  { title: "Achchi Lagti Ho",              image: "assets/images/image5.jpg", audio: "assets/audio/audio5.mp3" },
];
// =======================

const $ = (id) => document.getElementById(id);
const steps = [$("step1"), $("step2")];
const videoBox = $("videoBox");
const video = $("surpriseVideo");

// showStep(0) = question, showStep(1) = song picker, showStep(2) = nothing (only background)
function showStep(n) {
  steps.forEach((s, i) => s.classList.toggle("active", i === n));
}

/* ---------------- STEP 1: YES / NO ---------------- */
$("yesBtn").addEventListener("click", () => {
  video.pause();
  showStep(1);
  burstConfetti(80);
  if (!built) buildCarousel();
  setActive(0);              // image 1 in the middle, audio 1 plays
});

$("noBtn").addEventListener("click", () => {
  videoBox.classList.add("show");
  video.muted = false;
  video.currentTime = 0;
  video.play().catch(() => {});
});

/* ---------------- STEP 2: SONG CAROUSEL ---------------- */
const audios = SONGS.map((s) => new Audio(s.audio));
const carousel = $("carousel");
const canHover = window.matchMedia("(hover: hover)").matches;

let built = false;
let active = 0;
let confirmed = false;
let order = [];
let pointer = 0;
let lastSwitchTime = 0;
let lastSwitchPos = null;
const cards = [];

function buildCarousel() {
  built = true;
  SONGS.forEach((song, i) => {
    const card = document.createElement("div");
    card.className = "song-card";
    card.innerHTML = `<img src="${song.image}" alt="${song.title}">`;

    if (canHover) {
      card.addEventListener("mousemove", (e) => {
        if (i === active || confirmed) return;
        const now = Date.now();
        const moved = lastSwitchPos
          ? Math.hypot(e.clientX - lastSwitchPos.x, e.clientY - lastSwitchPos.y)
          : 999;
        if (now - lastSwitchTime > 500 && moved > 20) {
          lastSwitchTime = now;
          lastSwitchPos = { x: e.clientX, y: e.clientY };
          setActive(i);
        }
      });
    }

    card.addEventListener("click", () => {
      if (i === active) confirmChoice(i);
      else setActive(i);
    });

    carousel.appendChild(card);
    cards.push(card);
  });
  updatePositions();
}

function updatePositions() {
  const n = SONGS.length;
  const half = Math.floor(n / 2);
  cards.forEach((card, i) => {
    const diff = (i - active + n) % n;
    card.dataset.pos = ((diff + half) % n) - half;   // 5 songs: -2, -1, 0, 1, 2
  });
  $("songTitle").textContent = SONGS[active].title;
}

function stopAll() {
  audios.forEach((a) => { a.pause(); a.currentTime = 0; a.loop = false; });
}

function setActive(i) {
  active = i;
  updatePositions();
  stopAll();
  audios[i].loop = true;
  audios[i].play().catch(() => {});
}

/* ---- she clicked the middle card: that song goes first ---- */
function confirmChoice(i) {
  confirmed = true;
  stopAll();
  order = [i, ...SONGS.map((_, k) => k).filter((k) => k !== i)];
  pointer = 0;
  playCurrent();
  $("nowPlaying").classList.add("show");
  startBackground();          // background videos start here
  stopStartBg(); 
  $("spidey").classList.add("drop");
  startScene(); 
  showStep(2);                  // hides the song picker, only background remains
  burstConfetti(120);
}

function playCurrent() {
  const idx = order[pointer];
  const a = audios[idx];
  a.loop = false;
  a.currentTime = 0;
  a.play().catch(() => {});
  $("npText").textContent = "🎵 " + SONGS[idx].title;
  $("npToggle").textContent = "⏸";
}

/* ---------------- music player (cover, progress, prev / next) ---------------- */
const ICON_PLAY  = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';

function fmt(t) {
  if (!isFinite(t)) return "0:00";
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return m + ":" + String(s).padStart(2, "0");
}

function updateProgress() {
  const a = audios[order[pointer]];
  if (!a) return;
  const d = a.duration;
  $("npFill").style.width = isFinite(d) && d > 0 ? (a.currentTime / d) * 100 + "%" : "0%";
  $("npCur").textContent = fmt(a.currentTime);
  $("npRem").textContent = "-" + fmt(isFinite(d) ? d - a.currentTime : 0);
}

function playCurrent() {
  stopAll();
  const idx = order[pointer];
  const a = audios[idx];
  a.currentTime = 0;
  a.play().catch(() => {});
  $("npCover").src = SONGS[idx].image;
  $("npTitle").textContent = SONGS[idx].title;
  $("npArtist").textContent = SONGS[idx].artist || "For you 💖";
  $("npToggle").innerHTML = ICON_PAUSE;
  updateProgress();
}

function goNext() {
  pointer++;
  if (pointer >= order.length) {          // after all 3 songs, start again from song 1
    order = SONGS.map((_, k) => k);
    pointer = 0;
  }
  playCurrent();
}

function goPrev() {
  const a = audios[order[pointer]];
  if (a.currentTime > 3) { a.currentTime = 0; updateProgress(); return; }  // restart song
  pointer = (pointer - 1 + order.length) % order.length;
  playCurrent();
}

audios.forEach((a) => {
  a.addEventListener("ended", () => { if (confirmed) goNext(); });
  a.addEventListener("timeupdate", () => { if (confirmed && a === audios[order[pointer]]) updateProgress(); });
  a.addEventListener("loadedmetadata", () => { if (confirmed && a === audios[order[pointer]]) updateProgress(); });
});

$("npToggle").addEventListener("click", () => {
  const a = audios[order[pointer]];
  if (a.paused) { a.play(); $("npToggle").innerHTML = ICON_PAUSE; }
  else { a.pause(); $("npToggle").innerHTML = ICON_PLAY; }
});
$("npNext").addEventListener("click", goNext);
$("npPrev").addEventListener("click", goPrev);

// click on the progress bar to jump to that part of the song
$("npBar").addEventListener("click", (e) => {
  const a = audios[order[pointer]];
  if (!a || !isFinite(a.duration)) return;
  const r = $("npBar").getBoundingClientRect();
  a.currentTime = ((e.clientX - r.left) / r.width) * a.duration;
  updateProgress();
});

/* ---------------- BACKGROUND VIDEOS (muted, one after another, loop) ---------------- */
const bgWrap = $("bgVideos");
const bgVideos = [$("bgVideo1"), $("bgVideo2")];

function playBg(i) {
  bgVideos.forEach((v, k) => {
    v.classList.toggle("show", k === i);
    if (k !== i) v.pause();
  });
  const v = bgVideos[i];
  v.currentTime = 0;
  v.play().catch(() => {});
}

function startBackground() {
  bgWrap.classList.add("show");
  bgVideos.forEach((v, i) => {
    v.muted = true;
    v.addEventListener("ended", () => playBg((i + 1) % bgVideos.length));
  });
  playBg(0);
}

/* ---------------- background video on the first two pages ---------------- */
const startBg = $("startBg");
const startVideo = $("startVideo");
startVideo.muted = true;
startVideo.play().catch(() => {});

function stopStartBg() {
  startBg.classList.add("hide");                 // fade out
  setTimeout(() => startVideo.pause(), 1300);    // then stop it
}

/* ---------------- confetti ---------------- */
const canvas = $("confetti");
const ctx = canvas.getContext("2d");
let pieces = [];

function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener("resize", resize); resize();

function burstConfetti(count) {
  const colors = ["#ff4d8d", "#ffd166", "#06d6a0", "#118ab2", "#9b5de5"];
  for (let i = 0; i < count; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      size: 6 + Math.random() * 8,
      speed: 2 + Math.random() * 4,
      drift: -1 + Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces.forEach((p) => {
    p.y += p.speed; p.x += p.drift;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
  });
  pieces = pieces.filter((p) => p.y < canvas.height + 20);
  requestAnimationFrame(animate);
}
animate();

/* ---------------- pixel scene (drawn with code, no images) ---------------- */
const PAL = {
  h: "#5b3a29", s: "#ffd3b0", r: "#e0272f", R: "#ff5a6a",
  g: "#3f7d58", n: "#1f2c4d", k: "#2b1b16", p: "#ff9fa0",
  m: "#c4302b", y: "#ffd23f", b: "#e63946", l: "#3b2a24",
};

function sprite(rows, px = 8) {
  const w = rows[0].length, h = rows.length;
  let rects = "";
  rows.forEach((row, y) => {
    [...row].forEach((c, x) => {
      if (c !== ".") rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[c]}"/>`;
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * px}" height="${h * px}" shape-rendering="crispEdges">${rects}</svg>`;
}

const GIRL = [
  ".....hhhh.....",
  "...hhhhhhhh...",
  "..hhhhhhhhhh..",
  "..hhRhhhhhhh..",
  ".hhssssssssshh".slice(0, 14),
  ".hhsksssskshh.",
  ".hhspsssspshh.",
  "..hhsssmmsshh.",
  "...hhsssshh...",
  "..hhrrrrrrhh..",
  "..srrrrrrrrs..",
  "..srrrssrrrs..",
  "...rrrrrrrr...",
  "..rrrrrrrrrr..",
  ".rrrrrrrrrrrr.",
  "rrrrrrrrrrrrrr",
  "..ss......ss..",
  "..ss......ss..",
  "..ss......ss..",
  ".lll......lll.",
];

const BOY = [
  "....hhhhhh....",
  "...hhhhhhhh...",
  "...hhhhhhhh...",
  "..hhhssssshh..",
  "..hssssssssh..",
  "..hsksssskssh.",
  "..hspsssspsh..",
  "...hsssmmssh..",
  "....ssssss....",
  "..gggggggggg..",
  ".gggggggggggg.",
  ".gggggggggggg.",
  ".gggggggggggg.",
  "..gggggggggg..",
  "..nnnnnnnnnn..",
  "..nnnn..nnnn..",
  "..nnnn..nnnn..",
  "..nnnn..nnnn..",
  "..nnnn..nnnn..",
  ".lllll..lllll.",
];

const GIFT = [
  "..bb.bb..",
  "...bbb...",
  ".yyyyyyy.",
  ".yyybyyy.",
  "syyybyyys",
  "syyybyyys",
  ".yyyyyyy.",
];

const HEART = [
  ".rr.rr.",
  "rrrrrrr",
  "rrrrrrr",
  ".rrrrr.",
  "..rrr..",
  "...r...",
];

$("girlSprite").innerHTML = sprite(GIRL);
$("boySprite").innerHTML  = sprite(BOY);
$("giftSprite").innerHTML = sprite(GIFT);

function spawnHeart() {
  const h = document.createElement("div");
  h.className = "heart";
  h.style.left = 10 + Math.random() * 70 + "px";
  h.innerHTML = sprite(HEART, 4);
  $("hearts").appendChild(h);
  setTimeout(() => h.remove(), 2400);
}

function startScene() {
  const scene = $("scene"), boy = $("boy");
  scene.classList.add("show");

  setTimeout(() => {
    boy.classList.add("walking", "arrive");          // boy walks to the girl
  }, 700);

  boy.addEventListener("transitionend", () => {      // boy reached her
    boy.classList.remove("walking");
    $("bubble").classList.add("show");               // "HAPPY BIRTHDAY!"
    $("girl").classList.add("jump");                 // girl jumps happily
    spawnHeart();
    setInterval(spawnHeart, 700);                    // hearts keep floating
  }, { once: true });
}
