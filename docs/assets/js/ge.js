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

// collapsible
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

// function to get next GE start date, parameter is known previous GE start date
function nextGEDate (dtmStart) {

	//get next start date
	var dtmStartNext = new Date(dtmStart);
	dtmStartNext.setDate(dtmStart.getUTCDate() + 168);
	var dtmEndNext = new Date(dtmStart);
	dtmEndNext.setDate(dtmStart.getUTCDate() + 175);

	//compare next end date to today and if today > end date, call recursive
	var dtmNOW = new Date();
	var dtmBOD = new Date(dtmNOW.setUTCHours(0,0,0,0));
	if (dtmBOD > dtmEndNext) {
		return nextGEDate(dtmStartNext);
	} else {
		return dtmStartNext;
	};
}

// Process dates in all .ge-next
var geNexts = document.querySelectorAll(".ge-next");
geNexts.forEach((element) => {
	var strGEStart = element.childNodes[2].innerHTML;
	var dtmGEStart = new Date(strGEStart);
	var dtmGEStTm = new Date(dtmGEStart.setUTCHours(8,0,0,0));
	var dtmGEEnTm = new Date(dtmGEStTm);
	var dtmGEEnd = new Date(dtmGEStTm);
	dtmGEEnTm.setDate(dtmGEStTm.getUTCDate() + 7);
	dtmGEEnd.setDate(dtmGEStTm.getUTCDate() + 7);
	var dtmNOW = new Date();
	var dtmBOD = new Date();
	var dtmBOD = new Date(dtmBOD.setUTCHours(0,0,0,0));
	//var dtmBOD = dtmNow;
	if (dtmNOW > dtmGEEnTm) {
		var dtmGEStartNext = nextGEDate(dtmGEStart);
		const strGEStartNext = dtmGEStartNext.toLocaleString('en-US', { month: 'short' }) + " " + dtmGEStartNext.getDate() + ", " + dtmGEStartNext.getFullYear();
		var dtmGEEndNext = new Date(dtmGEStartNext);
		dtmGEEndNext.setDate(dtmGEStartNext.getUTCDate() + 7);
		const strGEEndNext = dtmGEEndNext.toLocaleString('en-US', { month: 'short' }) + " " + dtmGEEndNext.getDate() + ", " + dtmGEEndNext.getFullYear();
		element.childNodes[2].innerHTML = strGEStartNext;
		element.childNodes[4].innerHTML = strGEEndNext;
		element.childNodes[6].innerHTML = "(projected)";
	} else if (dtmNOW >= dtmGEStTm && dtmNOW <= dtmGEEnTm) {
		element.childNodes[0].innerHTML = "Now: ";
		element.attributes.class =  element.classList.add("ge-now");
	} else {
		//GE is in the future, nothing to do
	};

})

