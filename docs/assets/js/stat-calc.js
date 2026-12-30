//changes Slot font colour
function slotChgClass(selectName) {
	var underLoc = selectName.search("_");
	var slotName = selectName.substring(0, underLoc);
	var selectObj = document.getElementById(selectName);
	var slotObj = document.getElementById(slotName);
	var selectObjValue = selectObj.value;
	slotObj.className = selectObjValue;
};

//on change for select elements
var selectElements = document.getElementsByTagName("select");
for (const elem of selectElements) {
	slotChgClass(elem.name);
	statCalc();
	elem.addEventListener('change', (event) => {
		slotChgClass(elem.name);
		statCalc();
	});
};

//on change for radio elements
var radioElements = document.getElementsByTagName("input");
for (const rElem of radioElements) {
	rElem.addEventListener('change', (event) => {
		statCalc();
	});
};
		
//on click for reset button
var resetElement = document.getElementById("myreset");
var frmElement = document.getElementById("frm");
resetElement.addEventListener('click', (event) => {
	frmElement.reset();
	statCalc();
	var selectElements = document.getElementsByTagName("select");
	for (const elem of selectElements) {
		slotChgClass(elem.name);
		statCalc();
		elem.addEventListener('change', (event) => {
			slotChgClass(elem.name);
			statCalc();
		});
	};
});

//Column doubleclick
var thDC = document.getElementsByClassName("dc");
for (const elemDC of thDC) {
	elemDC.addEventListener('dblclick', (event) => {
		var elemRadio = document.getElementsByTagName("input");
		for (const elRad of elemRadio) {
			if (elRad.value.toUpperCase() == elemDC.innerHTML) {
				elRad.checked = 'checked';
			} else {
				elRad.checked = '';						
			};
		};
		statCalc();
	});
};

//Stat calculations
function statCalc() {
	var tot_r_fa = 535 + (205 + (document.getElementById("ba_fa").checked == true) * (1067 + (document.getElementById("ba_rar").value == "cl") * 129)) + (205 + (document.getElementById("m_fa").checked == true) * (1067 + (document.getElementById("m_rar").value == "cl") * 129))
		+ (205 + (document.getElementById("kp_fa").checked == true) * (1067 + (document.getElementById("kp_rar").value == "cl") * 129)) + (205 + (document.getElementById("bp_fa").checked == true) * (1067 + (document.getElementById("bp_rar").value == "cl") * 129))
		+ (205 + (document.getElementById("g_fa").checked == true) * (1067 + (document.getElementById("g_rar").value == "cl") * 129)) + (205 + (1067 + (document.getElementById("h_rar").value == "cl") * 129))
		+ (document.getElementById("gm1_fa").checked == true) * (214 + (document.getElementById("gm1_rar").value == "he") * 53) + (document.getElementById("gm2_fa").checked == true) * (214 + (document.getElementById("gm2_rar").value == "he") * 53)
		+ (document.getElementById("gm3_fa").checked == true) * (214 + (document.getElementById("gm3_rar").value == "he") * 53) + (document.getElementById("gm4_fa").checked == true) * (214 + (document.getElementById("gm4_rar").value == "he") * 53)
		+ (document.getElementById("gm5_fa").checked == true) * (214 + (document.getElementById("gm5_rar").value == "he") * 53)
	var tot_r_st = 535 + (205 + (document.getElementById("ba_st").checked == true) * (1067 + (document.getElementById("ba_rar").value == "cl") * 129)) + (205 + (document.getElementById("m_st").checked == true) * (1067 + (document.getElementById("m_rar").value == "cl") * 129))
		+ (205 + (document.getElementById("kp_st").checked == true) * (1067 + (document.getElementById("kp_rar").value == "cl") * 129)) + (205 + (document.getElementById("bp_st").checked == true) * (1067 + (document.getElementById("bp_rar").value == "cl") * 129))
		+ (205 + (document.getElementById("g_st").checked == true) * (1067 + (document.getElementById("g_rar").value == "cl") * 129)) + (205 + (1067 + (document.getElementById("h_rar").value == "cl") * 129))
		+ (document.getElementById("gm1_st").checked == true) * (214 + (document.getElementById("gm1_rar").value == "he") * 53) + (document.getElementById("gm2_st").checked == true) * (214 + (document.getElementById("gm2_rar").value == "he") * 53)
		+ (document.getElementById("gm3_st").checked == true) * (214 + (document.getElementById("gm3_rar").value == "he") * 53) + (document.getElementById("gm4_st").checked == true) * (214 + (document.getElementById("gm4_rar").value == "he") * 53)
		+ (document.getElementById("gm5_st").checked == true) * (214 + (document.getElementById("gm5_rar").value == "he") * 53)
	var tot_r_el = 535 + (205 + (document.getElementById("ba_el").checked == true) * (1067 + (document.getElementById("ba_rar").value == "cl") * 129)) + (205 + (document.getElementById("m_el").checked == true) * (1067 + (document.getElementById("m_rar").value == "cl") * 129))
		+ (205 + (document.getElementById("kp_el").checked == true) * (1067 + (document.getElementById("kp_rar").value == "cl") * 129)) + (205 + (document.getElementById("bp_el").checked == true) * (1067 + (document.getElementById("bp_rar").value == "cl") * 129))
		+ (205 + (document.getElementById("g_el").checked == true) * (1067 + (document.getElementById("g_rar").value == "cl") * 129)) + (205 + (1067 + (document.getElementById("h_rar").value == "cl") * 129))
		+ (document.getElementById("gm1_el").checked == true) * (214 + (document.getElementById("gm1_rar").value == "he") * 53) + (document.getElementById("gm2_el").checked == true) * (214 + (document.getElementById("gm2_rar").value == "he") * 53)
		+ (document.getElementById("gm3_el").checked == true) * (214 + (document.getElementById("gm3_rar").value == "he") * 53) + (document.getElementById("gm4_el").checked == true) * (214 + (document.getElementById("gm4_rar").value == "he") * 53)
		+ (document.getElementById("gm5_el").checked == true) * (214 + (document.getElementById("gm5_rar").value == "he") * 53)
	var tot_n_fa = 535 + (205 + (document.getElementById("ba_fa").checked == true) * 1067) + (205 + (document.getElementById("m_fa").checked == true) * 1067) + (205 + (document.getElementById("kp_fa").checked == true) * 1067) 
		+ (205 + (document.getElementById("bp_fa").checked == true) * 1067) + (205 + (document.getElementById("g_fa").checked == true) * 1067) + 1272
		+ (document.getElementById("gm1_fa").checked == true) * 267 + (document.getElementById("gm2_fa").checked == true) * 267 + (document.getElementById("gm3_fa").checked == true) * 267 + (document.getElementById("gm4_fa").checked == true) * 267 + (document.getElementById("gm5_fa").checked == true) * 267
	var tot_n_st = 535 + (205 + (document.getElementById("ba_st").checked == true) * 1067) + (205 + (document.getElementById("m_st").checked == true) * 1067) + (205 + (document.getElementById("kp_st").checked == true) * 1067) 
		+ (205 + (document.getElementById("bp_st").checked == true) * 1067) + (205 + (document.getElementById("g_st").checked == true) * 1067) + 1272
		+ (document.getElementById("gm1_st").checked == true) * 267 + (document.getElementById("gm2_st").checked == true) * 267 + (document.getElementById("gm3_st").checked == true) * 267 + (document.getElementById("gm4_st").checked == true) * 267 + (document.getElementById("gm5_st").checked == true) * 267
	var tot_n_el = 535 + (205 + (document.getElementById("ba_el").checked == true) * 1067) + (205 + (document.getElementById("m_el").checked == true) * 1067) + (205 + (document.getElementById("kp_el").checked == true) * 1067) 
		+ (205 + (document.getElementById("bp_el").checked == true) * 1067) + (205 + (document.getElementById("g_el").checked == true) * 1067) + 1272
		+ (document.getElementById("gm1_el").checked == true) * 267 + (document.getElementById("gm2_el").checked == true) * 267 + (document.getElementById("gm3_el").checked == true) * 267 + (document.getElementById("gm4_el").checked == true) * 267 + (document.getElementById("gm5_el").checked == true) * 267

	document.getElementById("r_fa").innerHTML = tot_r_fa;
	document.getElementById("r_st").innerHTML = tot_r_st;
	document.getElementById("r_el").innerHTML = tot_r_el;
	document.getElementById("n_fa").innerHTML = tot_n_fa;
	document.getElementById("n_st").innerHTML = tot_n_st;
	document.getElementById("n_el").innerHTML = tot_n_el;
};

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