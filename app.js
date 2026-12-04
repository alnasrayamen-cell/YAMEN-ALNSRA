
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  const DB_KEY = "yn_studio_v2";
  const SESSION_KEY = "yn_session_v2";

  const canvas = $("#drawCanvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  const state = {
    user: null,
    projects: [],
    projectId: null,
    page: 0,
    tool: "pen",
    color: "#8b7cff",
    size: 6,
    opacity: 1,
    lineStyle: "round",
    fill: false,
    drawing: false,
    start: null,
    last: null,
    snapshot: null,
    zoom: 1,
    history: [],
    historyIndex: -1,
    saveTimer: null
  };

  const starter = () => ({
    id: crypto.randomUUID(),
    name: "رسمتي الجديدة",
    updated: Date.now(),
    pages: [null]
  });

  function readDB() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY)) || {
        users: [],
        projects: {}
      };
    } catch {
      return { users: [], projects: {} };
    }
  }

  function writeDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2300);
  }

  function setStatus(msg) {
    $("#saveStatus").textContent = msg;
  }

  function hashPassword(p) {
    let h = 2166136261;
    for (let i = 0; i < p.length; i++) {
      h ^= p.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function showAuth(tab = "login") {
    $("#authScreen").classList.remove("hidden");
    $("#app").classList.add("hidden");

    $$("[data-auth-tab]").forEach(b =>
      b.classList.toggle("active", b.dataset.authTab === tab)
    );

    $("#loginForm").classList.toggle("hidden", tab !== "login");
    $("#registerForm").classList.toggle("hidden", tab !== "register");
  }

  function showApp() {
    $("#authScreen").classList.add("hidden");
    $("#app").classList.remove("hidden");
  }

  $$("[data-auth-tab]").forEach(b => {
    b.addEventListener("click", () => showAuth(b.dataset.authTab));
  });

  $("#registerForm").addEventListener("submit", e => {
    e.preventDefault();

    const username = $("#registerUser").value.trim();
    const pass = $("#registerPass").value;
    const confirm = $("#registerConfirm").value;

    if (pass !== confirm) {
      return toast("كلمتا المرور غير متطابقتين");
    }

    const db = readDB();

    if (db.users.some(u =>
      u.username.toLowerCase() === username.toLowerCase()
    )) {
      return toast("اسم المستخدم مستخدم مسبقاً");
    }

    db.users.push({
      username,
      passwordHash: hashPassword(pass)
    });

    db.projects[username] = [starter()];

    writeDB(db);

    $("#loginUser").value = username;
    toast("تم إنشاء الحساب، سجّل الدخول");
    showAuth("login");
  });

  $("#loginForm").addEventListener("submit", e => {
    e.preventDefault();

    const username = $("#loginUser").value.trim();
    const pass = $("#loginPass").value;
    const db = readDB();

    const user = db.users.find(u =>
      u.username.toLowerCase() === username.toLowerCase() &&
      u.passwordHash === hashPassword(pass)
    );

    if (!user) {
      return toast("اسم المستخدم أو كلمة المرور غير صحيحة");
    }

    localStorage.setItem(SESSION_KEY, user.username);
    startUser(user.username);
  });

  function startUser(username) {
    state.user = username;

    const db = readDB();

    if (!db.projects[username]?.length) {
      db.projects[username] = [starter()];
    }

    state.projects = db.projects[username];
    state.projectId = state.projects[0].id;

    writeDB(db);

    $("#currentUser").textContent = username;
    $("#userAvatar").textContent = username[0].toUpperCase();
    $("#logoutBtn").textContent = username[0].toUpperCase();

    showApp();
    renderProjects();
    loadProject(state.projectId);
    fitCanvas();
  }

  function logout() {
    saveCurrent();
    localStorage.removeItem(SESSION_KEY);
    state.user = null;
    showAuth();
  }

  $("#logoutBtn").addEventListener("click", logout);

  function currentProject() {
    return state.projects.find(p => p.id === state.projectId);
  }

  function persist() {
    if (!state.user) return;

    const db = readDB();
    db.projects[state.user] = state.projects;
    writeDB(db);

    setStatus("تم الحفظ");
  }

  function saveCurrent() {
    const p = currentProject();
    if (!p) return;

    p.pages[state.page] = canvas.toDataURL("image/png");
    p.updated = Date.now();

    persist();
    renderProjects();
  }

  function scheduleSave() {
    setStatus("جارٍ الحفظ…");
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(saveCurrent, 500);
  }

  function renderProjects() {
    const box = $("#projectList");
    box.innerHTML = "";

    state.projects.forEach(p => {
      const b = document.createElement("button");
      b.className = "project-item" +
        (p.id === state.projectId ? " active" : "");

      b.innerHTML = `
        <span class="project-thumb">✦</span>
        <span class="project-meta">
          <b></b>
          <small></small>
        </span>
      `;

      b.querySelector("b").textContent = p.name;
      b.querySelector("small").textContent =
        new Date(p.updated).toLocaleDateString("ar");

      b.addEventListener("click", () => {
        saveCurrent();
        loadProject(p.id);
      });

      box.appendChild(b);
    });
  }

  function loadProject(id) {
    state.projectId = id;
    state.page = 0;

    const p = currentProject();

    $("#projectName").value = p.name;

    loadPage();
    renderProjects();
    renderPageSelect();
    resetHistory();
  }

  function loadPage() {
    const p = currentProject();
    const data = p.pages[state.page];

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (data) {
      const img = new Image();

      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resetHistory();
      };

      img.src = data;
    } else {
      resetHistory();
    }

    setStatus("تم الحفظ");
  }

  function renderPageSelect() {
    const p = currentProject();
    const sel = $("#pageSelect");

    sel.innerHTML = "";

    p.pages.forEach((_, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = `صفحة ${i + 1}`;
      sel.appendChild(o);
    });

    sel.value = state.page;
  }

  $("#pageSelect").addEventListener("change", () => {
    saveCurrent();
    state.page = Number($("#pageSelect").value);
    loadPage();
  });

  $("#addPageBtn").addEventListener("click", () => {
    saveCurrent();

    const p = currentProject();
    p.pages.push(null);

    state.page = p.pages.length - 1;

    loadPage();
    renderPageSelect();
    toast("تمت إضافة صفحة");
  });

  $("#newProjectBtn").addEventListener("click", () => {
    saveCurrent();

    const name = prompt("اسم المشروع الجديد؟", "مشروع جديد");

    if (!name?.trim()) return;

    const p = starter();
    p.name = name.trim();

    state.projects.unshift(p);
    state.projectId = p.id;
    state.page = 0;

    persist();
    loadProject(p.id);
    toast("تم إنشاء المشروع");
  });

  $("#projectName").addEventListener("input", () => {
    const p = currentProject();
    if (!p) return;

    p.name = $("#projectName").value || "مشروع بدون اسم";
    p.updated = Date.now();

    renderProjects();
    scheduleSave();
  });

  function resetHistory() {
    state.history = [];
    state.historyIndex = -1;
    pushHistory();
  }

  function pushHistory() {
    const data = canvas.toDataURL("image/png");

    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push(data);

    if (state.history.length > 35) {
      state.history.shift();
    }

    state.historyIndex = state.history.length - 1;
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    $("#undoBtn").disabled = state.historyIndex <= 0;
    $("#redoBtn").disabled =
      state.historyIndex >= state.history.length - 1;
  }

  function restoreHistory(index) {
    if (index < 0 || index >= state.history.length) return;

    state.historyIndex = index;

    const img = new Image();

    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      updateHistoryButtons();
      scheduleSave();
    };

    img.src = state.history[index];
  }

  function undo() {
    restoreHistory(state.historyIndex - 1);
  }

  function redo() {
    restoreHistory(state.historyIndex + 1);
  }

  $("#undoBtn").addEventListener("click", undo);
  $("#redoBtn").addEventListener("click", redo);

  function setTool(tool) {
    state.tool = tool;

    $$(".tool").forEach(b => {
      b.classList.toggle("active", b.dataset.tool === tool);
    });

    canvas.style.cursor =
      tool === "text" ? "text" :
      tool === "fill" ? "cell" : "crosshair";
  }

  $$(".tool").forEach(b => {
    b.addEventListener("click", () => setTool(b.dataset.tool));
  });

  $("#colorPicker").addEventListener("input", e => {
    state.color = e.target.value;
    $("#colorHex").textContent = state.color.toUpperCase();
  });

  $$("#swatches button").forEach(b => {
    b.addEventListener("click", () => {
      $("#colorPicker").value = b.dataset.color;
      $("#colorPicker").dispatchEvent(new Event("input"));
    });
  });

  $("#sizeRange").addEventListener("input", e => {
    state.size = Number(e.target.value);
    $("#sizeValue").textContent = state.size + " px";
  });

  $("#opacityRange").addEventListener("input", e => {
    state.opacity = Number(e.target.value) / 100;
    $("#opacityValue").textContent = e.target.value + "%";
  });

  $("#lineStyle").addEventListener("change", e => {
    state.lineStyle = e.target.value;
  });

  $("#fillShape").addEventListener("change", e => {
    state.fill = e.target.checked;
  });

  function point(e) {
    const r = canvas.getBoundingClientRect();

    return {
      x: (e.clientX - r.left) * canvas.width / r.width,
      y: (e.clientY - r.top) * canvas.height / r.height
    };
  }

  function setupStroke() {
    ctx.globalAlpha = state.opacity;
    ctx.strokeStyle =
      state.tool === "eraser" ? "#ffffff" : state.color;
    ctx.fillStyle = state.color;

    ctx.lineWidth =
      state.tool === "brush" ? state.size * 2.2 :
      state.tool === "marker" ? state.size * 3 :
      state.size;

    ctx.lineCap = state.lineStyle === "square" ? "square" : "round";
    ctx.lineJoin = "round";

    ctx.setLineDash(
      state.lineStyle === "dashed"
        ? [ctx.lineWidth * 2, ctx.lineWidth * 1.4]
        : []
    );
  }

  function drawSegment(a, b) {
    setupStroke();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
  }

  function drawShape(a, b) {
    setupStroke();
    ctx.beginPath();

    if (state.tool === "line") {
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

    } else if (state.tool === "rect") {
      ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y);
      state.fill ? ctx.fill() : ctx.stroke();

    } else if (state.tool === "circle") {
      const rx = (b.x - a.x) / 2;
      const ry = (b.y - a.y) / 2;

      ctx.ellipse(
        a.x + rx, a.y + ry,
        Math.abs(rx), Math.abs(ry),
        0, 0, Math.PI * 2
      );

      state.fill ? ctx.fill() : ctx.stroke();

    } else if (state.tool === "arrow") {
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      const head = Math.max(16, state.size * 3);

      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);

      ctx.moveTo(b.x, b.y);
      ctx.lineTo(
        b.x - head * Math.cos(angle - Math.PI / 6),
        b.y - head * Math.sin(angle - Math.PI / 6)
      );

      ctx.moveTo(b.x, b.y);
      ctx.lineTo(
        b.x - head * Math.cos(angle + Math.PI / 6),
        b.y - head * Math.sin(angle + Math.PI / 6)
      );

      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
  }

  function floodFill(start, color) {
    const x = Math.floor(start.x);
    const y = Math.floor(start.y);
    const w = canvas.width;
    const h = canvas.height;

    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const idx = (y * w + x) * 4;

    const target = [
      d[idx], d[idx + 1], d[idx + 2], d[idx + 3]
    ];

    const hex = color.slice(1);

    const fill = [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
      255
    ];

    if (target.every((v, i) => v === fill[i])) return;

    const stack = [[x, y]];
    const seen = new Uint8Array(w * h);

    const match = i =>
      Math.abs(d[i] - target[0]) < 18 &&
      Math.abs(d[i + 1] - target[1]) < 18 &&
      Math.abs(d[i + 2] - target[2]) < 18 &&
      Math.abs(d[i + 3] - target[3]) < 18;

    while (stack.length) {
      const [px, py] = stack.pop();

      if (px < 0 || py < 0 || px >= w || py >= h) continue;

      const n = py * w + px;
      if (seen[n]) continue;

      seen[n] = 1;

      const i = n * 4;
      if (!match(i)) continue;

      d[i] = fill[0];
      d[i + 1] = fill[1];
      d[i + 2] = fill[2];
      d[i + 3] = 255;

      stack.push(
        [px + 1, py],
        [px - 1, py],
        [px, py + 1],
        [px, py - 1]
      );
    }

    ctx.putImageData(img, 0, 0);
  }

  canvas.addEventListener("pointerdown", e => {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);

    const p = point(e);

    if (state.tool === "text") {
      const value = prompt("اكتب النص الذي تريد إضافته:");

      if (value) {
        ctx.save();
        ctx.globalAlpha = state.opacity;
        ctx.fillStyle = state.color;
        ctx.font = `${Math.max(18, state.size * 5)}px IBM Plex Sans Arabic, sans-serif`;
        ctx.direction = "rtl";
        ctx.fillText(value, p.x, p.y);
        ctx.restore();

        pushHistory();
        scheduleSave();
      }

      return;
    }

    if (state.tool === "fill") {
      floodFill(p, state.color);
      pushHistory();
      scheduleSave();
      return;
    }

    state.drawing = true;
    state.start = p;
    state.last = p;
    state.snapshot = ctx.getImageData(
      0, 0, canvas.width, canvas.height
    );

    if (["pen", "brush", "marker", "eraser"].includes(state.tool)) {
      drawSegment(p, { x: p.x + .1, y: p.y + .1 });
    }
  });

  canvas.addEventListener("pointermove", e => {
    if (!state.drawing) return;

    const p = point(e);

    if (["pen", "brush", "marker", "eraser"].includes(state.tool)) {
      drawSegment(state.last, p);
      state.last = p;
    } else {
      ctx.putImageData(state.snapshot, 0, 0);
      drawShape(state.start, p);
    }
  });

  function finishDraw() {
    if (!state.drawing) return;

    state.drawing = false;
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);

    pushHistory();
    scheduleSave();
  }

  canvas.addEventListener("pointerup", e => {
    if (
      state.drawing &&
      state.start &&
      !["pen", "brush", "marker", "eraser"].includes(state.tool)
    ) {
      const p = point(e);
      ctx.putImageData(state.snapshot, 0, 0);
      drawShape(state.start, p);
    }

    finishDraw();
  });

  canvas.addEventListener("pointercancel", finishDraw);

  $("#clearBtn").addEventListener("click", () => {
    if (!confirm("متأكد إنك بدك تمسح محتوى الصفحة؟")) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    pushHistory();
    scheduleSave();
    toast("تم مسح الصفحة");
  });

  $("#exportBtn").addEventListener("click", () => {
    const a = document.createElement("a");

    a.download = (currentProject()?.name || "drawing")
      .replace(/[^\w\u0600-\u06FF-]+/g, "_") + ".png";

    a.href = canvas.toDataURL("image/png");
    a.click();

    toast("تم تصدير الصورة");
  });

  function applyZoom() {
    const paper = $("#paper");

    paper.style.width = (900 * state.zoom) + "px";
    paper.style.height = (550 * state.zoom) + "px";

    $("#zoomLabel").textContent =
      Math.round(state.zoom * 100) + "%";
  }

  $("#zoomIn").addEventListener("click", () => {
    state.zoom = Math.min(1.8, state.zoom + .1);
    applyZoom();
  });

  $("#zoomOut").addEventListener("click", () => {
    state.zoom = Math.max(.4, state.zoom - .1);
    applyZoom();
  });

  $("#fitBtn").addEventListener("click", fitCanvas);

  function fitCanvas() {
    const area = $("#canvasWrap");

    state.zoom = Math.max(
      .4,
      Math.min(1, (area.clientWidth - 55) / 900)
    );

    applyZoom();
  }

  document.addEventListener("keydown", e => {
    if (e.target.matches("input,textarea,select")) return;

    const k = e.key.toLowerCase();

    if ((e.metaKey || e.ctrlKey) && k === "z") {
      e.preventDefault();
      e.shiftKey ? redo() : undo();
      return;
    }

    if ((e.metaKey || e.ctrlKey) && k === "y") {
      e.preventDefault();
      redo();
      return;
    }

    const keys = {
      p: "pen", b: "brush", m: "marker",
      e: "eraser", l: "line", r: "rect",
      c: "circle", a: "arrow", t: "text"
    };

    if (keys[k]) setTool(keys[k]);
  });

  window.addEventListener("beforeunload", saveCurrent);

  const session = localStorage.getItem(SESSION_KEY);

  if (session && readDB().users.some(u => u.username === session)) {
    startUser(session);
  } else {
    showAuth();
  }
})();
