var coll = document.getElementsByClassName("collapsible");
var i;

for (i = 0; i < coll.length; i++) {
	coll[i].addEventListener("click", function () {
		this.classList.toggle("active");
		var content = this.nextElementSibling;
		if (content.style.display === "block") {
			content.style.display = "none";
		} else {
			content.style.display = "block";
		}
	});
}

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