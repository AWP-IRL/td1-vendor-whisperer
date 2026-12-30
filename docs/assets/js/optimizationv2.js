/* [gear_cat_name, gear_cat_min, gear_cat_max, gear_cat_per_opt] — rows with per_opt = -1 omitted */
var DATA = {
	"Backpack": [
		["Ammo Capacity", 46, 56, 3],
		["Armor", 1135, 1334, 15],
		["Critical Hit Damage", 7, 9, 1],
		["Health", 11347, 13339, 518],
		["Main Stat", 1274, 1401, 7],
		["Skill Power", 11347, 13339, 518],
		["Stability", 14.5, 17.5, 1],
		["X Resistance", 14, 17, 1]
	],
	"Body Armor": [
		["Ammo Capacity", 46, 56, 3],
		["Armor", 1704, 2003, 23],
		["Enemy Armor Damage", 5, 6, 0.5],
		["Exotic Damage Reduction", 9, 11, 0.5],
		["Health", 14184, 16674, 648],
		["Health on Kill", 4, 5, 1],
		["Increased Kill XP", 23, 28, 2],
		["Main Stat", 1274, 1401, 7],
		["Skill Haste", 7, 9, 1]
	],
	"Gloves": [
		["Armor", 852, 1001, 12],
		["Critical Hit Chance", 5, 6, 0.5],
		["Critical Hit Damage", 14, 17, 1],
		["Enemy Armor Damage", 6.5, 8, 0.5],
		["Health on Kill", 4, 5, 1],
		["Main Stat", 1274, 1401, 7],
		["Skill Haste", 7, 9, 1],
		["Weapon Damage", 10, 12, 1]
	],
	"Holster": [
		["Armor", 852, 1001, 15],
		["Critical Hit Chance", 3, 4, 0.5],
		["Health", 7092, 8337, 324],
		["Main Stat", 1274, 1401, 7],
		["Reload Speed", 18.5, 22, 1],
		["Skill Haste", 6, 7, 1]
	],
	"Knee pads": [
		["Armor", 1419, 1668, 19],
		["Critical Hit Damage", 7, 9, 1],
		["Damage to Elites", 12, 16, 1],
		["Enemy Armor Damage", 3, 4, 0.5],
		["Exotic Damage Reduction", 6.5, 8, 0.5],
		["Health", 14184, 16674, 648],
		["Increased Kill XP", 46, 56, 3],
		["Main Stat", 1274, 1401, 7],
		["Skill Power", 11347, 13339, 518],
		["X Resistance", 27, 33, 2]
	],
	"Mask": [
		["Armor", 852, 1001, 12],
		["Critical Hit Chance", 3, 4, 0.5],
		["Damage to Elites", 9, 12, 1],
		["Enemy Armor Damage", 6.5, 8, 0.5],
		["Exotic Damage Reduction", 9, 11, 0.5],
		["Health on Kill", 4, 5, 1],
		["Increased Kill XP", 12, 14, 1],
		["Main Stat", 1274, 1401, 7],
		["Skill Power", 8532, 10030, 390],
		["X Resistance", 14, 17, 1]
	]
};

var GREEN = [49, 99, 97];
var RED = [178, 67, 49];
var TECH_PER_OPT = 50;

var tbody = document.getElementById('tbody');
var slotSelect = document.getElementById('slotSelect');

function sortRows(rows) {
	var pin = {
		"Armor": 0,
		"Main Stat": 1
	};
	return rows.slice().sort(function(a, b) {
		var pa = Object.prototype.hasOwnProperty.call(pin, a[0]) ? pin[a[0]] : 2;
		var pb = Object.prototype.hasOwnProperty.call(pin, b[0]) ? pin[b[0]] : 2;
		if (pa !== pb) return pa - pb;
		return a[0].localeCompare(b[0], undefined, {
			sensitivity: 'base'
		});
	});
}

function mixColor(t) {
	t = Math.min(1, Math.max(0, t));
	var r = Math.round(GREEN[0] + (RED[0] - GREEN[0]) * t);
	var g = Math.round(GREEN[1] + (RED[1] - GREEN[1]) * t);
	var b = Math.round(GREEN[2] + (RED[2] - GREEN[2]) * t);
	return 'rgb(' + r + ', ' + g + ', ' + b + ')';
}

function getOrderedInputs() {
	var s1 = Array.prototype.slice.call(tbody.querySelectorAll('.actual-input[data-section="1"]'));
	var s2 = Array.prototype.slice.call(tbody.querySelectorAll('.actual-input[data-section="2"]'));
	return s1.concat(s2);
}

function setupTabOrder() {
	var inputs = getOrderedInputs();
	for (var i = 0; i < inputs.length; i++) {
		inputs[i].tabIndex = i + 1;
	}
}

function render(slot) {
	tbody.innerHTML = '';

	var rows = sortRows(DATA[slot] || []);

	for (var r = 0; r < rows.length; r++) {
		var row = rows[r];
		var name = row[0],
			min = row[1],
			max = row[2],
			per = row[3];

		var tr = document.createElement('tr');
		tr.setAttribute('data-min', min);
		tr.setAttribute('data-max', max);
		tr.setAttribute('data-per', per);

		var tdName = document.createElement('td');
		tdName.className = 'stat';
		tdName.textContent = name;
		tr.appendChild(tdName);

		var numVals = [min, max, per];
		for (var n = 0; n < numVals.length; n++) {
			var td = document.createElement('td');
			td.className = 'num';
			td.textContent = numVals[n];
			tr.appendChild(td);
		}

		for (var s = 1; s <= 2; s++) {
			var tdActual = document.createElement('td');
			tdActual.className = 'group-sep';

			var input = document.createElement('input');
			input.type = 'number';
			input.step = 'any';
			input.className = 'actual-input';
			input.setAttribute('data-section', String(s));
			input.setAttribute('aria-label', name + ' actual value, gear piece ' + s);
			input.oninput = (function(thisRow) {
				return function() {
					computeRow(thisRow);
					recolor();
				};
			})(tr);

			tdActual.appendChild(input);
			tr.appendChild(tdActual);

			var kinds = ['opt', 'cost'];
			for (var k = 0; k < kinds.length; k++) {
				var tdCalc = document.createElement('td');
				tdCalc.className = 'calc ' + kinds[k];
				tdCalc.setAttribute('data-section', String(s));
				tdCalc.setAttribute('data-value', '');
				tr.appendChild(tdCalc);
			}
		}

		tbody.appendChild(tr);
	}

	setupTabOrder();
	recolor();
}

function computeRow(tr) {
	var min = Number(tr.getAttribute('data-min'));
	var max = Number(tr.getAttribute('data-max'));
	var per = Number(tr.getAttribute('data-per'));
	var inputs = tr.querySelectorAll('.actual-input');

	for (var i = 0; i < inputs.length; i++) {
		var input = inputs[i];
		var s = input.getAttribute('data-section');
		var optCell = tr.querySelector('td.opt[data-section="' + s + '"]');
		var costCell = tr.querySelector('td.cost[data-section="' + s + '"]');
		var raw = input.value.trim();
		var actual = raw === '' ? NaN : Number(raw);

		if (isNaN(actual)) {
			optCell.textContent = '';
			costCell.textContent = '';
			optCell.setAttribute('data-value', '');
			costCell.setAttribute('data-value', '');
			continue;
		}

		var required = Math.max(0, Math.ceil((max - Math.max(actual, min)) / per));
		var cost = required * TECH_PER_OPT;

		optCell.textContent = String(required);
		costCell.textContent = String(cost);
		optCell.setAttribute('data-value', String(required));
		costCell.setAttribute('data-value', String(cost));
	}
}

function recolor() {
	for (var s = 1; s <= 2; s++) {
		var kinds = ['opt', 'cost'];
		for (var k = 0; k < kinds.length; k++) {
			var sel = 'td.' + kinds[k] + '[data-section="' + s + '"]';
			var cells = Array.prototype.slice.call(tbody.querySelectorAll(sel));
			var filled = [];
			var i;

			for (i = 0; i < cells.length; i++) {
				if (cells[i].getAttribute('data-value') === '') {
					cells[i].style.backgroundColor = '';
					cells[i].style.color = '';
				} else {
					filled.push(cells[i]);
				}
			}

			if (!filled.length) continue;

			var values = filled.map(function(c) {
				return Number(c.getAttribute('data-value'));
			});
			var lo = Math.min.apply(null, values);
			var hi = Math.max.apply(null, values);

			for (i = 0; i < filled.length; i++) {
				var v = Number(filled[i].getAttribute('data-value'));
				var t = (hi === lo) ? 0 : (v - lo) / (hi - lo);
				filled[i].style.backgroundColor = mixColor(t);
				filled[i].style.color = '#ffffff';
			}
		}
	}
}

/* tab order: section 1 top-to-bottom, then section 2 top-to-bottom, then loop */
tbody.addEventListener('keydown', function(e) {
	if (e.key !== 'Tab') return;
	var inputs = getOrderedInputs();
	var idx = inputs.indexOf(document.activeElement);
	if (idx === -1) return;

	if (!e.shiftKey && idx === inputs.length - 1) {
		e.preventDefault();
		inputs[0].focus();
	} else if (e.shiftKey && idx === 0) {
		e.preventDefault();
		inputs[inputs.length - 1].focus();
	}
});

/* populate dropdown */
(function() {
	var slots = Object.keys(DATA);
	for (var i = 0; i < slots.length; i++) {
		var opt = document.createElement('option');
		opt.value = slots[i];
		opt.textContent = slots[i];
		slotSelect.appendChild(opt);
	}
	slotSelect.onchange = function() {
		render(slotSelect.value);
	};
	render(slots[0]);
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