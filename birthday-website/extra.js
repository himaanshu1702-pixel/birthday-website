(() => {
  // ====== EDIT THIS ======
  const HER = "My Love";
  const AGE = 22;
  const EXT = "jpg";                      // use "png" if your photos are png
  const LEVELS = [                        // puzzle photos (n = pieces per row)
    { img: `assets/puzzle/puzzle1.${EXT}`, n: 3 },
    { img: `assets/puzzle/puzzle2.${EXT}`, n: 3 },
    { img: `assets/puzzle/puzzle3.${EXT}`, n: 4 },
  ];
  // =======================

  const ph = (n, c = "") =>
    `<div class="ph ${c}"><img src="assets/photos/photo${n}.${EXT}" alt="" onerror="this.style.display='none'"></div>`;

  /* ---------- scrapbook pages: [left page, right page] (edit the texts!) ---------- */
    const SPREADS = [
    [
      `<div class="pg cream"><span class="tape"></span>${ph(1, "frame grow")}<p class="hand">Happy Birthday, ${HER} 🎂</p></div>`,
      `<div class="pg rose"><p class="hand sm">You're turning</p><div class="age">${AGE}</div><div class="polaroid">${ph(2)}</div><p class="hand sm">here's a flower for you 💐</p></div>`,
    ],
    [
      `<div class="pg wine"><p class="hand">My favorite pictures of you</p><div class="hearts3">${ph(3, "hshape")}${ph(4, "hshape")}${ph(5, "hshape")}</div></div>`,
      `<div class="pg rose">${ph(6, "frame sb-wide")}<h3>Things I love about you</h3><p class="txt">Your smile that fixes my worst days<br>Your kind and caring heart<br>The way you make everything better</p></div>`,
    ],
    [
      `<div class="pg cream"><h3>Little Moments</h3><div class="duo"><div class="polaroid">${ph(7)}</div><div class="polaroid">${ph(8)}</div></div><p class="txt">Even your simplest moments feel like my favorite memories. ✨</p></div>`,
      `<div class="pg cream"><h3>When days feel heavy</h3><div class="ringbox"><svg viewBox="0 0 200 200"><path id="rp" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" fill="none"/><text font-size="17" font-weight="700" fill="#b0245a"><textPath href="#rp">I hope you know how loved you are ♥ always and forever ♥ </textPath></text></svg><div class="circle">${ph(9)}</div></div><p class="txt">You don't have to be strong alone. I'm always here for you. 🤍</p></div>`,
    ],
    [
      `<div class="pg rose"><h3>Beautiful You</h3><div class="film">${ph(10)}${ph(11)}${ph(12)}</div><p class="txt">Every version of you is my favorite.</p></div>`,
      `<div class="pg pinkgrad"><h3>My Wish for You</h3><div class="note">Happy Birthday, my love.<br>May this year be as beautiful as your smile. 💖</div><p class="hand">Forever yours ❤️</p></div>`,
    ],
  ];

  /* ---------- build the screens ---------- */
  document.body.insertAdjacentHTML("beforeend", `
    <button id="startBtn" class="side-btn">◀ BACK</button>
    <button id="nextBtn" class="side-btn">NEXT ▶</button>

    <div id="menuPanel" class="panel">
      <button id="menuBack" class="back-btn">◀ BACK</button>
      <h2>Pick one, ${HER} 💖</h2>
      <div id="nbCarousel" class="carousel"></div>
      <p id="nbTitle" class="song-title"></p>
      <p class="hint">Hover to move • Click the middle one to open</p>
    </div>

    <div id="sbPanel" class="panel">
      <button class="back-btn" data-back>◀ BACK</button>
      <div id="sbBook" class="sb-book"></div>
      <div class="sb-nav"><button id="sbPrev">◀</button><span id="sbNum"></span><button id="sbNext">▶</button></div>
    </div>

    <div id="pzPanel" class="panel">
      <button class="back-btn" data-back>◀ BACK</button>
      <h2>Solve the puzzle 🧩</h2>
      <div id="pzBoard" class="pz-board"></div>
      <p id="pzInfo" class="pz-info"></p>
    </div>

    <div id="srPanel" class="panel">
      <button class="back-btn" data-back>◀ BACK</button>
      <h2>Choose your surprise 🎁</h2>
      <div id="srArena" class="sr-arena"></div>
      <div id="srReveal" class="sr-reveal">
      <img src="assets/images/datenight.${EXT}" alt="Date night" onerror="this.style.display='none'">
      <p class="sr-cap">🌹 Date Night 🌹</p>
      <p class="sr-sub">Wednesday • 4:45 PM • Somewhere special 💕</p>
      </div>
      <p id="srMsg" class="sr-msg"></p>
    </div>`);

  const showPanel = (id) =>
    document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("show", p.id === id));
  document.querySelectorAll("[data-back]").forEach((b) => (b.onclick = () => showPanel("menuPanel")));

   /* ---------- NEXT / BACK appear after the boy + girl animation ---------- */
  const boy = $("boy");
  boy.addEventListener("transitionend", (e) => {
    if (e.target === boy) setTimeout(showSideBtns, 3500);
  }, { once: true });

  function showSideBtns() { ["nextBtn", "startBtn"].forEach((id) => $(id).classList.add("show")); }
  function hideSideBtns() { ["nextBtn", "startBtn"].forEach((id) => $(id).classList.remove("show")); }

  // NEXT -> notebook menu
  $("nextBtn").onclick = () => {
    hideSideBtns();
    ["scene", "spidey"].forEach((id) => {
      const el = $(id);
      el.classList.add("out");
      setTimeout(() => { if (el.classList.contains("out")) el.style.display = "none"; }, 650);
    });
    if (!nbCards.length) buildMenu();
    showPanel("menuPanel");
  };

  // BACK on the birthday screen -> the very beginning
  $("startBtn").onclick = () => location.reload();

  // BACK on the notebook menu -> the birthday animation again
  $("menuBack").onclick = () => {
    showPanel("none");
    ["scene", "spidey"].forEach((id) => {
      const el = $(id);
      el.style.display = "";
      el.classList.remove("out");
    });
    showSideBtns();
  };

  /* ---------- notebook menu (same motion as the songs) ---------- */
  const NB = [
    { title: "Scrapbook",     emoji: "🌸", cls: "nb-pink", open: () => { sbIdx = 0; sbShow(); showPanel("sbPanel"); } },
    { title: "Puzzle Game",       emoji: "🧩", cls: "nb-blue", open: () => { pzLevel = 0; pzStart(); showPanel("pzPanel"); } },
    { title: "Choose a Surprise", emoji: "🎁", cls: "nb-red",  open: () => { srBuild(); showPanel("srPanel"); } },
  ];
  const nbCards = [];
  let nbActive = 0, nbLastT = 0, nbLastPos = null;

  function nbUpdate() {
    const n = NB.length;
    nbCards.forEach((c, i) => { c.dataset.pos = (((i - nbActive + n) % n) + 1) % n - 1; });
    $("nbTitle").textContent = NB[nbActive].title;
  }
  function buildMenu() {
    NB.forEach((o, i) => {
      const c = document.createElement("div");
      c.className = "song-card nb-card";
      c.innerHTML = `<div class="nb-cover ${o.cls}"><span class="nb-emoji">${o.emoji}</span>${o.title}</div>`;
      if (canHover) {
        c.addEventListener("mousemove", (e) => {
          if (i === nbActive) return;
          const now = Date.now();
          const mv = nbLastPos ? Math.hypot(e.clientX - nbLastPos.x, e.clientY - nbLastPos.y) : 999;
          if (now - nbLastT > 500 && mv > 20) { nbLastT = now; nbLastPos = { x: e.clientX, y: e.clientY }; nbActive = i; nbUpdate(); }
        });
      }
      c.onclick = () => { if (i === nbActive) o.open(); else { nbActive = i; nbUpdate(); } };
      $("nbCarousel").appendChild(c);
      nbCards.push(c);
    });
    nbUpdate();
  }

  /* ---------- scrapbook ---------- */
  let sbIdx = 0;
  function sbShow(dir) {
    $("sbBook").innerHTML = `<div class="sb-spread ${dir ? "turn-" + dir : ""}">${SPREADS[sbIdx].join("")}</div>`;
    $("sbNum").textContent = `${sbIdx + 1} / ${SPREADS.length}`;
    $("sbPrev").style.visibility = sbIdx > 0 ? "visible" : "hidden";
    $("sbNext").style.visibility = sbIdx < SPREADS.length - 1 ? "visible" : "hidden";
  }
  $("sbNext").onclick = () => { if (sbIdx < SPREADS.length - 1) { sbIdx++; sbShow("next"); } };
  $("sbPrev").onclick = () => { if (sbIdx > 0) { sbIdx--; sbShow("prev"); } };

  /* ---------- puzzle (tap two pieces to swap) ---------- */
  let pzLevel = 0, pzOrder = [], pzSel = -1;
  function pzStart() {
    const n = LEVELS[pzLevel].n, b = $("pzBoard");
    b.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    b.style.gridTemplateRows = `repeat(${n}, 1fr)`;
    pzOrder = [...Array(n * n).keys()];
    do { pzOrder.sort(() => Math.random() - 0.5); } while (pzOrder.every((v, i) => v === i));
    pzSel = -1;
    $("pzInfo").textContent = `Puzzle ${pzLevel + 1} of ${LEVELS.length} • tap two pieces to swap them`;
    pzDraw();
  }
  function pzDraw() {
    const { img, n } = LEVELS[pzLevel], b = $("pzBoard");
    b.innerHTML = "";
    pzOrder.forEach((piece, pos) => {
      const t = document.createElement("div");
      t.className = "pz-tile" + (pos === pzSel ? " sel" : "");
      t.style.backgroundImage = `url(${img})`;
      t.style.backgroundSize = `${n * 100}% ${n * 100}%`;
      t.style.backgroundPosition = `${((piece % n) * 100) / (n - 1)}% ${(Math.floor(piece / n) * 100) / (n - 1)}%`;
      t.onclick = () => pzClick(pos);
      b.appendChild(t);
    });
  }
  function pzClick(pos) {
    if (pzSel < 0) pzSel = pos;
    else {
      [pzOrder[pzSel], pzOrder[pos]] = [pzOrder[pos], pzOrder[pzSel]];
      pzSel = -1;
      if (pzOrder.every((v, i) => v === i)) return pzWin();
    }
    pzDraw();
  }
  function pzWin() {
    pzDraw();
    burstConfetti(150);
    if (pzLevel < LEVELS.length - 1) {
      $("pzInfo").textContent = "Solved! 🎉 Next puzzle coming...";
      pzLevel++;
      setTimeout(pzStart, 1800);
    } else $("pzInfo").textContent = "You solved them all! 🥰💖";
  }

  /* ---------- surprise: only "Date night" can be clicked ---------- */
  const OPTIONS = [
    { t: "💸 ₹10,000",       l: 3,  top: 5 },
    { t: "💍 Diamond ring",  l: 51, top: 5 },
    { t: "👗 New dress",     l: 3,  top: 55 },
    { t: "🌹 Date night",    l: 51, top: 55, ok: true },
  ];
  const TAUNTS = ["Nice try 😏", "Too slow! 😜", "That one's not for you 🙈", "Hint: only one is meant for you 💘", "Catch me if you can 😂"];

  function srBuild() {
    const arena = $("srArena");
    arena.innerHTML = "";
    arena.style.display = "";
    $("srReveal").classList.remove("show");
    $("srMsg").textContent = "Pick one... if you can 😏";
    OPTIONS.forEach((o) => {
      const b = document.createElement("button");
      b.className = "sr-btn" + (o.ok ? " ok" : "");
      b.textContent = o.t;
      b.style.left = o.l + "%";
      b.style.top = o.top + "%";
      if (o.ok) {
        b.onclick = () => {
  arena.querySelectorAll(".sr-btn:not(.ok)").forEach((x) => x.classList.add("fade"));
  $("srMsg").textContent = "Date night it is! 💕 I'll plan the perfect evening just for us 🌹";
  burstConfetti(200);
  setTimeout(() => {                         // after the confetti, show the image
    arena.style.display = "none";
    $("srReveal").classList.add("show");
  }, 1300);
};
      } else {
        const dodge = (e) => {
          if (e) e.preventDefault();
          b.style.left = Math.random() * (arena.clientWidth - b.offsetWidth) + "px";
          b.style.top = Math.random() * (arena.clientHeight - b.offsetHeight) + "px";
          $("srMsg").textContent = TAUNTS[Math.floor(Math.random() * TAUNTS.length)];
        };
        b.addEventListener("mouseenter", dodge);
        b.addEventListener("touchstart", dodge, { passive: false });
        b.addEventListener("click", dodge);
      }
      arena.appendChild(b);
    });
  }
})();