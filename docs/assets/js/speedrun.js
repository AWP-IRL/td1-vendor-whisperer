(() => {
  "use strict";

  /* Edit this list to rename or add classes. */
  const CLASSES = ["Speedrun", "Cache Purchase", "HVT", "LZ Boss"];
  const CACHE = "Cache Purchase";
  const PURCHASE_UNIT = 1500;

  /* GE credits earned by one lap of each class.
     Cache Purchase is calculated per lap from the balance before it. */
  const GE_BY_CLASS = new Map([
    ["Speedrun", 1691],
    ["HVT", 1050],
    ["LZ Boss", 150]
  ]);

  const el = {
    overall: document.getElementById("overall"),
    current: document.getElementById("current"),
    elapsed: document.getElementById("elapsed"),
    start: document.getElementById("startBtn"),
    lap: document.getElementById("lapBtn"),
    undo: document.getElementById("undoBtn"),
    copy: document.getElementById("copyBtn"),
    copyStatus: document.getElementById("copyStatus"),
    reset: document.getElementById("resetBtn"),
    nextClass: document.getElementById("nextClass"),
    table: document.getElementById("lapsTable"),
    body: document.getElementById("lapsBody"),
    empty: document.getElementById("empty"),
    totals: document.getElementById("totals")
  };

  /* ---- state ---- */
  let running = false;     // clock is ticking
  let elapsedBase = 0;     // ms accumulated before the current running segment
  let startStamp = 0;      // performance.now() when the current segment started
  let rafId = null;
  let statusTimer = null;
  let laps = [];           // { duration, end, cls } — end = elapsed value at lap end

  CLASSES.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    el.nextClass.appendChild(option);
  });

  const now = () => (running ? elapsedBase + (performance.now() - startStamp) : elapsedBase);
  const lapStart = () => (laps.length ? laps[laps.length - 1].end : 0);

  function fmt(ms) {
    const total = Math.max(0, Math.floor(ms));
    const m = Math.floor(total / 60000);
    const s = Math.floor(total / 1000) % 60;
    const f = total % 1000;
    return String(m).padStart(2, "0") + ":" +
           String(s).padStart(2, "0") + "." +
           String(f).padStart(3, "0");
  }

  const fmtGE = (n) => Math.round(n).toLocaleString("en-US");

  function geClass(n) {
    return n > 0 ? "ge-pos" : n < 0 ? "ge-neg" : "ge-zero";
  }

  /* A Cache Purchase spends as many whole 1500-credit chunks as the balance
     before that lap can cover: -1500 × floor(previous balance / 1500). */
  function geForLap(lap, previousBalance) {
    if (lap.cls === CACHE) {
      const chunks = Math.floor(Math.max(0, previousBalance) / PURCHASE_UNIT);
      return -PURCHASE_UNIT * chunks;
    }
    return GE_BY_CLASS.get(lap.cls) || 0;
  }

  /* The first lap is the lead-in and is excluded from time totals. */
  function recordedOverallMs() {
    let sum = 0;
    for (let i = 1; i < laps.length; i++) sum += laps[i].duration;
    return sum;
  }

  /* Live overall time: recorded counted laps plus the lap in progress.
     The lead-in is not counted, so nothing accrues until lap 1 is closed. */
  function liveOverallMs() {
    const base = recordedOverallMs();
    if (laps.length === 0) return 0;
    return base + (now() - lapStart());
  }

  /* GE columns are derived from the lap list, so editing any class
     recalculates every following balance and purchase automatically. */
  function computeRows() {
    let balance = 0;
    let countedGE = 0;
    let cumulativeTime = 0;

    return laps.map((lap, i) => {
      const counted = i > 0;
      if (counted) cumulativeTime += lap.duration;

      const lapGE = geForLap(lap, balance);
      balance += lapGE;
      if (lap.cls !== CACHE) countedGE += lapGE;

      return {
        lap,
        index: i,
        counted,
        cumulativeTime,
        lapGE,
        balance,
        countedGE
      };
    });
  }

  function aggregateByClass(rows) {
    const agg = new Map(CLASSES.map((name) => [name, { times: [], ge: 0 }]));
    rows.forEach((row) => {
      const entry = agg.get(row.lap.cls);
      if (!entry) return;
      entry.ge += row.lapGE;
      if (row.counted) entry.times.push(row.lap.duration);
    });
    return agg;
  }

  function drawClocks() {
    const t = now();
    el.overall.textContent = fmt(liveOverallMs());
    el.elapsed.textContent = fmt(t);
    el.current.textContent = fmt(t - lapStart());
  }

  function loop() {
    drawClocks();
    rafId = running ? requestAnimationFrame(loop) : null;
  }

  function renderButtons() {
    el.start.textContent = running ? "Pause" : (elapsedBase > 0 ? "Resume" : "Start");
    el.lap.disabled = !running;
    el.undo.disabled = laps.length === 0;
    el.copy.disabled = laps.length === 0;
  }

  function renderLaps() {
    const rows = computeRows();

    el.table.hidden = rows.length === 0;
    el.empty.hidden = rows.length > 0;
    el.body.textContent = "";

    rows.forEach((row) => {
      const { lap, index, counted } = row;
      const tr = document.createElement("tr");
      if (!counted) tr.classList.add("initial");
      if (index === rows.length - 1) tr.classList.add("latest");

      const tdNum = document.createElement("td");
      tdNum.className = "num";
      tdNum.textContent = String(index + 1);

      const tdClass = document.createElement("td");
      tdClass.className = "cell-class";

      const select = document.createElement("select");
      select.setAttribute("aria-label", "Class for lap " + (index + 1));
      CLASSES.forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        if (name === lap.cls) option.selected = true;
        select.appendChild(option);
      });
      select.addEventListener("change", () => {
        lap.cls = select.value;
        renderLaps();
        renderTotals();
      });
      tdClass.appendChild(select);

      if (!counted) {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = "lead-in · not timed";
        tdClass.appendChild(tag);
      }

      const tdSplit = document.createElement("td");
      tdSplit.className = "time";
      tdSplit.textContent = fmt(lap.duration);

      const tdCum = document.createElement("td");
      tdCum.className = "time";
      tdCum.textContent = counted ? fmt(row.cumulativeTime) : "—";

      const tdLapGE = document.createElement("td");
      tdLapGE.className = "ge " + geClass(row.lapGE);
      tdLapGE.textContent = fmtGE(row.lapGE);

      const tdBalance = document.createElement("td");
      tdBalance.className = "ge " + geClass(row.balance);
      tdBalance.textContent = fmtGE(row.balance);

      const tdTotal = document.createElement("td");
      tdTotal.className = "ge " + geClass(row.countedGE);
      tdTotal.textContent = fmtGE(row.countedGE);

      tr.append(tdNum, tdClass, tdSplit, tdCum, tdLapGE, tdBalance, tdTotal);
      el.body.appendChild(tr);
    });
  }

  function statBox(label, value, isEmpty) {
    const box = document.createElement("div");

    const labelEl = document.createElement("span");
    labelEl.className = "label";
    labelEl.textContent = label;

    const valueEl = document.createElement("span");
    valueEl.className = "time" + (isEmpty ? " none" : "");
    valueEl.textContent = isEmpty ? "—" : value;

    box.append(labelEl, valueEl);
    return box;
  }

  function renderTotals() {
    const rows = computeRows();
    const agg = aggregateByClass(rows);

    el.totals.textContent = "";
    CLASSES.forEach((name) => {
      const entry = agg.get(name);
      const times = entry.times;
      const hasTimes = times.length > 0;

      const total = times.reduce((a, b) => a + b, 0);
      const min = hasTimes ? Math.min(...times) : 0;
      const max = hasTimes ? Math.max(...times) : 0;
      const avg = hasTimes ? total / times.length : 0;

      const li = document.createElement("li");

      const head = document.createElement("div");
      head.className = "tot-head";

      const nameEl = document.createElement("span");
      nameEl.className = "name";
      nameEl.textContent = name;

      const countEl = document.createElement("span");
      countEl.className = "count";
      countEl.textContent = times.length === 0 ? "no timed laps"
        : times.length === 1 ? "1 timed lap" : times.length + " timed laps";

      const geEl = document.createElement("span");
      geEl.className = "ge " + geClass(entry.ge);
      geEl.textContent = entry.ge === 0 ? "0 GE" : fmtGE(entry.ge) + " GE";

      head.append(nameEl, countEl, geEl);

      const stats = document.createElement("div");
      stats.className = "tot-stats";
      stats.append(
        statBox("Min", fmt(min), !hasTimes),
        statBox("Average", fmt(Math.round(avg)), !hasTimes),
        statBox("Max", fmt(max), !hasTimes),
        statBox("Total", fmt(total), !hasTimes)
      );

      li.append(head, stats);
      el.totals.appendChild(li);
    });
  }

  /* ---- summary image ---- */
  function buildImageCanvas() {
    const rows = computeRows();
    const agg = aggregateByClass(rows);

    const W = 980;
    const pad = 26;
    const innerPad = 18;
    const left = pad + innerPad;
    const right = W - pad - innerPad;

    const HEADER_H = 62;
    const PANEL_HEAD = 70;
    const ROW_H = 36;
    const TOTAL_ROW_H = 40;
    const GAP = 20;
    const FOOTER_H = 36;
    const PANEL_BOTTOM = 10;

    const lapsH = PANEL_HEAD + rows.length * ROW_H + PANEL_BOTTOM;
    const totalsH = PANEL_HEAD + CLASSES.length * TOTAL_ROW_H + PANEL_BOTTOM;
    const H = pad + HEADER_H + lapsH + GAP + totalsH + FOOTER_H + pad;

    const DPR = 2;
    const canvas = document.createElement("canvas");
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    const ctx = canvas.getContext("2d");
    ctx.scale(DPR, DPR);

    const BG = "#12121a";
    const PANEL = "#1c1c26";
    const BORDER = "#2c2c3a";
    const RULE = "#262633";
    const TEXT = "#ececf2";
    const MUTED = "#9a9aae";
    const POS = "#86e0a8";
    const NEG = "#ff9b9b";
    const ACCENT = "#FF7F00";

    const MONO = 'ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, "Liberation Mono", monospace';
    const SANS = '"Lexend", system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

    const txt = (str, x, y, font, color, align) => {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = align || "left";
      ctx.textBaseline = "middle";
      ctx.fillText(str, x, y);
    };

    const roundRect = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const drawPanel = (x, y, w, h) => {
      roundRect(x, y, w, h, 14);
      ctx.fillStyle = PANEL;
      ctx.fill();
      ctx.strokeStyle = BORDER;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const rule = (x1, x2, y) => {
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const geColor = (n) => n > 0 ? POS : n < 0 ? NEG : MUTED;

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    /* accent bar beside the title */
    ctx.fillStyle = ACCENT;
    roundRect(pad, pad + 2, 4, 22, 2);
    ctx.fill();

    txt("Amherst's Apartment Speedrun Timer", pad + 14, pad + 13, `700 22px ${SANS}`, "#ffffff");
    txt("Laps and totals by class · " + new Date().toLocaleString(), pad, pad + 40, `400 13px ${SANS}`, MUTED);

    /* ---- laps panel ----
       Every numeric column is right-aligned, header and cell alike, on the
       same anchor x, so each value sits under the right edge of its header. */
    const lapsTop = pad + HEADER_H;
    drawPanel(pad, lapsTop, W - 2 * pad, lapsH);
    txt("LAPS", left, lapsTop + 24, `600 12px ${SANS}`, ACCENT);

    const colNum = left + 4;
    const colClass = left + 40;
    const colLap = left + 348;
    const colOverall = left + 470;
    const colLapGE = left + 590;
    const colBalance = left + 734;
    const colTotal = right;

    const headFont = `600 11px ${SANS}`;
    const lapsHeadY = lapsTop + 52;
    txt("#", colNum, lapsHeadY, headFont, MUTED);
    txt("CLASS", colClass, lapsHeadY, headFont, MUTED);
    txt("LAP", colLap, lapsHeadY, headFont, MUTED, "right");
    txt("OVERALL", colOverall, lapsHeadY, headFont, MUTED, "right");
    txt("LAP GE", colLapGE, lapsHeadY, headFont, MUTED, "right");
    txt("GE BALANCE", colBalance, lapsHeadY, headFont, MUTED, "right");
    txt("GE TOTAL", colTotal, lapsHeadY, headFont, MUTED, "right");

    const lapRowsTop = lapsTop + PANEL_HEAD;
    rows.forEach((row, i) => {
      const isLatest = i === rows.length - 1;
      const rowTop = lapRowsTop + i * ROW_H;

      if (isLatest) {
        ctx.fillStyle = "rgba(255, 127, 0, .12)";
        ctx.fillRect(left - 10, rowTop, right - left + 20, ROW_H);
      }
      if (i > 0) rule(left, right, rowTop);

      const cy = rowTop + ROW_H / 2;
      txt(String(i + 1), colNum, cy, `500 14px ${MONO}`, isLatest ? ACCENT : MUTED);

      ctx.font = `500 15px ${SANS}`;
      const classWidth = ctx.measureText(row.lap.cls).width;
      txt(row.lap.cls, colClass, cy, `500 15px ${SANS}`, TEXT);
      if (!row.counted) {
        txt("· lead-in", colClass + classWidth + 8, cy, `400 12px ${SANS}`, MUTED);
      }

      txt(fmt(row.lap.duration), colLap, cy, `500 14px ${MONO}`,
          row.counted ? TEXT : MUTED, "right");
      txt(row.counted ? fmt(row.cumulativeTime) : "—", colOverall, cy, `500 14px ${MONO}`,
          row.counted ? TEXT : MUTED, "right");
      txt(fmtGE(row.lapGE), colLapGE, cy, `500 14px ${MONO}`, geColor(row.lapGE), "right");
      txt(fmtGE(row.balance), colBalance, cy, `500 14px ${MONO}`, geColor(row.balance), "right");
      txt(fmtGE(row.countedGE), colTotal, cy, `500 14px ${MONO}`, geColor(row.countedGE), "right");
    });

    /* ---- totals panel ---- */
    const totalsTop = lapsTop + lapsH + GAP;
    drawPanel(pad, totalsTop, W - 2 * pad, totalsH);
    txt("TOTALS BY CLASS", left, totalsTop + 24, `600 12px ${SANS}`, ACCENT);

    const tClass = left;
    const tCount = left + 280;
    const tMin = left + 430;
    const tAvg = left + 540;
    const tMax = left + 640;
    const tTotal = left + 780;
    const tGE = right;

    const totHeadY = totalsTop + 52;
    txt("CLASS", tClass, totHeadY, headFont, MUTED);
    txt("TIMED LAPS", tCount, totHeadY, headFont, MUTED, "right");
    txt("MIN", tMin, totHeadY, headFont, MUTED, "right");
    txt("AVERAGE", tAvg, totHeadY, headFont, MUTED, "right");
    txt("MAX", tMax, totHeadY, headFont, MUTED, "right");
    txt("TOTAL", tTotal, totHeadY, headFont, MUTED, "right");
    txt("GE", tGE, totHeadY, headFont, MUTED, "right");

    const totRowsTop = totalsTop + PANEL_HEAD;
    CLASSES.forEach((name, i) => {
      const entry = agg.get(name);
      const times = entry.times;
      const has = times.length > 0;
      const sum = times.reduce((a, b) => a + b, 0);
      const cy = totRowsTop + i * TOTAL_ROW_H + TOTAL_ROW_H / 2;
      if (i > 0) rule(left, right, totRowsTop + i * TOTAL_ROW_H);

      txt(name, tClass, cy, `500 15px ${SANS}`, TEXT);
      txt(has ? (times.length === 1 ? "1 timed lap" : times.length + " timed laps") : "—",
          tCount, cy, `400 13px ${SANS}`, MUTED, "right");
      txt(has ? fmt(Math.min(...times)) : "—", tMin, cy, `500 14px ${MONO}`, has ? TEXT : MUTED, "right");
      txt(has ? fmt(Math.round(sum / times.length)) : "—", tAvg, cy, `500 14px ${MONO}`, has ? TEXT : MUTED, "right");
      txt(has ? fmt(Math.max(...times)) : "—", tMax, cy, `500 14px ${MONO}`, has ? TEXT : MUTED, "right");
      txt(has ? fmt(sum) : "—", tTotal, cy, `500 14px ${MONO}`, has ? TEXT : MUTED, "right");
      txt(entry.ge === 0 ? "0 GE" : fmtGE(entry.ge) + " GE", tGE, cy,
          `500 14px ${MONO}`, geColor(entry.ge), "right");
    });

    /* ---- footer ---- */
    txt("Lap 1 is the lead-in: included for GE credits, excluded from overall and per-class lap times.",
        left, totalsTop + totalsH + 22, `400 12px ${SANS}`, MUTED);

    return canvas;
  }

  function setStatus(message) {
    el.copyStatus.textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { el.copyStatus.textContent = ""; }, 5000);
  }

  function fileStamp() {
    return new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  }

  async function copySummaryImage() {
    if (laps.length === 0) return;

    let canvas;
    try {
      canvas = buildImageCanvas();
    } catch (err) {
      setStatus("Could not build the image.");
      return;
    }

    const blobPromise = new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Canvas export failed"))), "image/png");
    });

    try {
      if (!navigator.clipboard || typeof window.ClipboardItem === "undefined") {
        throw new Error("Clipboard images are not supported here");
      }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blobPromise })]);
      setStatus("Image copied to clipboard.");
    } catch (err) {
      /* Clipboard unavailable or permission denied (also common in embedded
         previews): save the PNG as a download so the image is not lost. */
      try {
        const blob = await blobPromise;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "lap-timer-" + fileStamp() + ".png";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        setStatus("Clipboard unavailable — image downloaded instead.");
      } catch (err2) {
        setStatus("Could not copy or download the image.");
      }
    }
  }

  /* ---- actions ---- */
  function startOrPause() {
    if (running) {
      elapsedBase = now();
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      drawClocks();
      renderButtons();
    } else {
      running = true;
      startStamp = performance.now();
      if (rafId === null) rafId = requestAnimationFrame(loop);
      renderButtons();
    }
  }

  function recordLap() {
    if (!running) return;
    const t = now();
    laps.push({ duration: t - lapStart(), end: t, cls: el.nextClass.value });
    renderLaps();
    renderTotals();
    renderButtons();
    drawClocks();
  }

  function undo() {
    if (laps.length === 0) return;
    laps.pop();
    renderLaps();
    renderTotals();
    renderButtons();
    drawClocks();
  }

  function reset() {
    if (laps.length > 0 && !confirm("Clear all laps and reset the timer?")) return;
    running = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    elapsedBase = 0;
    startStamp = 0;
    laps = [];
    renderLaps();
    renderTotals();
    renderButtons();
    drawClocks();
  }

  /* ---- wiring ---- */
  el.start.addEventListener("click", () => { el.start.blur(); startOrPause(); });
  el.lap.addEventListener("click", () => { el.lap.blur(); recordLap(); });
  el.undo.addEventListener("click", () => { el.undo.blur(); undo(); });
  el.copy.addEventListener("click", () => { el.copy.blur(); copySummaryImage(); });
  el.reset.addEventListener("click", () => { el.reset.blur(); reset(); });

  document.addEventListener("keydown", (ev) => {
    if (ev.code !== "Space" || ev.repeat) return;
    const target = ev.target;
    if (target instanceof Element && target.closest("select, input, textarea")) return;
    ev.preventDefault();
    if (running) recordLap();
    else startOrPause();
  });

  /* ---- init ---- */
  renderLaps();
  renderTotals();
  renderButtons();
  drawClocks();
})();

(() => {
	"use strict";

	const hamburger = document.querySelector(".hamburger");
	const nav = document.getElementById("site-nav");
	const backdrop = document.querySelector(".backdrop");

	/* ---------- Drawer open/close ---------- */

	function setDrawer(open) {
		hamburger.setAttribute("aria-expanded", String(open));
		nav.classList.toggle("open", open);
		backdrop.classList.toggle("visible", open);
		document.body.classList.toggle("menu-open", open);

		if (open) {
			(nav.querySelector("a") || nav).focus();
		} else {
			closeAllSubmenus();
			hamburger.focus();
		}
	}

	function isDrawerOpen() {
		return hamburger.getAttribute("aria-expanded") === "true";
	}

	/* ---------- Submenus ---------- */

	function closeAllSubmenus(root = nav) {
		root.querySelectorAll(".submenu-toggle[aria-expanded='true']").forEach(btn => {
			btn.setAttribute("aria-expanded", "false");
			btn.closest("li").classList.remove("open");
		});
	}

	function toggleSubmenu(btn) {
		const li = btn.closest("li");
		const open = btn.getAttribute("aria-expanded") === "true";
		btn.setAttribute("aria-expanded", String(!open));
		li.classList.toggle("open", !open);
	}

	/* ---------- Events ---------- */

	hamburger.addEventListener("click", () => setDrawer(!isDrawerOpen()));

	backdrop.addEventListener("click", () => setDrawer(false));

	nav.addEventListener("click", (event) => {
		const toggle = event.target.closest(".submenu-toggle");
		if (toggle) {
			toggleSubmenu(toggle);
			return;
		}
		if (event.target.closest("a")) {
			setDrawer(false);
		}
	});

	document.addEventListener("keydown", (event) => {
		if (event.key !== "Escape" || !isDrawerOpen()) return;

		const openToggles = nav.querySelectorAll(
			".submenu-toggle[aria-expanded='true']"
		);
		if (openToggles.length > 0) {
			const deepest = openToggles[openToggles.length - 1];
			deepest.setAttribute("aria-expanded", "false");
			deepest.closest("li").classList.remove("open");
			deepest.focus();
		} else {
			setDrawer(false);
		}
	});

	const mq = window.matchMedia("(min-width: 48em)");
	mq.addEventListener("change", () => {
		if (!mq.matches && isDrawerOpen()) setDrawer(false);
	});

	function getTimeZoneDisplayName(zoneNameFormat = "short") {
		let formatter = new Intl.DateTimeFormat(undefined, {
			timeZoneName: zoneNameFormat
		});
		return formatter.formatToParts(Date.now())
			.find(part => part.type === "timeZoneName")['value'];
	}
})();