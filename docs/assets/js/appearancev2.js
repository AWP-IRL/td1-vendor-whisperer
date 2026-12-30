(() => {
	"use strict";

	let slideIndex = 1;
	showSlides(slideIndex);

	// Next/previous controls
	function plusSlides(n) {
		showSlides(slideIndex += n);
	}

	// Thumbnail image controls
	function currentSlide(n) {
		showSlides(slideIndex = n);
	}

	function showSlides(n) {
		let i;
		let slides = document.getElementsByClassName("mySlides");
		let dots = document.getElementsByClassName("dot");
		if (n > slides.length) {
			slideIndex = 1
		}
		if (n < 1) {
			slideIndex = slides.length
		}
		for (i = 0; i < slides.length; i++) {
			slides[i].style.display = "none";
		}
		for (i = 0; i < dots.length; i++) {
			dots[i].className = dots[i].className.replace(" active", "");
		}
		slides[slideIndex - 1].style.display = "block";
		dots[slideIndex - 1].className += " active";
	}

	// Timestamp and countdown calculation
	function getTimeZoneDisplayName(zoneNameFormat = "short") {
		let formatter = new Intl.DateTimeFormat(undefined, {
			timeZoneName: zoneNameFormat
		});
		return formatter.formatToParts(Date.now())
			.find(part => part.type === "timeZoneName")['value'];
	}

	var strUTC = document.getElementById('appstamp').innerHTML;
	var dtmUTC = new Date(strUTC);
	var msUTC = dtmUTC.getTime();
	var strCDLoc = 'appcount';
	countDownOut(msUTC, strCDLoc);
	var dtmUTCOut = '' + dtmUTC.getUTCFullYear() + '-' + ('0' + (dtmUTC.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + dtmUTC.getUTCDate()).slice(-2) + ' ' + dtmUTC.getUTCHours() + ':' + ('0' + dtmUTC.getUTCMinutes()).slice(-2) + ' UTC'
	var strUTZOut = '' + dtmUTC.getFullYear() + '-' + ('0' + (dtmUTC.getMonth() + 1)).slice(-2) + '-' + ('0' + dtmUTC.getDate()).slice(-2) + ' ' + dtmUTC.getHours() + ':' + ('0' + dtmUTC.getMinutes()).slice(-2) + ' UTC' + dtmUTC.getTimezoneOffset() / -60 + ' (' + getTimeZoneDisplayName('short') + ')';
	document.getElementById('appstamp').innerHTML = dtmUTCOut + ' / ' + strUTZOut;

	// Function that updates the countdown
	function countDownOut(toDate, toElement) {
		// Update the count down every 1 second
		var x = setInterval(
			function() {

				// Get today's date and time
				var now = new Date().getTime();

				// Find the distance between now and the count down date
				var distance = toDate - now;

				// Time calculations for days, hours, minutes and seconds
				var days = Math.floor(distance / (1000 * 60 * 60 * 24));
				var hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
				var minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
				var seconds = Math.floor((distance % (1000 * 60)) / 1000);

				// Output the result in an element with id="dacount"
				document.getElementById(toElement).innerHTML = 'Restock will occur in ' + days + ":" + ("0" + hours).slice(-2) + ":" + ("0" + minutes).slice(-2) + ":" + ("0" + seconds).slice(-2);

				// If the count down is over, write some text 
				if (distance < 0) {
					clearInterval(x);
					document.getElementById(toElement).innerHTML = "Information update in progress";
				}
			}, 1000);
	}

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