// Steam 商店頁健檢室 — 主程式邏輯
(function () {
  "use strict";

  const DATA = window.STEAM_CHECKUP_DATA;
  const STORAGE_KEY = "steam_page_checkup_v1";

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function addDaysStr(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function defaultState() {
    return {
      gameTitle: "星塵咖啡館：地城外送",
      activeTab: "capsule",
      selectedGenre: "溫馨經營 / 種田模擬",
      nextFestDate: "2027-02-22",
      nextFestChecked: {
        "nf-1": true
      },
      weeklyActionDone: {},
      capsule: {
        dataUrl: "",
        name: "",
        width: 0,
        height: 0,
        bytes: 0,
        contrast: 0,
        sharpness: 0,
        saturation: 0,
        checks: {
          titleReadable: false,
          genreClear: false,
          noCornerBlock: false,
          standsOut: false
        }
      },
      tags: [
        "經營管理", "溫馨", "像素風格", "探索", "料理",
        "奇幻", "劇情豐富", "橫向捲軸", "治癒", "資源管理", "單人", "獨立"
      ],
      checklistChecked: {
        "pos-1": true,
        "pos-2": true,
        "vis-1": true,
        "copy-3": true,
        "loc-1": true
      },
      checklistNotes: {},
      customChecklist: [],
      wishlist: {
        current: 2850,
        target: 10000,
        launchDate: addDaysStr(120),
        manualDailyVelocity: "",
        logs: [
          { id: "l1", date: addDaysStr(-42), count: 640, note: "商店頁公開首週" },
          { id: "l2", date: addDaysStr(-28), count: 1210, note: "釋出前導 GIF（Reddit 貼文）" },
          { id: "l3", date: addDaysStr(-14), count: 1980, note: "公開開發日誌 #2" },
          { id: "l4", date: todayStr(), count: 2850, note: "預告片初剪社群曝光" }
        ]
      }
    };
  }

  let state = loadState();
  let checklistFilter = "all";
  let checklistSearch = "";
  let checklistOpenTips = new Set();
  let tagLibFilter = "";
  let expandAllTips = false;
  let dragTagIndex = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        capsule: Object.assign(defaultState().capsule, parsed.capsule || {}, {
          checks: Object.assign(defaultState().capsule.checks, (parsed.capsule && parsed.capsule.checks) || {})
        }),
        wishlist: Object.assign(defaultState().wishlist, parsed.wishlist || {}),
        nextFestChecked: Object.assign({}, parsed.nextFestChecked || {}),
        weeklyActionDone: Object.assign({}, parsed.weeklyActionDone || {})
      });
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // 如果封面圖太大超過 localStorage 配額，改存不含 dataUrl 的版本
      const lite = JSON.parse(JSON.stringify(state));
      if (lite.capsule && lite.capsule.dataUrl && lite.capsule.dataUrl.length > 500000) {
        lite.capsule.dataUrl = "";
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lite)); } catch {}
        showToast("圖片檔案較大，已保留於本次視窗（文字資料仍自動儲存）");
      }
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("is-show"), 2600);
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString("zh-Hant");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== TABS ====================
  function switchTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".panel").forEach((p) => {
      p.classList.toggle("is-active", p.id === `panel-${tabId}`);
    });
    saveState();
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.jump));
  });

  // Game title
  const gameTitleInput = document.getElementById("gameTitleInput");
  gameTitleInput.value = state.gameTitle;
  gameTitleInput.addEventListener("input", () => {
    state.gameTitle = gameTitleInput.value.trim();
    saveState();
    renderSteamSearchMock();
    renderActionSheet();
  });

  // ==================== TAB 1: CAPSULE ART TESTER ====================
  const dropzone = document.getElementById("capsuleDropzone");
  const fileInput = document.getElementById("capsuleFileInput");
  const blurRange = document.getElementById("blurRange");
  const blurValueLabel = document.getElementById("blurValueLabel");
  const toggleGrayscale = document.getElementById("toggleGrayscale");
  const toggleBadges = document.getElementById("toggleBadges");
  const toggleSafeZone = document.getElementById("toggleSafeZone");
  const toggleZoom = document.getElementById("toggleZoom");
  const badgeStyleSelect = document.getElementById("badgeStyleSelect");
  const capsuleStage = document.getElementById("capsuleStage");

  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });
  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("is-dragover");
  });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("is-dragover");
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleImageFile(file);
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (file) handleImageFile(file);
    fileInput.value = "";
  });

  // Ctrl+V paste support
  window.addEventListener("paste", (e) => {
    if (state.activeTab !== "capsule") return;
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          handleImageFile(file);
          showToast("已從剪貼簿貼上封面圖");
          break;
        }
      }
    }
  });

  function handleImageFile(file) {
    if (!file.type.startsWith("image/")) {
      showToast("請上傳 PNG、JPG 或 WebP 圖片檔案");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      analyzeImageDataUrl(dataUrl, file.name, file.size);
    };
    reader.readAsDataURL(file);
  }

  function analyzeImageDataUrl(dataUrl, name, bytes) {
    const img = new Image();
    img.onload = () => {
      const metrics = computeImageMetrics(img);
      state.capsule.dataUrl = dataUrl;
      state.capsule.name = name || "capsule.png";
      state.capsule.width = img.naturalWidth;
      state.capsule.height = img.naturalHeight;
      state.capsule.bytes = bytes || Math.round(dataUrl.length * 0.75);
      state.capsule.contrast = metrics.contrast;
      state.capsule.sharpness = metrics.sharpness;
      state.capsule.saturation = metrics.saturation;
      saveState();
      renderCapsule();
      updateOverallSummary();
    };
    img.src = dataUrl;
  }

  function computeImageMetrics(img) {
    const w = 160;
    const h = Math.max(40, Math.round((img.naturalHeight / img.naturalWidth) * w));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    let sumLum = 0;
    let sumSat = 0;
    const lums = new Float32Array(w * h);

    for (let i = 0; i < w * h; i++) {
      const r = data[i * 4];
      const g = data[i * 4 + 1];
      const b = data[i * 4 + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      lums[i] = lum;
      sumLum += lum;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      sumSat += max === 0 ? 0 : (max - min) / max;
    }

    const meanLum = sumLum / (w * h);
    let varSum = 0;
    for (let i = 0; i < lums.length; i++) {
      const d = lums[i] - meanLum;
      varSum += d * d;
    }
    const stdLum = Math.sqrt(varSum / lums.length);

    // 簡易邊緣銳利度（相鄰像素亮度梯度）
    let gradSum = 0;
    let count = 0;
    for (let y = 0; y < h - 1; y++) {
      for (let x = 0; x < w - 1; x++) {
        const idx = y * w + x;
        const gx = Math.abs(lums[idx + 1] - lums[idx]);
        const gy = Math.abs(lums[idx + w] - lums[idx]);
        gradSum += gx + gy;
        count++;
      }
    }
    const avgGrad = count ? gradSum / count : 0;

    return {
      contrast: Math.round(stdLum),
      sharpness: Math.round(avgGrad * 10) / 10,
      saturation: Math.round((sumSat / (w * h)) * 100)
    };
  }

  function generateSampleCapsuleDataUrl() {
    const c = document.createElement("canvas");
    c.width = 920;
    c.height = 430;
    const ctx = c.getContext("2d");

    // 溫暖奇幻夜景背景
    const bg = ctx.createLinearGradient(0, 0, 920, 430);
    bg.addColorStop(0, "#101a30");
    bg.addColorStop(0.52, "#243154");
    bg.addColorStop(1, "#5c3742");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 920, 430);

    // 暖橘光暈（咖啡店窗燈感）
    const glow = ctx.createRadialGradient(690, 215, 20, 690, 215, 290);
    glow.addColorStop(0, "rgba(255, 208, 122, 0.85)");
    glow.addColorStop(0.4, "rgba(245, 146, 78, 0.35)");
    glow.addColorStop(1, "rgba(245, 146, 78, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 920, 430);

    // 星星
    ctx.fillStyle = "rgba(255,244,210,0.85)";
    const stars = [
      [80, 65, 2.5], [160, 42, 1.8], [240, 110, 2.2], [390, 58, 3],
      [485, 92, 1.6], [835, 62, 2.5], [760, 120, 1.5], [120, 185, 1.6], [560, 48, 2.1]
    ];
    stars.forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 遠山剪影
    ctx.fillStyle = "#162238";
    ctx.beginPath();
    ctx.moveTo(0, 355);
    ctx.lineTo(140, 265);
    ctx.lineTo(310, 330);
    ctx.lineTo(480, 235);
    ctx.lineTo(660, 310);
    ctx.lineTo(820, 250);
    ctx.lineTo(920, 320);
    ctx.lineTo(920, 430);
    ctx.lineTo(0, 430);
    ctx.closePath();
    ctx.fill();

    // 咖啡杯主體（右方視覺焦點）
    ctx.save();
    ctx.translate(695, 240);
    // 熱氣
    ctx.strokeStyle = "rgba(255, 240, 210, 0.72)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 34, -75);
      ctx.bezierCurveTo(i * 34 - 18, -115, i * 34 + 22, -140, i * 34, -172);
      ctx.stroke();
    }
    // 杯把
    ctx.strokeStyle = "#f5e6cc";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(68, 0, 36, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    // 杯身
    ctx.fillStyle = "#f5e6cc";
    ctx.beginPath();
    ctx.roundRect(-72, -52, 144, 118, [12, 12, 46, 46]);
    ctx.fill();
    // 杯身星紋腰帶
    ctx.fillStyle = "#e07a5f";
    ctx.fillRect(-72, -8, 144, 24);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(0, 4, 8, 0, Math.PI * 2);
    ctx.fill();
    // 碟子
    ctx.fillStyle = "#d9c6a9";
    ctx.beginPath();
    ctx.ellipse(0, 72, 102, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 標題文字（高對比）
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = "#fff4dc";
    ctx.font = "900 84px 'Noto Sans TC', sans-serif";
    ctx.fillText("星塵咖啡館", 58, 195);

    ctx.fillStyle = "#ffd166";
    ctx.font = "700 40px 'Noto Sans TC', sans-serif";
    ctx.fillText("地城外送 · STARDUST CAFE", 62, 260);
    ctx.restore();

    // 左下方點綴裝飾線
    ctx.fillStyle = "#66c0f4";
    ctx.fillRect(62, 286, 170, 5);

    return c.toDataURL("image/png");
  }

  document.getElementById("btnLoadSampleCapsule").addEventListener("click", () => {
    const url = generateSampleCapsuleDataUrl();
    analyzeImageDataUrl(url, "sample_header_920x430.png", Math.round(url.length * 0.75));
    showToast("已載入範例封面圖（920×430），試試拖動模糊滑桿！");
  });

  document.getElementById("btnClearCapsule").addEventListener("click", () => {
    state.capsule.dataUrl = "";
    state.capsule.name = "";
    state.capsule.width = 0;
    state.capsule.height = 0;
    state.capsule.bytes = 0;
    state.capsule.contrast = 0;
    state.capsule.sharpness = 0;
    state.capsule.saturation = 0;
    saveState();
    renderCapsule();
    updateOverallSummary();
  });

  function applyVisualStressControls() {
    const blur = parseFloat(blurRange.value);
    blurValueLabel.textContent = `${blur.toFixed(1)} px`;
    const filterStr = `${blur > 0 ? `blur(${blur}px) ` : ""}${toggleGrayscale.checked ? "grayscale(100%)" : ""}`.trim() || "none";

    document.querySelectorAll(".cap-img").forEach((img) => {
      img.style.filter = filterStr;
    });
    document.querySelectorAll(".steam-row.is-user img").forEach((img) => {
      img.style.filter = filterStr;
    });

    capsuleStage.classList.toggle("show-badges", toggleBadges.checked);
    capsuleStage.classList.toggle("show-safe", toggleSafeZone.checked);
    capsuleStage.classList.toggle("is-zoomed", toggleZoom.checked);

    const badgeType = badgeStyleSelect.value;
    let badgeHtml = "";
    if (badgeType === "discount") {
      badgeHtml = `<div class="steam-discount-pill"><span class="pct">-25%</span><span class="prc">NT$ 238</span></div>`;
    } else if (badgeType === "demo") {
      badgeHtml = `<div class="steam-demo-pill">DEMO</div>`;
    } else {
      badgeHtml = `<div class="steam-new-pill">★ 願望清單</div>`;
    }
    document.querySelectorAll(".cap-badge-layer").forEach((layer) => {
      layer.innerHTML = badgeHtml;
    });
  }

  [blurRange, toggleGrayscale, toggleBadges, toggleSafeZone, toggleZoom, badgeStyleSelect].forEach((el) => {
    el.addEventListener("input", applyVisualStressControls);
    el.addEventListener("change", applyVisualStressControls);
  });

  document.querySelectorAll("[data-capsule-check]").forEach((cb) => {
    const key = cb.dataset.capsuleCheck;
    cb.checked = !!state.capsule.checks[key];
    cb.addEventListener("change", () => {
      state.capsule.checks[key] = cb.checked;
      saveState();
      updateOverallSummary();
    });
  });

  function getCapsuleScore() {
    let score = 0;
    const c = state.capsule;
    if (c.dataUrl) {
      score += 30;
      if (c.width >= 460 && c.height >= 215) score += 10;
      const ratio = c.width && c.height ? c.width / c.height : 0;
      if (ratio >= 1.9 && ratio <= 2.9) score += 10;
      if (c.contrast >= 42) score += 10;
      else if (c.contrast >= 28) score += 5;
    }
    Object.values(c.checks).forEach((v) => {
      if (v) score += 10;
    });
    return Math.min(100, score);
  }

  function renderCapsule() {
    const c = state.capsule;
    const hasImg = !!c.dataUrl;

    document.querySelectorAll(".cap-frame").forEach((frame) => {
      frame.classList.toggle("has-img", hasImg);
      const img = frame.querySelector(".cap-img");
      if (img) img.src = hasImg ? c.dataUrl : "";
    });

    const badge = document.getElementById("capsuleStatusBadge");
    const diagList = document.getElementById("capsuleDiagList");

    if (!hasImg) {
      document.getElementById("metricDim").textContent = "—";
      document.getElementById("metricRatio").textContent = "—";
      document.getElementById("metricSize").textContent = "—";
      document.getElementById("metricContrast").textContent = "—";
      document.getElementById("metricSharpness").textContent = "—";
      document.getElementById("metricSaturation").textContent = "—";
      badge.className = "badge";
      badge.textContent = "等待上傳";
      diagList.innerHTML = `<li class="diag-item">尚未上傳封面圖。你可以上傳自己的 Header / Small Capsule，或按右上角「使用範例封面圖」立即體驗。</li>`;
      applyVisualStressControls();
      renderSteamSearchMock();
      return;
    }

    const ratio = c.width / c.height;
    const kb = (c.bytes / 1024).toFixed(0);
    document.getElementById("metricDim").textContent = `${c.width} × ${c.height}`;
    document.getElementById("metricRatio").textContent = `${ratio.toFixed(2)} : 1`;
    document.getElementById("metricSize").textContent = c.bytes > 1024 * 1024 ? `${(c.bytes / 1048576).toFixed(2)} MB` : `${kb} KB`;
    document.getElementById("metricContrast").textContent = `${c.contrast} / 100`;
    document.getElementById("metricSharpness").textContent = `${c.sharpness}`;
    document.getElementById("metricSaturation").textContent = `${c.saturation}%`;

    const msgs = [];
    let warnCount = 0;
    let badCount = 0;

    if (c.width >= 920 && c.height >= 430) {
      msgs.push({ cls: "ok", text: "解析度充足（達到或超過新版 2x Header 920×430 標準），縮圖與高 DPI 螢幕都很銳利。" });
    } else if (c.width >= 460 && c.height >= 215) {
      msgs.push({ cls: "ok", text: "解析度符合基本 Header（460×215），若要應付高解析螢幕，建議母檔至少保留 920×430。" });
    } else {
      badCount++;
      msgs.push({ cls: "bad", text: `解析度偏低（${c.width}×${c.height}），在商店頁放大顯示可能會模糊。建議至少 460×215 以上。` });
    }

    const headerDiff = Math.abs(ratio - 460 / 215);
    const smallDiff = Math.abs(ratio - 231 / 87);
    if (headerDiff < 0.14) {
      msgs.push({ cls: "ok", text: "長寬比非常接近 Header Capsule（2.14:1），但在 Small Capsule（2.66:1）會略為裁切上下緣，請留意文字安全距離。" });
    } else if (smallDiff < 0.18) {
      msgs.push({ cls: "ok", text: "長寬比接近 Small Capsule（2.66:1），建議另備一份 Header（2.14:1）避免左右被切掉。" });
    } else {
      warnCount++;
      msgs.push({ cls: "warn", text: `長寬比為 ${ratio.toFixed(2)}:1，與 Steam Header（2.14:1）和 Small Capsule（2.66:1）差距較大，縮圖可能裁掉重要畫面。` });
    }

    if (c.contrast >= 48) {
      msgs.push({ cls: "ok", text: `明暗對比度佳（${c.contrast}），開啟灰階測試後層次感仍很清楚。` });
    } else if (c.contrast >= 32) {
      warnCount++;
      msgs.push({ cls: "warn", text: `明暗對比度中等（${c.contrast}），建議拉開「標題文字 / 主角」與背景的明度差，縮小會更顯眼。` });
    } else {
      badCount++;
      msgs.push({ cls: "bad", text: `明暗對比偏弱（${c.contrast}），在 Steam 深色列表中容易糊成一片。` });
    }

    if (c.sharpness > 30) {
      warnCount++;
      msgs.push({ cls: "warn", text: `畫面高頻細節偏密（${c.sharpness}），縮到 120×45 時容易變雜訊；可試著簡化背景或放大主視覺。` });
    } else {
      msgs.push({ cls: "ok", text: `畫面複雜度適中（${c.sharpness}），縮成小尺寸時較不容易顯得雜亂。` });
    }

    if (badCount > 0) {
      badge.className = "badge bad";
      badge.textContent = "建議修正";
    } else if (warnCount > 0) {
      badge.className = "badge warn";
      badge.textContent = "有優化空間";
    } else {
      badge.className = "badge ok";
      badge.textContent = "體質優良";
    }

    diagList.innerHTML = msgs.map((m) => `<li class="diag-item ${m.cls}">${escapeHtml(m.text)}</li>`).join("");
    applyVisualStressControls();
    renderSteamSearchMock();
  }

  function makeCompetitorSvg(item) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 90">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${item.bg1}"/>
          <stop offset="100%" stop-color="${item.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="240" height="90" fill="url(#g)"/>
      <circle cx="205" cy="45" r="42" fill="${item.accent}" opacity="0.22"/>
      <text x="16" y="54" fill="${item.accent}" font-family="sans-serif" font-weight="800" font-size="22">${item.label}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  function renderSteamSearchMock() {
    const wrap = document.getElementById("steamSearchMock");
    const c = state.capsule;
    const topTagsText = state.tags.slice(0, 3).join(" · ") || "尚未設定標籤";
    const userTitle = state.gameTitle || "你的遊戲名稱";

    const rows = [
      { type: "comp", data: DATA.competitors[0] },
      { type: "user" },
      { type: "comp", data: DATA.competitors[1] },
      { type: "comp", data: DATA.competitors[2] }
    ];

    wrap.innerHTML = rows.map((r) => {
      if (r.type === "user") {
        const thumb = c.dataUrl
          ? `<img src="${c.dataUrl}" alt="你的封面圖預覽" />`
          : `<div class="cap-empty" style="font-size:10px">未上傳封面</div>`;
        return `
          <div class="steam-row is-user">
            <div class="steam-row-thumb">${thumb}</div>
            <div>
              <div class="steam-row-title">${escapeHtml(userTitle)} <span class="you-tag">你的遊戲</span></div>
              <div class="steam-row-sub">${escapeHtml(topTagsText)}</div>
            </div>
            <div class="steam-row-date">${escapeHtml(state.wishlist.launchDate || "即將發行")}</div>
            <div class="steam-row-price">尚未公布</div>
          </div>`;
      }
      const d = r.data;
      return `
        <div class="steam-row">
          <div class="steam-row-thumb"><img src="${makeCompetitorSvg(d)}" alt="${escapeHtml(d.title)}" /></div>
          <div>
            <div class="steam-row-title">${escapeHtml(d.title)}</div>
            <div class="steam-row-sub">${escapeHtml(d.tags)}</div>
          </div>
          <div class="steam-row-date">${escapeHtml(d.date)}</div>
          <div class="steam-row-price">${escapeHtml(d.price)}</div>
        </div>`;
    }).join("");

    applyVisualStressControls();
  }

  // ==================== TAB 2: TAGS AUDIT ====================
  const tagInput = document.getElementById("tagInput");
  const tagLibFilterInput = document.getElementById("tagLibFilter");

  document.getElementById("btnAddTag").addEventListener("click", () => {
    addTagsFromRaw(tagInput.value);
    tagInput.value = "";
  });

  tagInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTagsFromRaw(tagInput.value);
      tagInput.value = "";
    }
  });

  tagLibFilterInput.addEventListener("input", () => {
    tagLibFilter = tagLibFilterInput.value.trim().toLowerCase();
    renderTagLibrary();
  });

  document.getElementById("btnCopyTags").addEventListener("click", () => {
    if (!state.tags.length) {
      showToast("目前沒有標籤可複製");
      return;
    }
    navigator.clipboard.writeText(state.tags.join(", ")).then(() => {
      showToast(`已複製 ${state.tags.length} 個標籤`);
    });
  });

  document.getElementById("btnClearTags").addEventListener("click", () => {
    if (!state.tags.length) return;
    if (confirm("確定要清空所有已選標籤嗎？")) {
      state.tags = [];
      saveState();
      renderTags();
      renderSteamSearchMock();
      updateOverallSummary();
    }
  });

  function addTagsFromRaw(raw) {
    const parts = raw
      .split(/[,，、;\n\r\t]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;

    let added = 0;
    let skippedLimit = false;
    parts.forEach((tag) => {
      if (state.tags.includes(tag)) return;
      if (state.tags.length >= 20) {
        skippedLimit = true;
        return;
      }
      state.tags.push(tag);
      added++;
    });

    if (skippedLimit) showToast("Steam 最多支援 20 個標籤，已略過超出部分");
    else if (added > 0) showToast(`已新增 ${added} 個標籤`);

    saveState();
    renderTags();
    renderSteamSearchMock();
    updateOverallSummary();
  }

  function toggleLibraryTag(tag) {
    const idx = state.tags.indexOf(tag);
    if (idx >= 0) {
      state.tags.splice(idx, 1);
    } else {
      if (state.tags.length >= 20) {
        showToast("已達 Steam 上限 20 個標籤");
        return;
      }
      state.tags.push(tag);
    }
    saveState();
    renderTags();
    renderSteamSearchMock();
    updateOverallSummary();
  }

  function moveTag(from, to) {
    if (to < 0 || to >= state.tags.length || from === to) return;
    const [item] = state.tags.splice(from, 1);
    state.tags.splice(to, 0, item);
    saveState();
    renderTags();
    renderSteamSearchMock();
    updateOverallSummary();
  }

  function analyzeTags() {
    const tags = state.tags;
    const top5 = tags.slice(0, 5);
    const msgs = [];
    let score = 0;

    // 數量分數（最多 35）
    if (tags.length === 0) {
      msgs.push({ cls: "bad", text: "尚未加入任何標籤。建議至少設定 15–20 個精準標籤。" });
    } else if (tags.length < 10) {
      score += Math.round((tags.length / 10) * 18);
      msgs.push({ cls: "warn", text: `目前只有 ${tags.length} 個標籤，偏少！建議補齊至 15–20 個讓 Steam 更完整理解你的遊戲。` });
    } else if (tags.length < 15) {
      score += 27;
      msgs.push({ cls: "ok", text: `已設定 ${tags.length} 個標籤，基礎涵蓋良好；若還能找到精準子類型可補至 18–20 個。` });
    } else {
      score += 35;
      msgs.push({ cls: "ok", text: `標籤數量非常充足（${tags.length} / 20），充分發揮 Steam 分類空間。` });
    }

    // 前 5 寬泛標籤檢查（最多 35）
    const broadInTop5 = top5.filter((t) => DATA.broadTags.includes(t));
    if (top5.length > 0) {
      if (broadInTop5.length === 0) {
        score += 35;
        msgs.push({ cls: "ok", text: "前 5 個核心標籤都很具體，能精準區隔受眾與推薦鄰居。" });
      } else {
        score += Math.max(8, 35 - broadInTop5.length * 10);
        msgs.push({
          cls: "warn",
          text: `前 5 權重區包含較寬泛的標籤：${broadInTop5.join("、")}。建議把它們往後移到第 6–20 區，把前 5 留給子類型與核心玩法。`
        });
      }
    }

    // 衝突標籤偵測（最多 15）
    const conflicts = [];
    DATA.conflictPairs.forEach((pair) => {
      if (tags.includes(pair.a) && tags.includes(pair.b)) {
        conflicts.push(pair.msg);
      }
    });
    if (tags.length > 0 && conflicts.length === 0) {
      score += 15;
    } else {
      conflicts.forEach((msg) => msgs.push({ cls: "bad", text: msg }));
    }

    // 前 5 數量與多樣性（最多 15）
    if (top5.length >= 5) {
      score += 15;
      msgs.push({ cls: "ok", text: "前 5 權重席位已填滿，可確認排序由「最能代表核心體驗」開始。" });
    } else if (tags.length > 0) {
      msgs.push({ cls: "warn", text: `前 5 核心區尚有 ${5 - top5.length} 個空位。` });
    }

    // 推薦關聯標籤
    const suggestions = [];
    tags.forEach((t) => {
      const list = DATA.tagSuggestions[t];
      if (!list) return;
      list.forEach((s) => {
        if (!tags.includes(s) && !suggestions.includes(s)) {
          suggestions.push(s);
        }
      });
    });

    return { score: Math.min(100, score), msgs, suggestions: suggestions.slice(0, 8), broadInTop5 };
  }

  function renderTagItem(tag, idx, isTop5) {
    const isBroadInTop = isTop5 && DATA.broadTags.includes(tag);
    return `
      <div class="tag-item ${isBroadInTop ? "is-warn" : ""}" draggable="true" data-index="${idx}">
        <div class="tag-item-left">
          <span class="tag-rank ${isTop5 ? "top" : ""}">#${idx + 1}</span>
          <span class="tag-name">${escapeHtml(tag)}</span>
          ${isBroadInTop ? `<span class="tag-meta-badge broad">偏寬泛，建議往後放</span>` : ""}
        </div>
        <div class="tag-actions">
          <button class="icon-btn" data-action="up" data-index="${idx}" title="上移" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button class="icon-btn" data-action="down" data-index="${idx}" title="下移" ${idx === state.tags.length - 1 ? "disabled" : ""}>↓</button>
          <button class="icon-btn danger" data-action="remove" data-index="${idx}" title="移除">✕</button>
        </div>
      </div>`;
  }

  function renderTags() {
    const top5Wrap = document.getElementById("top5TagList");
    const restWrap = document.getElementById("restTagList");
    const top5 = state.tags.slice(0, 5);
    const rest = state.tags.slice(5);

    top5Wrap.innerHTML = top5.length
      ? top5.map((t, i) => renderTagItem(t, i, true)).join("")
      : `<div class="tag-empty-hint">還沒有核心標籤，從上方輸入或下方標籤庫點擊加入吧</div>`;

    restWrap.innerHTML = rest.length
      ? rest.map((t, i) => renderTagItem(t, i + 5, false)).join("")
      : `<div class="tag-empty-hint">可再補充視角、美術風格、題材氛圍或單人/多人標籤</div>`;

    // Events for buttons & drag-and-drop
    document.querySelectorAll(".tag-item").forEach((el) => {
      const idx = Number(el.dataset.index);
      el.addEventListener("dragstart", () => {
        dragTagIndex = idx;
        el.classList.add("is-dragging");
      });
      el.addEventListener("dragend", () => {
        dragTagIndex = null;
        document.querySelectorAll(".tag-item").forEach((n) => n.classList.remove("is-dragging", "is-over"));
      });
      el.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (dragTagIndex !== null && dragTagIndex !== idx) el.classList.add("is-over");
      });
      el.addEventListener("dragleave", () => el.classList.remove("is-over"));
      el.addEventListener("drop", (e) => {
        e.preventDefault();
        el.classList.remove("is-over");
        if (dragTagIndex !== null && dragTagIndex !== idx) {
          moveTag(dragTagIndex, idx);
        }
      });
    });

    document.querySelectorAll(".tag-actions button").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.index);
        const action = btn.dataset.action;
        if (action === "up") moveTag(idx, idx - 1);
        if (action === "down") moveTag(idx, idx + 1);
        if (action === "remove") {
          state.tags.splice(idx, 1);
          saveState();
          renderTags();
          renderSteamSearchMock();
          updateOverallSummary();
        }
      });
    });

    const audit = analyzeTags();
    const countBadge = document.getElementById("tagCountBadge");
    countBadge.textContent = `${state.tags.length} / 20`;
    countBadge.className = `badge mono ${state.tags.length >= 15 ? "ok" : state.tags.length >= 10 ? "" : "warn"}`;

    const scoreBadge = document.getElementById("tagScoreBadge");
    scoreBadge.textContent = `${audit.score} 分`;
    scoreBadge.className = `badge mono ${audit.score >= 80 ? "ok" : audit.score >= 55 ? "warn" : "bad"}`;

    const bar = document.getElementById("tagScoreBar");
    bar.style.width = `${audit.score}%`;
    bar.style.background = audit.score >= 80 ? "var(--ok)" : audit.score >= 55 ? "var(--warn)" : "var(--bad)";

    document.getElementById("tagDiagList").innerHTML = audit.msgs
      .map((m) => `<li class="diag-item ${m.cls}">${escapeHtml(m.text)}</li>`).join("");

    const sugBox = document.getElementById("suggestedTagsBox");
    const sugWrap = document.getElementById("suggestedTagsWrap");
    if (audit.suggestions.length) {
      sugBox.hidden = false;
      sugWrap.innerHTML = audit.suggestions
        .map((s) => `<button class="lib-chip" type="button" data-sug-tag="${escapeHtml(s)}">+ ${escapeHtml(s)}</button>`)
        .join("");
      sugWrap.querySelectorAll("[data-sug-tag]").forEach((btn) => {
        btn.addEventListener("click", () => toggleLibraryTag(btn.dataset.sugTag));
      });
    } else {
      sugBox.hidden = true;
    }

    renderTagLibrary();
  }

  function renderTagLibrary() {
    const wrap = document.getElementById("tagLibrary");
    wrap.innerHTML = DATA.tagCategories.map((cat) => {
      const filtered = cat.tags.filter((t) => !tagLibFilter || t.toLowerCase().includes(tagLibFilter));
      if (!filtered.length) return "";
      return `
        <div>
          <div class="tag-cat-title">${escapeHtml(cat.name)}</div>
          <div class="chip-wrap">
            ${filtered.map((t) => `
              <button type="button" class="lib-chip ${state.tags.includes(t) ? "is-selected" : ""}" data-lib-tag="${escapeHtml(t)}">
                ${escapeHtml(t)}
              </button>`).join("")}
          </div>
        </div>`;
    }).join("") || `<p class="muted small">找不到符合「${escapeHtml(tagLibFilter)}」的標籤，可直接在上方輸入新增。</p>`;

    wrap.querySelectorAll("[data-lib-tag]").forEach((btn) => {
      btn.addEventListener("click", () => toggleLibraryTag(btn.dataset.libTag));
    });
  }

  // ==================== TAB 3: CHECKLIST ====================
  function getAllChecklistItems() {
    return DATA.defaultChecklist.concat(state.customChecklist || []);
  }

  document.querySelectorAll("#checklistFilters .pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      checklistFilter = pill.dataset.filter;
      document.querySelectorAll("#checklistFilters .pill").forEach((p) => p.classList.toggle("is-active", p === pill));
      renderChecklist();
    });
  });

  document.getElementById("checklistSearch").addEventListener("input", (e) => {
    checklistSearch = e.target.value.trim().toLowerCase();
    renderChecklist();
  });

  document.getElementById("btnCheckAllVisible").addEventListener("click", (e) => {
    expandAllTips = !expandAllTips;
    e.currentTarget.textContent = expandAllTips ? "收合所有說明" : "展開所有說明";
    renderChecklist();
  });

  document.getElementById("customItemForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const textInput = document.getElementById("customItemText");
    const text = textInput.value.trim();
    if (!text) return;
    const cat = document.getElementById("customItemCategory").value;
    const prio = document.getElementById("customItemPriority").value;

    state.customChecklist.push({
      id: `custom-${Date.now()}`,
      category: cat,
      priority: prio,
      title: text,
      tip: "團隊自訂檢查項目，可展開並記錄負責人或備註。",
      isCustom: true
    });
    textInput.value = "";
    saveState();
    renderChecklist();
    updateOverallSummary();
    showToast("已新增自訂檢查項目");
  });

  function renderChecklist() {
    const container = document.getElementById("checklistContainer");
    const items = getAllChecklistItems();
    const prioMap = { required: "必要", recommended: "建議", bonus: "加分" };

    const html = DATA.checklistCategories.map((cat) => {
      const catAll = items.filter((i) => i.category === cat.id);
      const doneCount = catAll.filter((i) => !!state.checklistChecked[i.id]).length;
      const pct = catAll.length ? Math.round((doneCount / catAll.length) * 100) : 0;

      const visible = catAll.filter((item) => {
        const done = !!state.checklistChecked[item.id];
        if (checklistFilter === "todo" && done) return false;
        if (checklistFilter === "done" && !done) return false;
        if (checklistFilter === "required" && item.priority !== "required") return false;
        if (checklistSearch && !item.title.toLowerCase().includes(checklistSearch) && !item.tip.toLowerCase().includes(checklistSearch)) {
          return false;
        }
        return true;
      });

      if (!visible.length) return "";

      return `
        <div class="card">
          <div class="cl-group-head">
            <div class="cl-group-title">
              <h3>${escapeHtml(cat.name)}</h3>
              <span class="mono muted small">${doneCount} / ${catAll.length}</span>
            </div>
            <div class="cl-group-bar"><i style="width:${pct}%"></i></div>
          </div>
          <div class="cl-list">
            ${visible.map((item) => {
              const done = !!state.checklistChecked[item.id];
              const isOpen = expandAllTips || checklistOpenTips.has(item.id);
              const note = state.checklistNotes[item.id] || "";
              return `
                <div class="cl-item ${done ? "is-done" : ""} ${isOpen ? "is-open" : ""}" data-id="${item.id}">
                  <div class="cl-item-main">
                    <label class="cl-item-left">
                      <input type="checkbox" data-cl-check="${item.id}" ${done ? "checked" : ""} />
                      <span class="cl-title">${escapeHtml(item.title)}</span>
                    </label>
                    <div class="cl-tags">
                      <span class="prio ${item.priority}">${prioMap[item.priority] || "建議"}</span>
                      <button class="cl-tip-toggle" type="button" data-cl-tip="${item.id}">${isOpen ? "收合" : "說明/備註"}</button>
                      ${item.isCustom ? `<button class="icon-btn danger" type="button" data-cl-del="${item.id}" title="刪除自訂項目">✕</button>` : ""}
                    </div>
                  </div>
                  <div class="cl-tip">
                    <div>${escapeHtml(item.tip)}</div>
                    <input class="cl-note-input" type="text" data-cl-note="${item.id}" value="${escapeHtml(note)}" placeholder="記錄備註、負責人或連結…" />
                  </div>
                </div>`;
            }).join("")}
          </div>
        </div>`;
    }).join("");

    container.innerHTML = html || `<div class="card"><p class="muted" style="margin:0;text-align:center;">目前篩選條件下沒有項目。</p></div>`;

    container.querySelectorAll("[data-cl-check]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.checklistChecked[cb.dataset.clCheck] = cb.checked;
        saveState();
        renderChecklist();
        updateOverallSummary();
      });
    });

    container.querySelectorAll("[data-cl-tip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.clTip;
        if (checklistOpenTips.has(id)) checklistOpenTips.delete(id);
        else checklistOpenTips.add(id);
        renderChecklist();
      });
    });

    container.querySelectorAll("[data-cl-note]").forEach((input) => {
      input.addEventListener("input", () => {
        state.checklistNotes[input.dataset.clNote] = input.value;
        saveState();
      });
    });

    container.querySelectorAll("[data-cl-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.clDel;
        state.customChecklist = state.customChecklist.filter((i) => i.id !== id);
        delete state.checklistChecked[id];
        delete state.checklistNotes[id];
        saveState();
        renderChecklist();
        updateOverallSummary();
      });
    });
  }

  // ==================== TAB 4: WISHLIST TRACKER ====================
  const wlCurrentInput = document.getElementById("wlCurrentInput");
  const wlTargetInput = document.getElementById("wlTargetInput");
  const wlLaunchDateInput = document.getElementById("wlLaunchDateInput");
  const wlDailyVelocityInput = document.getElementById("wlDailyVelocityInput");
  const wlLogDate = document.getElementById("wlLogDate");
  const wlLogCount = document.getElementById("wlLogCount");
  const wlLogNote = document.getElementById("wlLogNote");

  wlLogDate.value = todayStr();

  wlCurrentInput.addEventListener("input", () => {
    state.wishlist.current = Math.max(0, Number(wlCurrentInput.value) || 0);
    saveState();
    renderWishlist();
    updateOverallSummary();
  });

  wlTargetInput.addEventListener("input", () => {
    state.wishlist.target = Math.max(1, Number(wlTargetInput.value) || 1);
    saveState();
    renderWishlist();
    updateOverallSummary();
  });

  wlLaunchDateInput.addEventListener("change", () => {
    state.wishlist.launchDate = wlLaunchDateInput.value;
    saveState();
    renderWishlist();
    renderSteamSearchMock();
    renderActionSheet();
  });

  wlDailyVelocityInput.addEventListener("input", () => {
    state.wishlist.manualDailyVelocity = wlDailyVelocityInput.value;
    saveState();
    renderWishlist();
    renderActionSheet();
  });

  document.getElementById("wlLogForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const date = wlLogDate.value;
    const count = Math.max(0, Number(wlLogCount.value) || 0);
    const note = wlLogNote.value.trim();
    if (!date) return;

    state.wishlist.logs.push({
      id: `log-${Date.now()}`,
      date,
      count,
      note
    });
    state.wishlist.logs.sort((a, b) => a.date.localeCompare(b.date));
    // 如果新紀錄是最新日期，同步更新目前願望清單數
    const latest = state.wishlist.logs[state.wishlist.logs.length - 1];
    if (latest) {
      state.wishlist.current = latest.count;
      wlCurrentInput.value = latest.count;
    }
    wlLogCount.value = "";
    wlLogNote.value = "";
    saveState();
    renderWishlist();
    updateOverallSummary();
    showToast("已新增願望清單成長紀錄");
  });

  // 分段里程碑映射（0 -> 0%, 1k -> 10%, 5k -> 25%, 10k -> 40%, 25k -> 60%, 50k -> 80%, 100k -> 100%）
  function wishlistToMilestonePct(val) {
    const anchors = [
      [0, 0],
      [1000, 10],
      [5000, 25],
      [10000, 40],
      [25000, 60],
      [50000, 80],
      [100000, 100]
    ];
    if (val <= 0) return 0;
    if (val >= 100000) return 100;
    for (let i = 1; i < anchors.length; i++) {
      const [v1, p1] = anchors[i - 1];
      const [v2, p2] = anchors[i];
      if (val <= v2) {
        return p1 + ((val - v1) / (v2 - v1)) * (p2 - p1);
      }
    }
    return 100;
  }

  function computeAutoVelocity() {
    const logs = [...(state.wishlist.logs || [])].sort((a, b) => a.date.localeCompare(b.date));
    if (logs.length < 2) return null;
    const first = logs[0];
    const last = logs[logs.length - 1];
    const days = (new Date(last.date) - new Date(first.date)) / 86400000;
    if (days <= 0) return null;
    return Math.max(0, (last.count - first.count) / days);
  }

  function renderWishlist() {
    const w = state.wishlist;
    wlCurrentInput.value = w.current;
    wlTargetInput.value = w.target;
    wlLaunchDateInput.value = w.launchDate || "";
    wlDailyVelocityInput.value = w.manualDailyVelocity || "";

    document.getElementById("wlCurrentDisplay").textContent = formatNum(w.current);
    document.getElementById("wlTargetDisplay").textContent = formatNum(w.target);

    const remaining = Math.max(0, w.target - w.current);
    document.getElementById("wlRemainingDisplay").textContent = remaining === 0 ? "已達標 🎉" : formatNum(remaining);

    const targetPct = Math.min(100, Math.round((w.current / Math.max(1, w.target)) * 100));
    document.getElementById("wlTargetPercent").textContent = `${targetPct}%`;
    document.getElementById("wlTargetBarFill").style.width = `${targetPct}%`;
    document.getElementById("wlMainProgressFill").style.width = `${wishlistToMilestonePct(w.current)}%`;

    const nextMs = DATA.milestones.find((m) => m.value > w.current);
    document.getElementById("wlMilestoneStatus").textContent = nextMs
      ? `下一個里程碑：${formatNum(nextMs.value)}（${nextMs.title}）· 還差 ${formatNum(nextMs.value - w.current)}`
      : "已突破 100,000 現象級里程碑！";

    // 發售剩餘天數與推估
    let daysLeft = null;
    if (w.launchDate) {
      const diff = Math.ceil((new Date(w.launchDate + "T00:00:00") - new Date(todayStr() + "T00:00:00")) / 86400000);
      daysLeft = diff;
    }

    document.getElementById("wlDaysLeftDisplay").textContent = daysLeft === null ? "未設定" : daysLeft > 0 ? `${daysLeft} 天` : daysLeft === 0 ? "就是今天" : `已過 ${Math.abs(daysLeft)} 天`;

    const reqDaily = daysLeft && daysLeft > 0 && remaining > 0 ? Math.ceil(remaining / daysLeft) : null;
    const reqWeekly = daysLeft && daysLeft > 0 && remaining > 0
      ? (daysLeft < 7 ? remaining : Math.ceil(remaining / (daysLeft / 7)))
      : null;
    document.getElementById("wlRequiredDailyDisplay").textContent = reqDaily === null ? (remaining === 0 ? "0" : "—") : `${formatNum(reqDaily)} / 日`;
    document.getElementById("wlRequiredWeeklyDisplay").textContent = reqWeekly === null
      ? (remaining === 0 ? "0" : "—")
      : (daysLeft < 7 ? `${formatNum(reqWeekly)}（剩 ${daysLeft} 天）` : `${formatNum(reqWeekly)} / 週`);

    const autoVel = computeAutoVelocity();
    const manualVel = w.manualDailyVelocity !== "" ? Number(w.manualDailyVelocity) : null;
    const effectiveVel = manualVel !== null && !Number.isNaN(manualVel) ? manualVel : autoVel;

    document.getElementById("wlVelocitySourceLabel").textContent = manualVel !== null && w.manualDailyVelocity !== ""
      ? `使用手動日均 ${manualVel} / 日`
      : autoVel !== null
        ? `依歷史紀錄估算約 ${autoVel.toFixed(1)} / 日`
        : "新增 2 筆以上紀錄可自動估算";

    let projectedLaunch = w.current;
    const projBox = document.getElementById("wlProjectionBox");
    if (effectiveVel !== null && daysLeft !== null && daysLeft > 0) {
      projectedLaunch = Math.round(w.current + effectiveVel * daysLeft);
      const weeksLeft = (daysLeft / 7).toFixed(1);
      const weeklyRateText = reqWeekly !== null ? `（目標每週需新增 <strong class="mono">${formatNum(reqWeekly)}</strong> 個，剩約 ${weeksLeft} 週）` : "";
      const ok = projectedLaunch >= w.target;
      const daysToTarget = remaining === 0 ? 0 : effectiveVel > 0 ? Math.ceil(remaining / effectiveVel) : null;
      projBox.innerHTML = ok
        ? `依目前日均 <strong>${effectiveVel.toFixed(1)}</strong>（約每週 ${formatNum(Math.round(effectiveVel * 7))} 個）推算，發售時預計可達 <strong class="mono" style="color:var(--ok)">${formatNum(projectedLaunch)}</strong>（超過目標 ${formatNum(projectedLaunch - w.target)}）${weeklyRateText}${daysToTarget ? `，約 <strong>${daysToTarget} 天後</strong>即可達標。` : "。"}`
        : `依目前日均 <strong>${effectiveVel.toFixed(1)}</strong>（約每週 ${formatNum(Math.round(effectiveVel * 7))} 個）推算，發售時預計為 <strong class="mono" style="color:var(--warn)">${formatNum(projectedLaunch)}</strong>，尚缺 <strong>${formatNum(w.target - projectedLaunch)}</strong>${weeklyRateText}。可透過新品節 Demo、短影音切片或實況主合作拉升每週增速。`;
    } else if (daysLeft !== null && daysLeft > 0 && remaining > 0) {
      projBox.innerHTML = `距離發售還有 <strong>${daysLeft} 天</strong>（約 ${(daysLeft / 7).toFixed(1)} 週），要達成目標你 <strong>每週需新增 <span class="mono">${formatNum(reqWeekly)}</span> 個</strong>（日均 ${formatNum(reqDaily)} 個）願望清單。累積 2 筆以上紀錄可自動比對目前增速！`;
    } else {
      projBox.innerHTML = "設定「預計發售日期」並累積 2 筆以上成長紀錄（或填寫手動日均新增），即可自動算出每週需新增幾個願望清單。";
    }

    // 首週銷量估算
    document.getElementById("estLow").textContent = `${formatNum(Math.round(projectedLaunch * 0.15))} 份`;
    document.getElementById("estMid").textContent = `${formatNum(Math.round(projectedLaunch * 0.25))} 份`;
    document.getElementById("estHigh").textContent = `${formatNum(Math.round(projectedLaunch * 0.4))} 份`;

    // 趨勢圖 & 紀錄列
    renderTrendChart();
    renderLogList();

    // 里程碑卡片
    document.getElementById("wlMilestoneCards").innerHTML = DATA.milestones.map((m) => {
      const reached = w.current >= m.value;
      return `
        <div class="ms-card ${reached ? "reached" : ""}">
          <div class="ms-card-top">
            <span class="ms-num">${formatNum(m.value)}</span>
            <span class="badge ${reached ? "ok" : ""}">${reached ? "已達成" : "未達成"}</span>
          </div>
          <div class="ms-title">${escapeHtml(m.title)}</div>
          <p class="ms-desc">${escapeHtml(m.desc)}</p>
        </div>`;
    }).join("");
  }

  function renderTrendChart() {
    const svg = document.getElementById("wlTrendChart");
    const logs = [...(state.wishlist.logs || [])].sort((a, b) => a.date.localeCompare(b.date));
    const W = 560, H = 180;
    const padL = 48, padR = 18, padT = 20, padB = 28;

    if (logs.length < 2) {
      svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="#6c8398" font-size="13">新增 2 筆以上紀錄即可繪製成長曲線</text>`;
      return;
    }

    const maxVal = Math.max(...logs.map((l) => l.count), 100);
    const minVal = 0;
    const xStep = (W - padL - padR) / (logs.length - 1);

    const pts = logs.map((l, i) => ({
      x: padL + i * xStep,
      y: padT + (1 - (l.count - minVal) / (maxVal - minVal)) * (H - padT - padB),
      date: l.date.slice(5),
      count: l.count
    }));

    const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${H - padB} L${pts[0].x.toFixed(1)},${H - padB} Z`;

    const gridLines = [0, 0.5, 1].map((t) => {
      const y = padT + (1 - t) * (H - padT - padB);
      const val = Math.round(t * maxVal);
      return `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(162,198,229,0.12)" stroke-dasharray="3,4"/>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#6c8398" font-size="10.5" font-family="monospace">${val >= 1000 ? (val / 1000).toFixed(val % 1000 === 0 ? 0 : 1) + "k" : val}</text>`;
    }).join("");

    const dots = pts.map((p) => `
      <circle cx="${p.x}" cy="${p.y}" r="4" fill="#66c0f4" stroke="#0e161f" stroke-width="2">
        <title>${p.date}：${formatNum(p.count)}</title>
      </circle>
      <text x="${p.x}" y="${H - 8}" text-anchor="middle" fill="#7c93a8" font-size="10" font-family="monospace">${p.date}</text>
    `).join("");

    svg.innerHTML = `
      <defs>
        <linearGradient id="wlAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#66c0f4" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#66c0f4" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#wlAreaGrad)"/>
      <path d="${linePath}" fill="none" stroke="#66c0f4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}`;
  }

  function renderLogList() {
    const wrap = document.getElementById("wlLogList");
    const logs = [...(state.wishlist.logs || [])].sort((a, b) => a.date.localeCompare(b.date));
    if (!logs.length) {
      wrap.innerHTML = `<p class="muted small" style="margin:4px 0;">尚無紀錄，在上方輸入日期與目前願望清單總數即可開始追蹤。</p>`;
      return;
    }

    const withDelta = logs.map((l, i) => ({
      ...l,
      delta: i === 0 ? null : l.count - logs[i - 1].count
    })).reverse();

    wrap.innerHTML = withDelta.map((l) => `
      <div class="wl-log-row">
        <span class="mono muted">${escapeHtml(l.date)}</span>
        <strong class="mono">${formatNum(l.count)}</strong>
        <span class="mono wl-delta ${l.delta > 0 ? "pos" : l.delta < 0 ? "neg" : "muted"}">
          ${l.delta === null ? "起點" : `${l.delta >= 0 ? "+" : ""}${formatNum(l.delta)}`}
        </span>
        <span class="muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(l.note || "—")}</span>
        <button class="icon-btn danger" type="button" data-del-log="${l.id}" title="刪除紀錄">✕</button>
      </div>`).join("");

    wrap.querySelectorAll("[data-del-log]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.wishlist.logs = state.wishlist.logs.filter((x) => x.id !== btn.dataset.delLog);
        saveState();
        renderWishlist();
      });
    });
  }

  // ==================== OVERALL SUMMARY ====================
  function updateOverallSummary() {
    const capScore = getCapsuleScore();
    const tagScore = analyzeTags().score;
    const items = getAllChecklistItems();
    const doneItems = items.filter((i) => !!state.checklistChecked[i.id]).length;
    const clScore = items.length ? Math.round((doneItems / items.length) * 100) : 0;
    const wlPct = Math.min(100, Math.round((state.wishlist.current / Math.max(1, state.wishlist.target)) * 100));

    // 加權總分：封面 30% + 標籤 30% + 清單 40%
    const total = Math.round(capScore * 0.3 + tagScore * 0.3 + clScore * 0.4);

    const ring = document.getElementById("overallScoreRing");
    ring.style.setProperty("--score", total);
    const ringColor = total >= 80 ? "var(--ok)" : total >= 55 ? "var(--accent)" : total >= 35 ? "var(--warn)" : "var(--bad)";
    ring.style.setProperty("--ring-color", ringColor);
    document.getElementById("overallScoreValue").textContent = total;

    const gradeEl = document.getElementById("overallGradeText");
    const hintEl = document.getElementById("overallSummaryHint");
    if (total >= 85) {
      gradeEl.textContent = "商店頁體質優良";
      hintEl.textContent = "準備度很高，可以專注在 Demo 體驗打磨與社群預熱！";
    } else if (total >= 65) {
      gradeEl.textContent = "已具雛形，再補最後幾項";
      hintEl.textContent = "重點檢查前 5 標籤精準度與 Small Capsule 清晰度。";
    } else if (total >= 35) {
      gradeEl.textContent = "健檢進行中";
      hintEl.textContent = "建議先上傳封面圖並勾選商店頁必要項目。";
    } else {
      gradeEl.textContent = "剛開始建置";
      hintEl.textContent = "完成封面圖、標籤與清單檢查即可即時更新總分。";
    }

    // KPI Cards
    document.getElementById("kpiCapsule").textContent = state.capsule.dataUrl ? `${capScore} 分` : "未上傳";
    setBar("kpiCapsuleBar", capScore);

    document.getElementById("kpiTags").textContent = `${state.tags.length} / 20`;
    setBar("kpiTagsBar", tagScore);

    document.getElementById("kpiChecklist").textContent = `${doneItems} / ${items.length}`;
    setBar("kpiChecklistBar", clScore);

    document.getElementById("kpiWishlist").textContent = formatNum(state.wishlist.current);
    setBar("kpiWishlistBar", wlPct);

    // 同步更新商店頁清單分數橫幅與本週行動清單
    updateChecklistScoreBanner(doneItems, items, clScore);
    renderGenreChecklist();
    renderActionSheet();
  }

  function updateChecklistScoreBanner(doneItems, items, clScore) {
    const circle = document.getElementById("checklistScoreCircle");
    if (!circle) return;
    const reqItems = items.filter((i) => i.priority === "required");
    const reqDone = reqItems.filter((i) => !!state.checklistChecked[i.id]).length;

    circle.style.setProperty("--score", clScore);
    document.getElementById("checklistScoreValue").textContent = clScore;
    document.getElementById("checklistScoreText").textContent = `${clScore} / 100 分`;
    document.getElementById("checklistScoreSub").textContent = `已完成 ${doneItems} / ${items.length} 項（必要項目 ${reqDone} / ${reqItems.length}）`;
    const bar = document.getElementById("checklistScoreBar");
    bar.style.width = `${clScore}%`;
    bar.style.background = clScore >= 80 ? "var(--ok)" : clScore >= 50 ? "var(--accent)" : clScore >= 25 ? "var(--warn)" : "var(--bad)";

    const badge = document.getElementById("checklistScoreBadge");
    if (clScore >= 85 && reqDone === reqItems.length) {
      badge.className = "badge ok";
      badge.textContent = "準備就緒";
    } else if (clScore >= 55) {
      badge.className = "badge";
      badge.textContent = "穩步推進";
    } else {
      badge.className = "badge warn";
      badge.textContent = "待補齊必要項";
    }
  }

  // ==================== GENRE TAG RECOMMENDER CHECKLIST ====================
  function findGenrePreset(inputStr) {
    const q = String(inputStr || "").trim().toLowerCase();
    if (!q) return null;
    for (const preset of DATA.genreTagPresets) {
      if (preset.name.toLowerCase() === q || preset.key === q) return preset;
    }
    for (const preset of DATA.genreTagPresets) {
      if (preset.name.toLowerCase().includes(q) || preset.aliases.some((a) => q.includes(a) || a.includes(q))) {
        return preset;
      }
    }
    return null;
  }

  function getRecommendedGenreInfo() {
    const raw = (state.selectedGenre || "").trim();
    const matched = findGenrePreset(raw);
    if (matched) {
      return { label: matched.name, tags: matched.tags, isFallback: false };
    }
    if (!raw) {
      return { label: "尚未輸入類型", tags: [], isFallback: false };
    }
    // 未直接命中時，給出一組實用的通用獨立遊戲核心結構標籤 + 使用者輸入詞
    return {
      label: raw,
      tags: [raw, "獨立", "單人", "劇情豐富", "探索", "氛圍", "像素風格", "手繪風格", "高重玩性", "2D"],
      isFallback: true
    };
  }

  const genreInputEl = document.getElementById("genreInput");
  const genreDatalist = document.getElementById("genrePresetList");
  const genreQuickChips = document.getElementById("genreQuickChips");

  genreDatalist.innerHTML = DATA.genreTagPresets.map((p) => `<option value="${escapeHtml(p.name)}"></option>`).join("");
  genreQuickChips.innerHTML = DATA.genreTagPresets.map((p) =>
    `<button type="button" class="lib-chip" data-genre-preset="${escapeHtml(p.name)}">${escapeHtml(p.name)}</button>`
  ).join("");

  genreQuickChips.querySelectorAll("[data-genre-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedGenre = btn.dataset.genrePreset;
      genreInputEl.value = state.selectedGenre;
      saveState();
      renderGenreChecklist();
      renderActionSheet();
    });
  });

  document.getElementById("btnApplyGenre").addEventListener("click", () => {
    const val = genreInputEl.value.trim();
    if (!val) {
      showToast("請先輸入遊戲類型，或點選下方快速類型");
      return;
    }
    state.selectedGenre = val;
    saveState();
    renderGenreChecklist();
    renderActionSheet();
    const info = getRecommendedGenreInfo();
    showToast(info.isFallback ? `已依「${val}」產生通用建議標籤` : `已載入「${info.label}」建議標籤`);
  });

  genreInputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById("btnApplyGenre").click();
    }
  });

  document.getElementById("btnSyncMissingGenreTags").addEventListener("click", () => {
    const info = getRecommendedGenreInfo();
    if (!info.tags.length) {
      showToast("請先選擇或輸入遊戲類型");
      return;
    }
    let added = 0;
    let capped = false;
    info.tags.forEach((tag) => {
      if (state.tags.includes(tag)) return;
      if (state.tags.length >= 20) {
        capped = true;
        return;
      }
      state.tags.push(tag);
      added++;
    });
    saveState();
    renderTags();
    renderSteamSearchMock();
    updateOverallSummary();
    if (capped) showToast(`已補齊 ${added} 個標籤（達 Steam 20 個上限）`);
    else if (added > 0) showToast(`已將 ${added} 個建議標籤加入清單`);
    else showToast("此類型的建議標籤已全部設定！");
  });

  function renderGenreChecklist() {
    const grid = document.getElementById("genreChecklistGrid");
    if (!grid) return;
    if (document.activeElement !== genreInputEl) {
      genreInputEl.value = state.selectedGenre || "";
    }

    genreQuickChips.querySelectorAll("[data-genre-preset]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.genrePreset === state.selectedGenre);
    });

    const info = getRecommendedGenreInfo();
    if (!info.tags.length) {
      document.getElementById("genreCompletionPct").textContent = "0%";
      document.getElementById("genreCompletionCount").textContent = "0 / 0 已設定";
      document.getElementById("genreCompletionBar").style.width = "0%";
      grid.innerHTML = `<div class="tag-empty-hint" style="grid-column:1/-1;">輸入遊戲類型或點選上方快速類型，即可列出建議設定的 Steam 標籤並追蹤完成百分比。</div>`;
      return;
    }

    const checkedCount = info.tags.filter((t) => state.tags.includes(t)).length;
    const pct = Math.round((checkedCount / info.tags.length) * 100);
    document.getElementById("genreCompletionPct").textContent = `${pct}%`;
    document.getElementById("genreCompletionPct").style.color = pct >= 80 ? "var(--ok)" : pct >= 50 ? "var(--accent)" : "var(--warn)";
    document.getElementById("genreCompletionCount").textContent = `${checkedCount} / ${info.tags.length} 已設定`;
    document.getElementById("genreCompletionBar").style.width = `${pct}%`;

    grid.innerHTML = info.tags.map((tag) => {
      const checked = state.tags.includes(tag);
      return `
        <label class="genre-tag-check ${checked ? "is-checked" : ""}">
          <input type="checkbox" data-genre-tag="${escapeHtml(tag)}" ${checked ? "checked" : ""} />
          <span>${escapeHtml(tag)}</span>
        </label>`;
    }).join("");

    grid.querySelectorAll("[data-genre-tag]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const tag = cb.dataset.genreTag;
        if (cb.checked) {
          if (!state.tags.includes(tag)) {
            if (state.tags.length >= 20) {
              cb.checked = false;
              showToast("已達 Steam 上限 20 個標籤，請先移除其他標籤");
              return;
            }
            state.tags.push(tag);
          }
        } else {
          state.tags = state.tags.filter((t) => t !== tag);
        }
        saveState();
        renderTags();
        renderSteamSearchMock();
        updateOverallSummary();
      });
    });
  }

  // ==================== TAB 5: WEEKLY ACTION PLAN & NEXT FEST ====================
  const nextFestDateInput = document.getElementById("nextFestDateInput");
  nextFestDateInput.addEventListener("change", () => {
    state.nextFestDate = nextFestDateInput.value;
    saveState();
    renderActionSheet();
  });

  document.getElementById("btnPrintWeeklyPlan").addEventListener("click", () => {
    switchTab("action");
    window.print();
  });

  document.getElementById("btnCopyWeeklyPlan").addEventListener("click", () => {
    const actions = computeTop3Actions();
    const nf = getNextFestStats();
    const items = getAllChecklistItems();
    const done = items.filter((i) => !!state.checklistChecked[i.id]).length;
    const wl = state.wishlist;
    const wlDays = getLaunchDaysLeft();
    const rem = Math.max(0, wl.target - wl.current);
    const reqWeekly = wlDays && wlDays > 0 && rem > 0 ? Math.ceil(rem / (wlDays / 7)) : 0;

    const lines = [
      `# 本週行動清單：${state.gameTitle || "未命名遊戲"}（${todayStr()}）`,
      "",
      "## 本週最重要的 3 件事",
      ...actions.map((a, i) => `- [${state.weeklyActionDone[a.id] ? "x" : " "}] ${i + 1}. **${a.title}** — ${a.reason}`),
      "",
      `## Steam Next Fest 新品節倒數`,
      `- 預計日期：${state.nextFestDate || "未設定"}（${nf.label}）`,
      `- 活動前必備項目：${nf.doneCount} / ${nf.totalCount} 完成`,
      ...DATA.nextFestChecklist.map((it) => `  - [${state.nextFestChecked[it.id] ? "x" : " "}] ${it.title}`),
      "",
      "## 數據快照",
      `- 商店頁清單：${done} / ${items.length} 項完成`,
      `- 願望清單：${formatNum(wl.current)} / ${formatNum(wl.target)}（每週需新增約 ${formatNum(reqWeekly)} 個）`
    ];
    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      showToast("已複製本週行動清單");
    });
  });

  function getLaunchDaysLeft() {
    if (!state.wishlist.launchDate) return null;
    return Math.ceil((new Date(state.wishlist.launchDate + "T00:00:00") - new Date(todayStr() + "T00:00:00")) / 86400000);
  }

  function getNextFestStats() {
    const totalCount = DATA.nextFestChecklist.length;
    const doneCount = DATA.nextFestChecklist.filter((i) => !!state.nextFestChecked[i.id]).length;
    const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
    if (!state.nextFestDate) {
      return { days: null, label: "尚未設定日期", phase: "未設定", phaseCls: "", reminder: "請設定預計參加的 Steam Next Fest 開始日期。", doneCount, totalCount, pct };
    }
    const days = Math.ceil((new Date(state.nextFestDate + "T00:00:00") - new Date(todayStr() + "T00:00:00")) / 86400000);
    if (days > 60) {
      return {
        days,
        label: `剩 ${days} 天（約 ${(days / 7).toFixed(1)} 週）`,
        phase: "籌備期",
        phaseCls: "",
        reminder: "目前距離新品節充裕，建議先把商店頁封面、前 5 標籤與 Demo 核心玩法循環打磨到位。",
        doneCount, totalCount, pct
      };
    }
    if (days > 21) {
      return {
        days,
        label: `剩 ${days} 天（約 ${(days / 7).toFixed(1)} 週）`,
        phase: "黃金準備期",
        phaseCls: "warn",
        reminder: "進入送審關鍵期！請確保獨立 Demo 商店頁已提交 Valve 審核，並準備實況素材與前 10 分鐘順暢體驗。",
        doneCount, totalCount, pct
      };
    }
    if (days > 0) {
      return {
        days,
        label: `剩 ${days} 天！`,
        phase: "最後衝刺期",
        phaseCls: "bad",
        reminder: "新品節即將開始！立刻完成最終實測、發布活動公告貼文、寄送 Demo 給對應實況主並檢查願望清單 CTA。",
        doneCount, totalCount, pct
      };
    }
    if (days >= -7) {
      return {
        days,
        label: "活動進行中！",
        phase: "進行中",
        phaseCls: "ok",
        reminder: "新品節開跑中！每日巡檢玩家回饋、迅速修掉崩潰 Bug、維持 Steam 直播運作並積極回應討論區。",
        doneCount, totalCount, pct
      };
    }
    return {
      days,
      label: `已結束 ${Math.abs(days)} 天`,
      phase: "已結束",
      phaseCls: "",
      reminder: "可將活動日期調整至下一屆檔期，或整理本次新品節的願望清單轉化復盤紀錄。",
      doneCount, totalCount, pct
    };
  }

  function computeTop3Actions() {
    const candidates = [];
    const c = state.capsule;
    const tagAudit = analyzeTags();
    const genreInfo = getRecommendedGenreInfo();
    const genreChecked = genreInfo.tags.filter((t) => state.tags.includes(t)).length;
    const genrePct = genreInfo.tags.length ? Math.round((genreChecked / genreInfo.tags.length) * 100) : 0;
    const items = getAllChecklistItems();
    const undoneRequired = items.filter((i) => i.priority === "required" && !state.checklistChecked[i.id]);
    const nf = getNextFestStats();
    const nfUndone = DATA.nextFestChecklist.filter((i) => !state.nextFestChecked[i.id]);
    const launchDays = getLaunchDaysLeft();
    const rem = Math.max(0, state.wishlist.target - state.wishlist.current);
    const reqWeekly = launchDays && launchDays > 0 && rem > 0 ? Math.ceil(rem / (launchDays / 7)) : 0;
    const autoVel = computeAutoVelocity();
    const manualVel = state.wishlist.manualDailyVelocity !== "" ? Number(state.wishlist.manualDailyVelocity) : null;
    const curWeekly = manualVel !== null && !Number.isNaN(manualVel) ? manualVel * 7 : (autoVel !== null ? autoVel * 7 : null);

    // 1. 封面圖未上傳或明顯低對比
    if (!c.dataUrl) {
      candidates.push({
        id: "act-upload-capsule",
        priority: 100,
        tab: "capsule",
        tag: "縮圖可讀性",
        title: "上傳並驗證 Steam 封面圖（231×87 / 120×45 小圖）",
        reason: "還沒上傳封面圖。封面是玩家點擊率的第一道關卡，務必確認縮小後標題與類型依然清楚。"
      });
    } else if (c.contrast < 32 || c.width < 460) {
      candidates.push({
        id: "act-fix-capsule",
        priority: 92,
        tab: "capsule",
        tag: "縮圖可讀性",
        title: "提升封面圖明暗對比與解析度（建議 920×430）",
        reason: `目前解析度 ${c.width}×${c.height}、對比度 ${c.contrast}，在 Steam 深色搜尋列表中可能偏暗或糊成一片。`
      });
    }

    // 2. Next Fest 逼近且有未完成項目
    if (nfUndone.length > 0 && nf.days !== null && nf.days >= -7 && nf.days <= 90) {
      candidates.push({
        id: `act-nf-${nfUndone[0].id}`,
        priority: nf.days <= 30 ? 96 : 86,
        tab: "action",
        tag: "Next Fest",
        title: nfUndone[0].title,
        reason: `距離 Next Fest ${nf.label}，還有 ${nfUndone.length} 項活動前必備項目未完成。`
      });
    }

    // 3. 商店頁必要清單缺口
    if (undoneRequired.length > 0) {
      candidates.push({
        id: `act-cl-${undoneRequired[0].id}`,
        priority: 88,
        tab: "checklist",
        tag: "商店頁清單",
        title: undoneRequired[0].title,
        reason: `商店頁尚有 ${undoneRequired.length} 項「必要」項目未完成，優先補齊能大幅降低審核退件與轉換流失。`
      });
    }

    // 4. 標籤健檢不足 / 前 5 寬泛
    if (tagAudit.broadInTop5.length > 0) {
      candidates.push({
        id: "act-tags-broad",
        priority: 82,
        tab: "tags",
        tag: "標籤健檢",
        title: `將「${tagAudit.broadInTop5.slice(0, 2).join("、")}」移出前 5 核心標籤區`,
        reason: "前 5 個標籤直接影響「更多類似產品」演算法，改放具體子類型與核心玩法更能找到精準買家。"
      });
    } else if (state.tags.length < 15 || (genreInfo.tags.length > 0 && genrePct < 80)) {
      candidates.push({
        id: "act-tags-fill",
        priority: 76,
        tab: "tags",
        tag: "標籤健檢",
        title: genreInfo.tags.length && genrePct < 80
          ? `補齊「${genreInfo.label}」建議標籤（目前 ${genrePct}%）`
          : `補齊 Steam 標籤至 15–20 個（目前 ${state.tags.length} / 20）`,
        reason: "標籤涵蓋越完整，Steam 越容易把遊戲推薦給喜歡同類題材的玩家。"
      });
    }

    // 5. 願望清單每週增速落後
    if (reqWeekly > 0 && (curWeekly === null || curWeekly < reqWeekly)) {
      candidates.push({
        id: "act-wl-pace",
        priority: 79,
        tab: "wishlist",
        tag: "願望清單",
        title: `規劃本週曝光活動，目標衝刺每週 ${formatNum(reqWeekly)} 個願望清單`,
        reason: curWeekly !== null
          ? `依目前紀錄約每週 ${formatNum(Math.round(curWeekly))} 個，低於達標所需速度，建議釋出短影音 GIF 或找同類實況主試玩。`
          : `距離發售目標還差 ${formatNum(rem)} 個，建議開始每週定期記錄成長並安排宣傳節奏。`
      });
    }

    // 6. 還有其他必要商店頁項目可排進本週
    if (undoneRequired.length > 1) {
      candidates.push({
        id: `act-cl-${undoneRequired[1].id}`,
        priority: 65,
        tab: "checklist",
        tag: "商店頁清單",
        title: undoneRequired[1].title,
        reason: "完成第 2 個關鍵商店頁項目，讓頁面完整度再往上推進一階。"
      });
    }

    // 7. 封面圖目測尚未全部勾選
    const capChecksLeft = Object.values(c.checks).filter((v) => !v).length;
    if (c.dataUrl && capChecksLeft > 0) {
      candidates.push({
        id: "act-capsule-eye",
        priority: 62,
        tab: "capsule",
        tag: "縮圖可讀性",
        title: `完成封面圖模糊／灰階與角標遮擋目測（剩 ${capChecksLeft} 項）`,
        reason: "確認在 Steam 特賣標籤覆蓋與搜尋下拉小縮圖下，主視覺與標題依然好辨識。"
      });
    }

    // 保底進階建議，確保永遠能呈現 3 件事
    const fallbacks = [
      {
        id: "act-fb-gif",
        priority: 20,
        tab: "checklist",
        tag: "轉換優化",
        title: "製作 1 支 5–8 秒核心玩法 GIF，同步貼到社群測試點擊反應",
        reason: "商店頁基本功已很穩固！持續用短動態測試哪個賣點最吸睛，能穩定墊高每週願望清單。"
      },
      {
        id: "act-fb-wl-log",
        priority: 15,
        tab: "wishlist",
        tag: "數據追蹤",
        title: "固定每週同一天記錄願望清單總數與行銷事件備註",
        reason: "保留成長紀錄曲線，方便後續復盤哪次貼文或預告真正帶來高品質轉換。"
      },
      {
        id: "act-fb-presskit",
        priority: 10,
        tab: "action",
        tag: "社群預熱",
        title: "整理 10–15 位同類型實況主與媒體名單，備妥 Press Kit",
        reason: "提前建好聯繫名單，在 Demo 或新品節上線前寄送試玩序號會從容許多。"
      }
    ];

    candidates.sort((a, b) => b.priority - a.priority);
    const result = candidates.slice(0, 3);
    for (const fb of fallbacks) {
      if (result.length >= 3) break;
      if (!result.some((r) => r.id === fb.id)) result.push(fb);
    }
    return result;
  }

  function renderActionSheet() {
    const list = document.getElementById("top3ActionsList");
    if (!list) return;

    document.getElementById("sheetGameTitle").textContent = state.gameTitle || "未命名遊戲";
    document.getElementById("sheetDate").textContent = todayStr();

    const capScore = getCapsuleScore();
    const tagScore = analyzeTags().score;
    const items = getAllChecklistItems();
    const doneItems = items.filter((i) => !!state.checklistChecked[i.id]).length;
    const clScore = items.length ? Math.round((doneItems / items.length) * 100) : 0;
    const total = Math.round(capScore * 0.3 + tagScore * 0.3 + clScore * 0.4);
    document.getElementById("sheetOverallScore").textContent = `${total} / 100`;

    // Top 3 Actions
    const actions = computeTop3Actions();
    const done3 = actions.filter((a) => !!state.weeklyActionDone[a.id]).length;
    document.getElementById("top3DoneBadge").textContent = `已完成 ${done3} / 3`;
    document.getElementById("top3DoneBadge").className = `badge mono ${done3 === 3 ? "ok" : ""}`;

    list.innerHTML = actions.map((a, idx) => {
      const done = !!state.weeklyActionDone[a.id];
      return `
        <div class="top3-item prio-${idx + 1} ${done ? "is-done" : ""}">
          <div class="top3-rank">0${idx + 1}</div>
          <div>
            <div class="top3-title-row">
              <label class="top3-check-label">
                <input type="checkbox" data-top3-check="${escapeHtml(a.id)}" ${done ? "checked" : ""} />
                <span class="top3-title-text">${escapeHtml(a.title)}</span>
              </label>
              <span class="badge">${escapeHtml(a.tag)}</span>
            </div>
            <p class="top3-reason">${escapeHtml(a.reason)}</p>
          </div>
          ${a.tab !== "action" ? `<button class="btn btn-secondary btn-sm no-print" type="button" data-top3-jump="${a.tab}">前往處理 →</button>` : `<span class="no-print muted small">在本頁勾選</span>`}
        </div>`;
    }).join("");

    list.querySelectorAll("[data-top3-check]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.weeklyActionDone[cb.dataset.top3Check] = cb.checked;
        saveState();
        renderActionSheet();
      });
    });

    list.querySelectorAll("[data-top3-jump]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.top3Jump));
    });

    // Next Fest Countdown
    if (document.activeElement !== nextFestDateInput) {
      nextFestDateInput.value = state.nextFestDate || "";
    }
    const nf = getNextFestStats();
    const navPill = document.getElementById("navNextFestPill");
    if (navPill) {
      navPill.textContent = nf.days === null ? "Next Fest" : nf.days > 0 ? `NF ${nf.days}d` : (nf.days >= -7 ? "NF 進行中" : "NF 已結束");
    }

    const phaseBadge = document.getElementById("nfPhaseBadge");
    phaseBadge.textContent = nf.phase;
    phaseBadge.className = `badge ${nf.phaseCls}`;

    const bigDays = document.getElementById("nfDaysLeft");
    const unitLabel = document.getElementById("nfWeeksLeftLabel");
    if (nf.days === null) {
      bigDays.textContent = "—";
      unitLabel.textContent = "尚未設定日期";
    } else if (nf.days > 0) {
      bigDays.textContent = formatNum(nf.days);
      unitLabel.textContent = `天後開始（約 ${(nf.days / 7).toFixed(1)} 週）`;
    } else if (nf.days >= -7) {
      bigDays.textContent = "LIVE";
      unitLabel.textContent = "活動進行中！";
    } else {
      bigDays.textContent = `${Math.abs(nf.days)}`;
      unitLabel.textContent = "天前已結束";
    }

    document.getElementById("nfReminderText").textContent = nf.reminder;
    document.getElementById("nfChecklistProgressText").textContent = `${nf.doneCount} / ${nf.totalCount}（${nf.pct}%）`;
    document.getElementById("nfChecklistBar").style.width = `${nf.pct}%`;

    const nfGrid = document.getElementById("nextFestChecklist");
    nfGrid.innerHTML = DATA.nextFestChecklist.map((item) => {
      const done = !!state.nextFestChecked[item.id];
      return `
        <div class="nf-item ${done ? "is-done" : ""}">
          <label>
            <input type="checkbox" data-nf-check="${item.id}" ${done ? "checked" : ""} />
            <span class="nf-item-title">${escapeHtml(item.title)}</span>
          </label>
          <p class="nf-item-tip">${escapeHtml(item.tip)}</p>
        </div>`;
    }).join("");

    nfGrid.querySelectorAll("[data-nf-check]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.nextFestChecked[cb.dataset.nfCheck] = cb.checked;
        saveState();
        renderActionSheet();
      });
    });

    // Snapshot boxes
    const genreInfo = getRecommendedGenreInfo();
    const genreChecked = genreInfo.tags.filter((t) => state.tags.includes(t)).length;
    const genrePct = genreInfo.tags.length ? Math.round((genreChecked / genreInfo.tags.length) * 100) : 0;
    const launchDays = getLaunchDaysLeft();
    const rem = Math.max(0, state.wishlist.target - state.wishlist.current);
    const reqWeekly = launchDays && launchDays > 0 && rem > 0 ? Math.ceil(rem / (launchDays / 7)) : 0;

    document.getElementById("snapCapsule").textContent = state.capsule.dataUrl ? `${capScore} 分` : "未上傳";
    document.getElementById("snapCapsuleSub").textContent = state.capsule.dataUrl ? `${state.capsule.width}×${state.capsule.height} · 對比 ${state.capsule.contrast}` : "建議先上傳測試 231×87";

    document.getElementById("snapTags").textContent = `${tagScore} 分`;
    document.getElementById("snapTagsSub").textContent = genreInfo.tags.length ? `類型建議完成 ${genrePct}%（${state.tags.length}/20）` : `已選 ${state.tags.length} / 20 個標籤`;

    document.getElementById("snapChecklist").textContent = `${clScore} 分`;
    const reqItems = items.filter((i) => i.priority === "required");
    const reqDone = reqItems.filter((i) => !!state.checklistChecked[i.id]).length;
    document.getElementById("snapChecklistSub").textContent = `完成 ${doneItems}/${items.length} · 必要 ${reqDone}/${reqItems.length}`;

    document.getElementById("snapWishlistWeekly").textContent = reqWeekly > 0 ? `${formatNum(reqWeekly)} / 週` : (rem === 0 ? "已達標" : "—");
    document.getElementById("snapWishlistSub").textContent = `目前 ${formatNum(state.wishlist.current)} / 目標 ${formatNum(state.wishlist.target)}`;
  }

  function setBar(id, pct) {
    const el = document.getElementById(id);
    el.style.width = `${pct}%`;
    el.style.background = pct >= 80 ? "var(--ok)" : pct >= 50 ? "var(--accent)" : pct >= 25 ? "var(--warn)" : "var(--bad)";
  }

  // ==================== EXPORT / IMPORT / RESET ====================
  document.getElementById("btnExportReport").addEventListener("click", () => {
    const items = getAllChecklistItems();
    const done = items.filter((i) => !!state.checklistChecked[i.id]);
    const todoReq = items.filter((i) => !state.checklistChecked[i.id] && i.priority === "required");
    const tagAudit = analyzeTags();
    const capScore = getCapsuleScore();
    const clScore = items.length ? Math.round((done.length / items.length) * 100) : 0;
    const total = Math.round(capScore * 0.3 + tagAudit.score * 0.3 + clScore * 0.4);

    const md = [
      `# Steam 商店頁健檢報告：${state.gameTitle || "未命名遊戲"}`,
      `- 產生日期：${todayStr()}`,
      `- 總體健康度：**${total} / 100**`,
      `- 封面圖評分：${capScore} / 100（${state.capsule.dataUrl ? `${state.capsule.width}×${state.capsule.height}` : "尚未上傳"}）`,
      `- Steam 標籤評分：${tagAudit.score} / 100（${state.tags.length} / 20 個）`,
      `  - 前 5 核心標籤：${state.tags.slice(0, 5).join("、") || "無"}`,
      `  - 完整標籤：${state.tags.join(", ") || "無"}`,
      `- 商店頁清單：${done.length} / ${items.length} 完成（${clScore}%）`,
      todoReq.length ? `  - 尚未完成的必要項目：\n${todoReq.map((i) => `    - [ ] ${i.title}`).join("\n")}` : "  - 所有必要項目皆已完成！",
      `- 願望清單進度：**${formatNum(state.wishlist.current)} / ${formatNum(state.wishlist.target)}**（預計發售：${state.wishlist.launchDate || "未設定"}）`,
      `- Steam Next Fest 倒數：${getNextFestStats().label}（活動前必備 ${getNextFestStats().doneCount} / ${getNextFestStats().totalCount} 完成）`
    ].join("\n");

    navigator.clipboard.writeText(md).then(() => {
      showToast("已複製 Markdown 健檢報告到剪貼簿");
    });
  });

  document.getElementById("btnExportJson").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `steam-checkup-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("已匯出 JSON 備份檔案");
  });

  document.getElementById("inputImportJson").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        state = Object.assign(defaultState(), imported);
        saveState();
        initUI();
        showToast("已成功匯入備份資料");
      } catch {
        showToast("JSON 格式錯誤，無法匯入");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.getElementById("btnResetData").addEventListener("click", () => {
    if (confirm("確定要重設回預設範例狀態嗎？（建議先匯出備份）")) {
      localStorage.removeItem(STORAGE_KEY);
      state = defaultState();
      initUI();
      showToast("已重設為預設範例狀態");
    }
  });

  // ==================== INIT ====================
  function initUI() {
    gameTitleInput.value = state.gameTitle;
    document.querySelectorAll("[data-capsule-check]").forEach((cb) => {
      cb.checked = !!state.capsule.checks[cb.dataset.capsuleCheck];
    });
    renderCapsule();
    renderTags();
    renderChecklist();
    renderWishlist();
    updateOverallSummary();
    switchTab(state.activeTab || "capsule");
  }

  initUI();
})();
