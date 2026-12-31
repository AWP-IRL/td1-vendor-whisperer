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
		nav.inert = !open;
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

	document.querySelectorAll("[data-menu-close]").forEach((el) => {
		el.addEventListener("click", () => setDrawer(false));
	});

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
		if (mq.matches && isDrawerOpen()) setDrawer(false);
	});
})();


	function getTimeZoneDisplayName(zoneNameFormat = "short") {
		let formatter = new Intl.DateTimeFormat(undefined, {
			timeZoneName: zoneNameFormat
		});
		return formatter.formatToParts(Date.now())
			.find(part => part.type === "timeZoneName")['value'];
	}
	
/* ---------- Global Event dates ---------- */

(() => {
	"use strict";

	const DATA_URL = "docs/assets/data/ge-dates.json";
	const DAY_MS = 86400000;
	const START_HOUR_UTC = 8;
	const DEFAULT_CYCLE_DAYS = 168;
	const DEFAULT_DURATION_DAYS = 7;

	/* "2027-06-07" -> 2027-06-07T08:00:00Z. Full ISO timestamps pass through. */
	function toInstant(value) {
		if (!value) return null;
		const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value).trim());
		if (m) {
			return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], START_HOUR_UTC, 0, 0));
		}
		const d = new Date(value);
		return Number.isNaN(d.getTime()) ? null : d;
	}

	function readSchedule(json) {
		const cycleDays = Number(json.cycleDays) > 0 ? Number(json.cycleDays) : DEFAULT_CYCLE_DAYS;
		const durationDays = Number(json.durationDays) > 0 ? Number(json.durationDays) : DEFAULT_DURATION_DAYS;

		const events = (Array.isArray(json.events) ? json.events : [])
			.map((e) => {
				const start = toInstant(e.start);
				if (!start) return null;
				const end = toInstant(e.end) || new Date(start.getTime() + durationDays * DAY_MS);
				if (end <= start) return null;
				return { type: String(e.type || "").trim().toLowerCase(), start, end };
			})
			.filter(Boolean)
			.sort((a, b) => a.start - b.start);

		return { cycleDays, durationDays, events };
	}

	/* start <= now < end is "running"; otherwise the next start after now. */
	function resolve(schedule, type, now) {
		const mine = schedule.events.filter((e) => e.type === type.toLowerCase());
		if (mine.length === 0) return null;

		const active = mine.find((e) => now >= e.start && now <= e.end);
		if (active) {
			return { start: active.start, end: active.end, status: "confirmed", running: true };
		}

		const next = mine.find((e) => e.start > now);
		if (next) {
			return { start: next.start, end: next.end, status: "confirmed", running: false };
		}

		/* Nothing active and nothing upcoming: project from the most recent entry. */
		const last = mine[mine.length - 1];
		const cycleMs = schedule.cycleDays * DAY_MS;
		let start = last.start.getTime();
		let guard = 0;
		while (start <= now.getTime() && guard++ < 1000) {
			start += cycleMs;
		}
		return {
			start: new Date(start),
			end: new Date(start + schedule.durationDays * DAY_MS),
			status: "projected",
			running: false
		};
	}

	/* Local date + time + zone, e.g. "Jun 7, 2027, 10:00 AM GMT+2". */
	function formatLocal(date) {
		return new Intl.DateTimeFormat(undefined, {
			month: "short",
			day: "numeric",
			year: "numeric",
			hour: "numeric",
			minute: "2-digit",
			timeZoneName: "short"
		}).format(date);
	}

	function render(el, result) {
		el.querySelector(".ge-next-hdr").textContent = result.running ? "Now:" : "Next:";
		el.querySelector(".ge-start").textContent = formatLocal(result.start);
		el.querySelector(".ge-end").textContent = formatLocal(result.end);
		el.querySelector(".ge-status").textContent =
			result.status === "projected" ? "(projected)" : "(confirmed)";
		el.classList.toggle("ge-now", result.running);
	}

	async function init() {
		const targets = document.querySelectorAll(".ge-next[data-ge-type]");
		if (targets.length === 0) return;

		let schedule;
		try {
			const res = await fetch(DATA_URL, { cache: "no-cache" });
			if (!res.ok) throw new Error("HTTP " + res.status);
			schedule = readSchedule(await res.json());
		} catch (err) {
			console.error("GE dates: could not load " + DATA_URL, err);
			return; /* leave the static markup as-is */
		}

		const now = new Date();
		targets.forEach((el) => {
			const result = resolve(schedule, el.dataset.geType, now);
			if (result) render(el, result);
			else console.warn("GE dates: no entries for " + el.dataset.geType);
		});
	}

	init();
})();