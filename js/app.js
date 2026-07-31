/* =====================================================================
   順順羊生日網站  主程式 APP
   內容都在 config.js，這裡負責流程控制，一般不用改。
   ===================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "shunshun-birthday-progress";

  /* ---------- 進度狀態 ---------- */
  const state = load() || {
    loggedIn: false,
    page2Solved: [],   // 已解開的第二頁 index
    qrPassed: false,   // 是否通過 QR CODE 密碼
    page4Solved: [],   // 已解鎖的第四頁 index
    page4ChainDone: false, // 是否完成「彩券接龍」環節
    page5Passed: false // 是否通過 4 位數密碼
  };

  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
    catch (e) { return null; }
  }

  /* ---------- DOM 快取 ---------- */
  const $ = (sel) => document.querySelector(sel);
  const pages = {
    1: $("#page1"), 2: $("#page2"), 4: $("#page4"), 6: $("#page6")
  };

  function showPage(n) {
    if (!canAccess(n)) {
      openModal(`
        <div class="big-emoji">🔒🐑</div>
        <h3>這一頁還沒解鎖</h3>
        <p>${lockedMessage(n)}</p>
      `);
      return;
    }
    Object.values(pages).forEach((p) => p.classList.remove("active"));
    pages[n].classList.add("active");
    currentPage = n;
    updateNav();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- 頁面導覽（固定在頁面四角 + 底部頁籤） ----------
     跳至第?頁（左上）/ 回首頁（右上）/ 上一頁（左下）/ 下一頁（右下）/ 頁籤（底部中央） */
  let currentPage = 1;
  // 實際頁面 id 的邏輯順序（顯示為第 1~4 頁）
  const pageOrder = [1, 2, 4, 6];

  // 是否可以進入某一頁（需先完成前面的頁面）
  function canAccess(actual) {
    switch (actual) {
      case 1: return true;
      case 2: return state.loggedIn;                                        // 第一頁完成
      case 4: return state.loggedIn && state.qrPassed;                      // 第二頁完成
      case 6: return state.loggedIn && state.qrPassed && state.page5Passed; // 第三頁完成
      default: return true;
    }
  }

  // 被鎖住時要顯示的提示文字
  function lockedMessage(actual) {
    if (!state.loggedIn) return "請先完成第 1 頁（登入）才能前往喔～ 🐑";
    if (actual === 4 && !state.qrPassed) return "請先完成第 2 頁（解謎 12 題 + 2x2翻牌 密碼）才能前往喔～ 🧩";
    if (actual === 6 && !state.page5Passed) return "請先完成第 3 頁（解鎖 12 塊拼圖 + 4 位數密碼）才能前往喔～ 🎁";
    return "這一頁還沒解鎖喔～";
  }

  function buildNav() {
    const nav = document.createElement("div");
    nav.className = "site-nav";
    nav.innerHTML = `
      <div class="nav-corner nav-tl">
        <span>跳至</span>
        <select class="nav-select" id="navSelect"></select>
      </div>
      <button class="btn nav-btn nav-corner nav-tr" id="navHome">🏠 回首頁</button>
      <button class="btn nav-btn nav-corner nav-bl" id="navPrev">← 上一頁</button>
      <button class="btn nav-btn nav-corner nav-br" id="navNext">下一頁 →</button>
      <div class="nav-tabs nav-corner nav-bc" id="navTabs"></div>
    `;
    document.body.appendChild(nav);

    // 跳至第?頁 下拉選單
    const select = nav.querySelector("#navSelect");
    pageOrder.forEach((p, i) => {
      const opt = document.createElement("option");
      opt.value = String(p);
      opt.textContent = `第 ${i + 1} 頁`;
      select.appendChild(opt);
    });
    select.addEventListener("change", () => showPage(Number(select.value)));

    // 回首頁 / 上一頁 / 下一頁
    nav.querySelector("#navHome").addEventListener("click", () => showPage(1));
    nav.querySelector("#navPrev").addEventListener("click", () => {
      const pv = pageOrder[pageOrder.indexOf(currentPage) - 1];
      if (pv) showPage(pv);
    });
    nav.querySelector("#navNext").addEventListener("click", () => {
      const nx = pageOrder[pageOrder.indexOf(currentPage) + 1];
      if (nx) showPage(nx);
    });

    // 頁籤
    const tabs = nav.querySelector("#navTabs");
    pageOrder.forEach((p, i) => {
      const tab = document.createElement("button");
      tab.className = "nav-tab";
      tab.dataset.page = String(p);
      tab.textContent = String(i + 1);
      tab.addEventListener("click", () => showPage(p));
      tabs.appendChild(tab);
    });

    updateNav();
  }

  function updateNav() {
    const idx = pageOrder.indexOf(currentPage);
    const select = $("#navSelect");
    if (select) {
      select.value = String(currentPage);
      select.querySelectorAll("option").forEach((o) => {
        o.disabled = !canAccess(Number(o.value));
      });
    }
    const prev = $("#navPrev");
    const next = $("#navNext");
    if (prev) prev.disabled = idx <= 0;
    if (next) {
      const nx = pageOrder[idx + 1];
      next.disabled = !nx || !canAccess(nx);
    }
    document.querySelectorAll("#navTabs .nav-tab").forEach((t) => {
      const p = Number(t.dataset.page);
      t.classList.toggle("current", p === currentPage);
      t.classList.toggle("locked", !canAccess(p));
    });
  }

  const norm = (s) => String(s == null ? "" : s).trim().toLowerCase();

  /* ================= 彈跳視窗 Modal ================= */
  const overlay = $("#modalOverlay");
  const modalContent = $("#modalContent");
  const modalClose = $("#modalClose");
  const modalBox = $("#modal");

  function openModal(html, { closable = true, theme = "" } = {}) {
    modalContent.innerHTML = html;
    modalClose.style.display = closable ? "block" : "none";
    modalBox.className = "modal" + (theme ? " " + theme : "");
    overlay.classList.add("open");
  }
  function closeModal() { overlay.classList.remove("open"); }

  modalClose.addEventListener("click", closeModal);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeModal();
  });

  /* ================= 圖片放大燈箱 Lightbox ================= */
  const imgLightbox = $("#imgLightbox");
  const imgLightboxPic = $("#imgLightboxPic");
  const imgLightboxDownload = $("#imgLightboxDownload");
  const imgLightboxClose = $("#imgLightboxClose");
  let currentLightboxSrc = "";

  function openImageLightbox(src, alt) {
    if (!imgLightbox) return;
    currentLightboxSrc = src;
    imgLightboxPic.src = src;
    imgLightboxPic.alt = alt || "";
    imgLightbox.classList.add("open");
  }
  function closeImageLightbox() { if (imgLightbox) imgLightbox.classList.remove("open"); }

  // 直接觸發「另存新檔」下載（絕不跳頁）
  function downloadCurrentImage() {
    const src = currentLightboxSrc;
    if (!src) return;
    const fname = decodeURIComponent(String(src).split("/").pop() || "image.png");

    const downloadFromHref = (href) => {
      const a = document.createElement("a");
      a.href = href;
      a.download = fname;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    const downloadFromBlob = (blob) => {
      const url = URL.createObjectURL(blob);
      downloadFromHref(url);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    };

    // 方法 1（最可靠、file:// 也可用）：使用內嵌的 base64 data URL
    // data: URL 會遵守 download 屬性 → 直接另存，不會跳到圖片黑畫面
    const dataUrl = (typeof IMAGE_DATA_URLS !== "undefined") && IMAGE_DATA_URLS[src];
    if (dataUrl) { downloadFromHref(dataUrl); return; }

    // 方法 2：把已載入圖片畫到 canvas 轉檔（http/https 同源時可用）
    try {
      const img = imgLightboxPic;
      if (img && img.naturalWidth) {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext("2d").drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) downloadFromBlob(blob);
          else tryFetch();
        }, "image/png");
        return;
      }
    } catch (e) { /* 落到方法 3 */ }

    // 方法 3：fetch 取得 blob（http/https）
    function tryFetch() {
      fetch(src).then((r) => r.blob()).then(downloadFromBlob)
        .catch(() => alert("此圖片無法自動下載，請在圖片上按右鍵選「另存圖片」。"));
    }
    tryFetch();
  }

  if (imgLightboxDownload) imgLightboxDownload.addEventListener("click", (e) => {
    e.preventDefault();
    downloadCurrentImage();
  });
  if (imgLightboxClose) imgLightboxClose.addEventListener("click", closeImageLightbox);
  if (imgLightbox) imgLightbox.addEventListener("click", (e) => {
    // 點背景（非圖片、非下載鈕）才關閉
    if (e.target === imgLightbox || e.target === imgLightbox.querySelector(".img-lightbox-inner")) {
      closeImageLightbox();
    }
  });
  // 任何有 .zoomable 的圖片，點擊即可放大
  document.addEventListener("click", (e) => {
    const img = e.target && e.target.closest ? e.target.closest("img.zoomable") : null;
    if (img) openImageLightbox(img.getAttribute("src"), img.alt);
  });

  /* ================= 第一頁：登入 ================= */
  const loginInput = $("#loginInput");
  const loginBtn = $("#loginBtn");
  const loginError = $("#loginError");

  function doLogin() {
    if (norm(loginInput.value) === norm(CONFIG.loginPassword)) {
      state.loggedIn = true;
      save();
      loginError.textContent = "";
      goToNextAfterLogin();
    } else {
      loginError.textContent = "密碼不對喔，再想想～ 🐑";
      loginInput.value = "";
      loginInput.focus();
    }
  }
  loginBtn.addEventListener("click", doLogin);
  loginInput.addEventListener("keydown", (e) => { if (e.key === "Enter") doLogin(); });

  function goToNextAfterLogin() {
    // 登入後帶到「第一個還沒完成」的頁面（依關卡先後順序判斷，
    // 才不會因為進度資料不一致而跳到被鎖住的頁、跳出「還沒解鎖」）
    if (!state.qrPassed)            { showPage(2); }   // 還沒過第 2 頁
    else if (!state.page5Passed)    { showPage(4); }   // 已過第 2 頁，還沒過第 3 頁
    else                            { showPage(6); }   // 全部完成
  }

  /* ================= 第二頁：12 塊拼圖問題 ================= */
  const page2Grid = $("#page2Grid");
  const p2Progress = $("#p2Progress");

  const p2NextBtn = $("#p2NextBtn");
  if (p2NextBtn) p2NextBtn.addEventListener("click", openPage3Popup);

  function tileStyle(image) {
    return image ? `style="background-image:url('${image}')"` : "";
  }

  // 依「拼圖塊編號(1~12)」回傳季節主題色 class
  // 第 2,3,4 塊→春　第 5,6,7 塊→夏　第 8,9,10 塊→秋　第 11,12,1 塊→冬
  function seasonClass(pieceNo) {
    if ([2, 3, 4].includes(pieceNo)) return "spring";
    if ([5, 6, 7].includes(pieceNo)) return "summer";
    if ([8, 9, 10].includes(pieceNo)) return "autumn";
    return "winter"; // 11, 12, 1
  }

  function renderPage2() {
    page2Grid.innerHTML = "";
    CONFIG.page2Puzzles.forEach((pz, i) => {
      const solved = state.page2Solved.includes(i);
      const showPiece = solved && pz.pieceImage;   // 解開後顯示拼圖片
      const tile = document.createElement("div");
      const season = seasonClass(i + 1);
      tile.className = "tile" + (pz.image ? "" : " no-img " + season) + (solved ? " solved" : "") + (showPiece ? " piece" : "");
      tile.setAttribute(pz.image ? "data-img" : "data-noimg", "1");
      if (showPiece) {
        tile.style.backgroundImage = `url('${pz.pieceImage}')`;
      } else if (pz.image) {
        tile.style.backgroundImage = `url('${pz.image}')`;
      }
      tile.innerHTML = `<span class="tile-badge">${pz.title || (i + 1)}</span>` +
                       (pz.image || showPiece ? "" : `<span>${i + 1}</span>`);
      tile.addEventListener("click", () => {
        // 已解開的格子：直接看藏拼圖地點，不再播戳戳樂動畫
        if (state.page2Solved.includes(i)) { openPage2Question(i); return; }
        pokeTileThenOpen(tile, i);
      });
      page2Grid.appendChild(tile);
    });
    updateP2Progress();
  }

  // 戳戳樂：點到 → 明顯高亮 + 載入中 → 戳破開洞動畫 → 顯示謎題
  function pokeTileThenOpen(tile, i) {
    if (tile.classList.contains("poking") || tile.classList.contains("poked")) return;

    // 1) 明顯「點到」效果 + 載入中（等待）動畫
    tile.classList.add("poking");
    const loader = document.createElement("div");
    loader.className = "poke-loader";
    loader.innerHTML = '<div class="poke-spinner"></div><div class="poke-loader-text">戳戳中…</div>';
    tile.appendChild(loader);

    // 2) 稍等一下 → 戳破開洞動畫
    setTimeout(() => {
      loader.remove();
      tile.classList.remove("poking");
      tile.classList.add("poked");

      const burst = document.createElement("div");
      burst.className = "poke-burst";
      burst.innerHTML =
        '<span class="poke-shard s1"></span><span class="poke-shard s2"></span>' +
        '<span class="poke-shard s3"></span><span class="poke-shard s4"></span>' +
        '<span class="poke-hole"></span>';
      tile.appendChild(burst);

      // 3) 開洞後 → 顯示謎題，並把格子還原（若答對會 re-render 顯示拼圖片）
      setTimeout(() => {
        openPage2Question(i);
        tile.classList.remove("poked");
        burst.remove();
      }, 560);
    }, 720);
  }

  function updateP2Progress() {
    p2Progress.textContent = `已解開 ${state.page2Solved.length} / 12`;
    const nextBtn = $("#p2NextBtn");
    if (nextBtn) nextBtn.style.display = state.page2Solved.length >= 12 ? "inline-block" : "none";
  }

  function openPage2Question(i) {
    const pz = CONFIG.page2Puzzles[i];
    if (state.page2Solved.includes(i)) {
      // 已解開，再看一次藏拼圖地點
      openModal(`
        <div class="big-emoji">✅🐑</div>
        <h3>第 ${i + 1} 題（已解開）</h3>
        <div class="location-box">${pz.locationHint}</div>
        ${pz.locationImage ? `<div class="zoom-pic-wrap"><img class="modal-pic zoomable" src="${pz.locationImage}" alt="禮物盒擺放位置" /><div class="zoom-hint">👆 點我！可點開圖片放大 / 下載</div></div>` : ""}
        <p>進行去公司找拼圖囉！</p>
      `);
      return;
    }
    openModal(`
      <div class="big-emoji">🧩</div>
      <h3>第 ${i + 1} 題</h3>
      <p>先點下面的連結，看資料夾裡的東西和提示，再回答問題喔！</p>
      ${pz.link ? `<div class="btn-row"><a class="btn secondary" href="${pz.link}" target="_blank" rel="noopener">🔗 打開題目資料夾</a></div>` : ""}
      <div class="q-text">${pz.question}</div>
      <div class="kahoot-grid" id="p2Options">
        <button class="kahoot-btn k-red"    data-idx="0"><span class="k-symbol">▲</span><span class="k-text">${pz.options[0]}</span></button>
        <button class="kahoot-btn k-blue"   data-idx="1"><span class="k-symbol">◆</span><span class="k-text">${pz.options[1]}</span></button>
        <button class="kahoot-btn k-yellow" data-idx="2"><span class="k-symbol">●</span><span class="k-text">${pz.options[2]}</span></button>
        <button class="kahoot-btn k-green"  data-idx="3"><span class="k-symbol">■</span><span class="k-text">${pz.options[3]}</span></button>
      </div>
      <p class="error-msg" id="p2Err"></p>
    `);
    const err = $("#p2Err");
    const choose = (idx) => {
      if (idx === pz.correctIndex) {
        if (!state.page2Solved.includes(i)) state.page2Solved.push(i);
        save();
        renderPage2();
        openModal(`
          <div class="big-emoji">🎉🐑</div>
          <h3>答對了！</h3>
          <p>已告訴 MENTOR ➜ 實體拼圖藏在：</p>
          <div class="location-box">${pz.locationHint}</div>
          ${pz.locationImage ? `<div class="zoom-pic-wrap"><img class="modal-pic zoomable" src="${pz.locationImage}" alt="禮物盒擺放位置" /><div class="zoom-hint">👆 點我！可點開圖片放大 / 下載</div></div>` : ""}
          <p>進行去公司找拼圖囉！</p>
          <button class="btn" id="p2Continue">繼續</button>
        `);
        $("#p2Continue").addEventListener("click", () => {
          closeModal();
          if (state.page2Solved.length >= 12) openPage3Popup();
        });
      } else {
        err.textContent = "答案不對喔，再想想～";
      }
    };
    $("#p2Options").querySelectorAll(".kahoot-btn").forEach((btn) => {
      btn.addEventListener("click", () => choose(Number(btn.dataset.idx)));
    });
  }

  /* ================= 第三頁（彈跳視窗）：QR CODE 密碼 ================= */
  function openPage3Popup() {
    // 已解開過：再次點開只顯示已解開與密碼
    if (state.qrPassed) {
      openModal(`
        <div class="big-emoji">✅🔑</div>
        <h3>已解開</h3>
        <p>此處密碼為：</p>
        <div class="location-box">「${CONFIG.qrCodePassword}」</div>
        <div class="btn-row"><button class="btn" id="qrGoNext">前往下一頁 ➜</button></div>
      `);
      $("#qrGoNext").addEventListener("click", () => { closeModal(); showPage(4); });
      return;
    }
    openModal(`
      <div class="big-emoji">🎊🧩</div>
      <h3>恭喜解開 12 題！</h3>
      <p>進行去公司找拼圖囉！</p>
      <div class="field">
        <p>接下來請拿出實體拼圖，將12片拼圖翻到背面<br>
           每次翻開2片，找到相同圖案即可配對消除<br>
           全部消除後，底板上會出現4位數通關碼<br>
           請將通關碼輸入下方：</p>
        <input type="text" id="qrInput" placeholder="驗證通關碼" autocomplete="off" />
        <p class="error-msg" id="qrErr"></p>
        <button class="btn" id="qrSubmit">確認</button>
      </div>
    `);
    const qrInput = $("#qrInput");
    const qrErr = $("#qrErr");
    const submit = () => {
      if (norm(qrInput.value) === norm(CONFIG.qrCodePassword)) {
        state.qrPassed = true;
        save();
        closeModal();
        showPage(4);
      } else {
        qrErr.textContent = "密碼不對喔，再找找動畫最後的密碼～";
        qrInput.value = "";
        qrInput.focus();
      }
    };
    $("#qrSubmit").addEventListener("click", submit);
    qrInput.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    qrInput.focus();
  }

  /* ================= 第四頁：12 塊編號 + 線上禮物 ================= */
  const page4Grid = $("#page4Grid");
  const p4Progress = $("#p4Progress");

  const p4NextBtn = $("#p4NextBtn");
  if (p4NextBtn) p4NextBtn.addEventListener("click", openPage5Popup);

  const p4ChainBtn = $("#p4ChainBtn");
  if (p4ChainBtn) p4ChainBtn.addEventListener("click", toggleChainReview);

  function renderPage4() {
    page4Grid.innerHTML = "";
    const allSolved = state.page4Solved.length >= 12;
    const chaining = allSolved && !state.page4ChainDone;   // 12 個都解開，但接龍還沒完成
    const chainDone = allSolved && state.page4ChainDone;   // 接龍完成
    const reviewing = chainDone && chainReview;            // 「點我查看」→ 回到已接龍完的畫面
    const showOps = chainDone && !reviewing;               // 一般完成狀態才顯示運算符號

    // 進入接龍模式時，先清空接龍暫存（避免上一輪（或重置後）殘留的狀態，
    // 讓上面的牌卡誤顯示為「已移到下面」）
    if (chaining) { chainPlaced = {}; tilePlaced = {}; }

    const makeTile = (i) => {
      const pz = CONFIG.page4Puzzles[i];
      const solved = state.page4Solved.includes(i);
      const showNumber = solved && pz.numberImage;   // 解開後顯示數字圖片
      // 接龍時已被移到下面，或「查看」模式：上面留下空位（顯示對應的字）
      const placed = reviewing || (chaining && tilePlaced[i] !== undefined);
      const tile = document.createElement("div");
      tile.className = "tile" + (pz.image ? "" : " no-img") + (solved ? " solved" : "") +
                       (showNumber ? " piece" : "") +
                       (chaining ? " chain-draggable" : "") +
                       (placed ? " chain-emptied" : "");
      if (placed) {
        tile.style.backgroundImage = "none";
      } else if (showNumber) {
        tile.style.backgroundImage = `url('${pz.numberImage}')`;   // 解開後：數字圖片
      } else if (pz.image) {
        tile.style.backgroundImage = `url('${pz.image}')`;          // 還沒解開：實體拼圖照片
      }
      tile.innerHTML = `<span class="tile-badge">${i + 1}</span>` +
                       (placed ? `<span class="chain-moved">${CHAIN_MOVED_LABELS[i]}</span>`
                               : (pz.image || showNumber ? "" : `<span>?</span>`));
      if (chaining && !placed) {
        tile.dataset.tileIndex = String(i);
        tile.addEventListener("pointerdown", (e) => startTileDrag(e, tile, i, Number(pz.correctNumber)));
      } else if (!chaining && !reviewing) {
        tile.addEventListener("click", () => openPage4Tile(i));
      }
      return tile;
    };

    const addOpRow = (symbols) => {
      (symbols || []).forEach((sym) => {
        const cell = document.createElement("div");
        cell.className = "op-cell";
        cell.textContent = sym;
        page4Grid.appendChild(cell);
      });
    };

    const ops = CONFIG.page4Operators || {};
    // 第 1 排（0~3）
    for (let i = 0; i < 4; i++) page4Grid.appendChild(makeTile(i));
    if (showOps) addOpRow(ops.rowAB);        // 接龍完成後才顯示第1、2排之間的符號
    // 第 2 排（4~7）
    for (let i = 4; i < 8; i++) page4Grid.appendChild(makeTile(i));
    if (showOps) addOpRow(ops.rowBC);        // 接龍完成後才顯示第2、3排之間的符號
    // 第 3 排（8~11）
    for (let i = 8; i < 12; i++) page4Grid.appendChild(makeTile(i));

    renderChainZone(chaining, reviewing);
    updateP4Progress();
  }

  /* ---------- 彩券接龍：由小到大排列 ---------- */
  let chainPlaced = {};   // slotPos -> tileIndex
  let tilePlaced  = {};   // tileIndex -> slotPos
  let chainReview = false; // 是否處於「查看已接龍完成」的檢視模式

  // 牌卡被移到下面後，上面留下空位要顯示的字（第 1~12 塊）
  const CHAIN_MOVED_LABELS = ["羊", "毛", "MEN", "TOR", "生", "日", "快", "樂", "月(天)", "月(天)", "幸(開)", "福(心)"];

  function chainSorted() {
    return CONFIG.page4Puzzles.map((p) => Number(p.correctNumber)).sort((a, b) => a - b);
  }

  function renderChainZone(chaining, reviewing) {
    const zone = $("#p4ChainZone");
    if (!zone) return;
    if (!chaining && !reviewing) { zone.style.display = "none"; zone.classList.remove("chain-success"); return; }
    zone.style.display = "block";
    const cfg = CONFIG.page4Chain || {};
    $("#chainTitle").textContent = cfg.title || "🎟️ 彩券接龍 ・ 由小到大排列";
    $("#chainDesc").textContent = reviewing
      ? "（已完成）數字已由小到大排好囉！"
      : (cfg.desc || "把上面解開的 12 個數字，用拖曳的方式由小到大排進下面的彩券接龍區！");

    const slotsEl = $("#chainSlots");
    slotsEl.innerHTML = "";
    const sorted = chainSorted();
    if (chaining) { chainPlaced = {}; tilePlaced = {}; }
    sorted.forEach((val, pos) => {
      const slot = document.createElement("div");
      slot.className = "chain-slot";
      slot.dataset.expect = String(val);
      slot.dataset.pos = String(pos);
      if (reviewing) {
        // 檢視模式：直接把排好的數字填進去（綠框）
        const pz = CONFIG.page4Puzzles.find((p) => Number(p.correctNumber) === val);
        slot.classList.add("filled", "correct");
        slot.innerHTML = (pz && pz.numberImage)
          ? `<img src="${pz.numberImage}" alt="${val}" />`
          : `<span class="chain-num">${val}</span>`;
      } else {
        slot.innerHTML = `<span class="chain-slot-idx">${pos + 1}</span>`;
      }
      slotsEl.appendChild(slot);
    });
    const cp = $("#chainProgress");
    if (cp) cp.textContent = reviewing ? "已排好 12 / 12" : `已排好 ${Object.keys(chainPlaced).length} / 12`;

    // 「點我查看」回到此頁時，也顯示順向球圖片
    const pic = $("#chainReviewPicWrap");
    if (pic) pic.style.display = reviewing ? "block" : "none";
  }

  function updateChainProgress() {
    const el = $("#chainProgress");
    if (el) el.textContent = `已排好 ${Object.keys(chainPlaced).length} / 12`;
  }

  function shakeEl(el) {
    el.classList.remove("chain-shake");
    void el.offsetWidth; // 重新觸發動畫
    el.classList.add("chain-shake");
    setTimeout(() => el.classList.remove("chain-shake"), 500);
  }

  function slotUnder(x, y) {
    const slots = document.querySelectorAll("#chainSlots .chain-slot");
    for (const s of slots) {
      const r = s.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return s;
    }
    return null;
  }

  function highlightSlotUnder(x, y) {
    document.querySelectorAll("#chainSlots .chain-slot.drag-over")
      .forEach((s) => s.classList.remove("drag-over"));
    const s = slotUnder(x, y);
    if (s && !s.classList.contains("filled")) s.classList.add("drag-over");
  }

  function startTileDrag(e, tileEl, tileIndex, value) {
    if (tileEl.dataset.placed === "1") return;
    e.preventDefault();
    const rect = tileEl.getBoundingClientRect();
    const ghost = tileEl.cloneNode(true);
    ghost.className = "chain-ghost";
    ghost.style.width = rect.width + "px";
    ghost.style.height = rect.height + "px";
    ghost.style.left = rect.left + "px";
    ghost.style.top = rect.top + "px";
    ghost.style.backgroundImage = tileEl.style.backgroundImage;
    document.body.appendChild(ghost);
    tileEl.classList.add("chain-dragging");
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;

    const move = (ev) => {
      ghost.style.left = (ev.clientX - offsetX) + "px";
      ghost.style.top = (ev.clientY - offsetY) + "px";
      highlightSlotUnder(ev.clientX, ev.clientY);
    };
    const up = (ev) => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      ghost.remove();
      tileEl.classList.remove("chain-dragging");
      document.querySelectorAll("#chainSlots .chain-slot.drag-over")
        .forEach((s) => s.classList.remove("drag-over"));
      const slot = slotUnder(ev.clientX, ev.clientY);
      tryPlace(slot, tileIndex, value, tileEl);
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
  }

  function tryPlace(slot, tileIndex, value, tileEl) {
    if (!slot) return;                                  // 放到空白處，取消
    if (slot.classList.contains("filled")) { shakeEl(slot); return; }
    const expect = Number(slot.dataset.expect);
    if (value !== expect) { shakeEl(slot); return; }    // 錯誤位置：輕微搖動

    // 正確位置：綠色框，把數字放進格子
    const pz = CONFIG.page4Puzzles[tileIndex];
    const pos = Number(slot.dataset.pos);
    slot.classList.add("filled", "correct");
    slot.innerHTML = pz.numberImage
      ? `<img src="${pz.numberImage}" alt="${value}" />`
      : `<span class="chain-num">${value}</span>`;
    chainPlaced[pos] = tileIndex;
    tilePlaced[tileIndex] = pos;

    // 把上面對應的牌卡清空（表示已移到下面）
    tileEl.dataset.placed = "1";
    tileEl.classList.remove("chain-draggable");
    tileEl.classList.add("chain-emptied");
    tileEl.style.backgroundImage = "none";
    tileEl.innerHTML = `<span class="tile-badge">${tileIndex + 1}</span><span class="chain-moved">${CHAIN_MOVED_LABELS[tileIndex]}</span>`;

    updateChainProgress();
    if (Object.keys(chainPlaced).length >= 12) chainComplete();
  }

  function chainComplete() {
    state.page4ChainDone = true;
    save();
    // 立刻切換成「完成狀態」：顯示運算符號 + 兩個按鈕
    // （即使用 X 關閉下面的成功彈窗，按鈕也一定會在，不會卡住）
    renderPage4();
    openChainDonePopup();
  }

  // 彩券接龍完成的彈窗（可重複開啟，像「繼續➜輸入 QR CODE / 4 位數密碼」那樣）
  function openChainDonePopup() {
    const order = chainSorted().join(" ・ ");
    openModal(`
      <div class="big-emoji bounce">🎉🎟️</div>
      <h3>彩券接龍成功！</h3>
      <div class="zoom-pic-wrap">
        <img class="modal-pic zoomable" src="images/順向球.png" alt="順向球" />
        <div class="zoom-hint">👆 點我！可點開圖片放大 / 下載</div>
      </div>
      <p>數字已由小到大排好，接下來出現「加減乘除」符號囉！</p>
      <div class="location-box">${order}</div>
      <div class="btn-row"><button class="btn" id="chainNext">看算式符號 ➜</button></div>
    `);
    $("#chainNext").addEventListener("click", () => {
      closeModal();
      chainReview = false;
      renderPage4();  // page4ChainDone 為 true，重新繪製並顯示運算符號
      pages[4].scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // 「彩券接龍（已完成，點我查看）」：切換回「已接龍完成」的畫面 ↔ 「算式符號」畫面
  function toggleChainReview() {
    if (!(state.page4Solved.length >= 12 && state.page4ChainDone)) return;
    chainReview = !chainReview;
    renderPage4();
    pages[4].scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function updateP4Progress() {
    p4Progress.textContent = `已解鎖 ${state.page4Solved.length} / 12`;
    const nextBtn = $("#p4NextBtn");
    const chainBtn = $("#p4ChainBtn");
    const chainOk = state.page4Solved.length >= 12 && state.page4ChainDone;
    // 接龍完成後，提供一個可切換「查看已接龍完成畫面」的按鈕（不會消失）
    if (chainBtn) {
      chainBtn.style.display = chainOk ? "inline-block" : "none";
      chainBtn.textContent = chainReview ? "↩ 返回算式符號" : "🎟️ 彩券接龍（已完成，點我查看）";
    }
    // 要 12 個都解鎖「且」完成彩券接龍，才顯示前往 4 位數密碼的按鈕
    if (nextBtn) nextBtn.style.display = chainOk ? "inline-block" : "none";
  }

  function openPage4Tile(i) {
    const pz = CONFIG.page4Puzzles[i];
    if (state.page4Solved.includes(i)) {
      // 已解開：顯示數字圖片（不生連結）
      openModal(`
        <div class="big-emoji">✅🔢</div>
        <h3>第 ${i + 1} 塊（已解開）</h3>
        ${pz.numberImage ? `<img class="modal-pic" src="${pz.numberImage}" alt="數字" />` : ""}
      `);
      return;
    }
    openModal(`
      <div class="big-emoji">🔢🧩</div>
      <h3>第 ${i + 1} 塊</h3>
      <p>請輸入實體拼圖上的「對應編號」：</p>
      <div class="field">
        <input type="text" id="p4Answer" placeholder="輸入編號" autocomplete="off" inputmode="numeric" />
        <p class="error-msg" id="p4Err"></p>
        <button class="btn" id="p4Submit">確認</button>
      </div>
    `);
    const answerInput = $("#p4Answer");
    const err = $("#p4Err");
    const submit = () => {
      if (norm(answerInput.value) === norm(pz.correctNumber)) {
        if (!state.page4Solved.includes(i)) state.page4Solved.push(i);
        save();
        renderPage4();
        // 編號正確：顯示數字圖片（不生連結）
        openModal(`
          <div class="big-emoji">🎉🔢</div>
          <h3>編號正確！</h3>
          ${pz.numberImage ? `<img class="modal-pic" src="${pz.numberImage}" alt="數字" />` : ""}
          <div class="btn-row"><button class="btn" id="p4Continue">繼續</button></div>
        `);
        $("#p4Continue").addEventListener("click", () => {
          closeModal();
          // 12 個都解開後，先進入「彩券接龍」環節（不直接跳 4 位數密碼）
          if (state.page4Solved.length >= 12) {
            const zone = $("#p4ChainZone");
            if (zone) zone.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
        // 按 ENTER 也可以「繼續」
        // 注意：不要 focus() 這顆按鈕，否則「答對那次 ENTER」放開時會自動觸發點擊，
        //       導致此彈窗一出現就馬上被關掉。
        const p4ContinueBtn = $("#p4Continue");
        const readyAt = Date.now() + 400; // 這段時間內忽略 ENTER，避免答對那次按鍵誤觸繼續
        const onEnterContinue = (ev) => {
          if (ev.key !== "Enter") return;
          // 彈窗已關閉（按鈕不在畫面上）就移除監聽
          if (!p4ContinueBtn || !document.body.contains(p4ContinueBtn)) {
            document.removeEventListener("keydown", onEnterContinue);
            return;
          }
          if (Date.now() < readyAt) return; // 太快（同一次按鍵），忽略
          ev.preventDefault();
          document.removeEventListener("keydown", onEnterContinue);
          p4ContinueBtn.click();
        };
        document.addEventListener("keydown", onEnterContinue);
      } else {
        err.textContent = "編號不對喔，對照一下實體拼圖～";
        answerInput.value = "";
        answerInput.focus();
      }
    };
    $("#p4Submit").addEventListener("click", submit);
    answerInput.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    answerInput.focus();
  }

  /* ================= 第五頁（彈跳視窗）：4 位數密碼題 ================= */
  function openPage5Popup() {
    // 已解開過：再次點開只顯示已解開與密碼
    if (state.page5Passed) {
      openModal(`
        <div class="big-emoji">✅🔑</div>
        <h3>已解開</h3>
        <p>此處密碼為：</p>
        <div class="location-box">「${CONFIG.page5Password}」</div>
        <div class="btn-row"><button class="btn" id="p5GoNext">前往下一頁 ➜</button></div>
      `);
      $("#p5GoNext").addEventListener("click", () => { closeModal(); showPage(6); });
      return;
    }
    const hintBtns = CONFIG.page5MathHints.map((h, idx) =>
      `<button class="btn secondary" data-hint="${idx}">${h.buttonLabel}</button>`
    ).join("");

    openModal(`
      <div class="big-emoji">🔓🧮</div>
      <h3>恭喜解鎖 12 個拼圖！</h3>
      <p>因為你以前是數學家教，所以特別出了 4 位數密碼題 😆</p>
      <div class="btn-row">${hintBtns}</div>
      <div class="field">
        <input type="text" id="p5Answer" placeholder="輸入 4 位數密碼" autocomplete="off" inputmode="numeric" maxlength="8" />
        <p class="error-msg" id="p5Err"></p>
        <button class="btn" id="p5Submit">確認密碼</button>
      </div>
    `, { closable: false });

    // 綁定提示按鈕
    modalContent.querySelectorAll("[data-hint]").forEach((btn) => {
      btn.addEventListener("click", () => {
        showLotteryHint(Number(btn.dataset.hint));
      });
    });

    const answerInput = $("#p5Answer");
    const err = $("#p5Err");
    const submit = () => {
      if (norm(answerInput.value) === norm(CONFIG.page5Password)) {
        state.page5Passed = true;
        save();
        closeModal();
        showPage(6);
      } else {
        err.textContent = "密碼不對喔，用 4 個提示算算看～";
        answerInput.value = "";
        answerInput.focus();
      }
    };
    $("#p5Submit").addEventListener("click", submit);
    answerInput.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
  }

  // 顯示一個提示畫面，關閉後回到指定畫面
  function showHintThenBack(title, bodyHtml, backFn) {
    openModal(`
      <div class="big-emoji">💡</div>
      <h3>${title}</h3>
      ${bodyHtml}
      <button class="btn" id="hintBack">返回</button>
    `);
    $("#hintBack").addEventListener("click", () => { closeModal(); backFn(); });
  }

  // 4 位數字提示各自對應一種樂透品牌風格
  const LOTTO_BRANDS = [
    { cls: "brand-lotto",  logo: "🎱 大樂透" },
    { cls: "brand-539",    logo: "🎱 今彩539" },
    { cls: "brand-star3",  logo: "⭐ 3 星彩" },
    { cls: "brand-soccer", logo: "⚽ 世足快投" },
  ];

  function showLotteryHint(idx) {
    const h = CONFIG.page5MathHints[idx];
    const b = LOTTO_BRANDS[idx] || LOTTO_BRANDS[0];
    openModal(`
      <div class="lotto-head ${b.cls}">${b.logo}</div>
      <h3>${h.buttonLabel}</h3>
      <div class="lotto-q">${h.question}</div>
      <button class="btn" id="hintBack">返回</button>
    `, { theme: b.cls });
    $("#hintBack").addEventListener("click", () => { closeModal(); openPage5Popup(); });
  }

  /* ================= 第六頁：通關密語 ================= */
  const RIDDLE_SCRATCH_KEY = "riddleScratchRevealed";

  $("#finalRiddleBtn").addEventListener("click", () => {
    const r = CONFIG.finalRiddle;
    const lines = r.hintLines.map((l) => `<div>${l}</div>`).join("");
    const alreadyRevealed = localStorage.getItem(RIDDLE_SCRATCH_KEY) === "1";
    openModal(`
      <div class="big-emoji">🗝️🎂</div>
      <h3>${r.buttonLabel}提示</h3>
      <div class="scratch-card" id="riddleScratchCard">
        <div class="riddle-lines scratch-prize">${lines}</div>
        <canvas class="scratch-canvas" id="riddleScratchCanvas"${alreadyRevealed ? ' style="display:none;"' : ""}></canvas>
      </div>
      <p class="scratch-hint" id="riddleScratchHint">${alreadyRevealed ? "🎉 通關密語現身啦！🎉" : "✨ 用手指或滑鼠刮開塗層，看看藏著什麼 ✨"}</p>
      <p>來跟我說通關密語，領禮物啦！🎉</p>
    `, { theme: "riddle-modal" });
    if (!alreadyRevealed) initRiddleScratch();
  });

  /* ---- 通關密語提示：刮刮樂效果 ---- */
  function initRiddleScratch() {
    const card = $("#riddleScratchCard");
    const canvas = $("#riddleScratchCanvas");
    const hintEl = $("#riddleScratchHint");
    if (!card || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let isDrawing = false;
    let revealed = false;
    let dpr = window.devicePixelRatio || 1;

    function setupCanvas() {
      const rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        requestAnimationFrame(setupCanvas);
        return;
      }
      dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      drawCoating(rect.width, rect.height);
    }

    function drawCoating(w, h) {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#f6b6d1");
      grad.addColorStop(0.5, "#ffd8e8");
      grad.addColorStop(1, "#e79fc4");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "rgba(150, 70, 115, 0.8)";
      ctx.font = "700 22px 'Microsoft JhengHei', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("刮開這裡 ✦", w / 2, h / 2);

      ctx.globalCompositeOperation = "destination-out";
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const point = e.touches ? e.touches[0] : e;
      return { x: point.clientX - rect.left, y: point.clientY - rect.top };
    }

    function scratch(x, y) {
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    function startDraw(e) {
      if (revealed) return;
      isDrawing = true;
      const { x, y } = getPos(e);
      scratch(x, y);
    }

    function moveDraw(e) {
      if (!isDrawing || revealed) return;
      e.preventDefault();
      const { x, y } = getPos(e);
      scratch(x, y);
    }

    function endDraw() {
      if (!isDrawing) return;
      isDrawing = false;
      checkProgress();
    }

    function checkProgress() {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;
      let cleared = 0;
      let total = 0;
      const step = 16;
      for (let i = 3; i < pixels.length; i += 4 * step) {
        total++;
        if (pixels[i] === 0) cleared++;
      }
      if (total > 0 && cleared / total > 0.5) reveal();
    }

    function reveal() {
      if (revealed) return;
      revealed = true;
      localStorage.setItem(RIDDLE_SCRATCH_KEY, "1");
      canvas.style.transition = "opacity 0.5s";
      canvas.style.opacity = "0";
      if (hintEl) hintEl.textContent = "🎉 通關密語現身啦！🎉";
      setTimeout(() => { canvas.style.display = "none"; }, 500);
    }

    canvas.addEventListener("mousedown", startDraw);
    canvas.addEventListener("mousemove", moveDraw);
    window.addEventListener("mouseup", endDraw);
    canvas.addEventListener("touchstart", startDraw, { passive: false });
    canvas.addEventListener("touchmove", moveDraw, { passive: false });
    canvas.addEventListener("touchend", endDraw);

    setupCanvas();
  }

  /* ================= 重置按鈕（測試用） ================= */
  $("#resetBtn").addEventListener("click", () => {
    if (confirm("要重置所有進度嗎？")) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(RIDDLE_SCRATCH_KEY);
      location.reload();
    }
  });

  /* ================= 每頁各自的重置 ================= */
  // 各頁「自己這一關」負責的進度項目
  function resetPageProgress(actual) {
    switch (actual) {
      case 1: // 第 1 頁：登入
        state.loggedIn = false;
        break;
      case 2: // 第 2 頁：12 塊拼圖題 + QR CODE 密碼
        state.page2Solved = [];
        state.qrPassed = false;
        break;
      case 4: // 第 3 頁：對應編號 + 彩券接龍 + 4 位數密碼
        state.page4Solved = [];
        state.page4ChainDone = false;
        state.page5Passed = false;
        break;
      case 6: // 第 4 頁：最終通關（重新輸入 4 位數密碼）
        state.page5Passed = false;
        localStorage.removeItem(RIDDLE_SCRATCH_KEY);
        break;
    }
  }

  const PAGE_RESET_LABEL = {
    1: "第 1 頁（登入）",
    2: "第 2 頁（拼圖題 + 2x2翻牌 密碼）",
    4: "第 3 頁（對應編號 + 彩券接龍 + 4 位數密碼）",
    6: "第 4 頁（最終通關）",
  };

  document.querySelectorAll(".page-reset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const actual = Number(btn.dataset.resetPage);
      if (!confirm(`要重置「${PAGE_RESET_LABEL[actual] || "本頁"}」的進度嗎？\n（只會清除這一頁的進度，其他頁不受影響）`)) return;
      resetPageProgress(actual);
      save();
      closeModal();
      // 重新繪製受影響的頁面
      renderPage2();
      renderPage4();
      updateNav();
      // 回到被重置的那一頁（若已被鎖住，會自動導回可進入的最前頁）
      if (canAccess(actual)) showPage(actual);
      else if (actual === 1) showPage(1);
      else goToNextAfterLogin();
      // 登入頁重置時，順便清空輸入框
      if (actual === 1) { loginInput.value = ""; loginError.textContent = ""; }
    });
  });

  /* ================= 初始化 ================= */
  function init() {
    buildNav();
    renderPage2();
    renderPage4();
    if (state.loggedIn) {
      goToNextAfterLogin();
    } else {
      showPage(1);
    }
  }

  init();
})();
