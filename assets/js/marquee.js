/**
 * Marquezy — Frontend JS
 * Vanilla JS. No jQuery. No JSX.
 *
 * Every scrolling line is a `.marquezy-loop` element: .marquezy-loop > .marquezy-track > .marquezy-group > .marquezy-cycle.
 * The track holds [group A][group B]; CSS animates translateX(-50%) (reversed for `.marquezy-row--right`).
 * JS only fills group A to cover the line width, mirrors it into B and sets --marquezy-duration.
 * One ResizeObserver per loop rebuilds when the line width or the content width (web fonts) changes.
 *
 * Bars (.marquezy-bar: the global bar #marquezy-bar and bars added by extensions) additionally get
 * placement, sticky, pause and close behavior, configured by their data-marquezy-* attributes.
 * window.marquezy.initLoop(el) is used by the block editor preview.
 */
;(function () {
	'use strict';

	/* ═══════════════════════════════════════
	 * LOOP (global bar and block rows)
	 * ═══════════════════════════════════════ */
	var io = typeof IntersectionObserver !== 'undefined'
		? new IntersectionObserver(function (entries) {
			entries.forEach(function (e) {
				e.target.classList.toggle('is-marquezy-offscreen', !e.isIntersecting);
			});
		})
		: null;

	function makeClone(node) {
		var c = node.cloneNode(true);
		c.setAttribute('aria-hidden', 'true');
		c.setAttribute('inert', ''); // clones are not focusable / not announced
		return c;
	}

	/**
	 * @param {Element} root .marquezy-loop element
	 * @return {Function} destroy — restores the original markup and removes observers
	 */
	function initLoop(root) {
		if (root.__marquezyDestroy) return root.__marquezyDestroy;

		var track  = root.querySelector('.marquezy-track');
		var groupA = track && track.querySelector('.marquezy-group');
		var cycle  = groupA && groupA.querySelector('.marquezy-cycle');
		if (!cycle) return function () {};

		var speedEl      = root.closest('[data-marquezy-speed]');
		var speedDesktop = Math.max(5, parseFloat(speedEl && speedEl.getAttribute('data-marquezy-speed')) || 60);
		var mobileEl     = root.closest('[data-marquezy-speed-mobile]');
		var speedMobile  = mobileEl ? Math.max(5, parseFloat(mobileEl.getAttribute('data-marquezy-speed-mobile')) || speedDesktop) : 0;
		var lastViewport = 0;
		var lastCycle    = 0;
		var frame        = 0;
		var ro           = null;
		var win          = root.ownerDocument.defaultView || window;
		var mobileQuery  = speedMobile && win.matchMedia
			? win.matchMedia('(max-width: ' + (parseInt(mobileEl.getAttribute('data-marquezy-bp'), 10) || 768) + 'px)')
			: null;

		function build() {
			frame = 0;
			// Layout sizes (offsetWidth / clientWidth) ignore transforms — tilted rows are measured unrotated.
			var viewport = root.clientWidth;
			var cycleW   = cycle.offsetWidth;
			if (!viewport || !cycleW) return; // hidden — the observer calls again when shown
			if (viewport === lastViewport && cycleW === lastCycle) return;
			lastViewport = viewport;
			lastCycle    = cycleW;
			var speed    = mobileQuery && mobileQuery.matches ? speedMobile : speedDesktop;

			// Group A must be at least as wide as the line.
			var need = Math.max(1, Math.ceil((viewport + 1) / cycleW)); // +1px: offsetWidth is rounded
			while (groupA.children.length < need) groupA.appendChild(makeClone(cycle));
			while (groupA.children.length > need) groupA.removeChild(groupA.lastElementChild);

			var groupB = makeClone(groupA);
			if (track.children[1]) track.replaceChild(groupB, track.children[1]);
			else track.appendChild(groupB);

			root.style.setProperty('--marquezy-duration', (need * cycleW / speed).toFixed(3) + 's');
			root.classList.add('is-marquezy-ready');
		}

		function schedule() {
			if (!frame) frame = win.requestAnimationFrame(build);
		}

		if (typeof win.ResizeObserver !== 'undefined') {
			ro = new win.ResizeObserver(schedule);
			ro.observe(root);  // line width, display:none ↔ visible
			ro.observe(cycle); // content width (web fonts loaded)
		} else {
			win.addEventListener('resize', schedule);
		}
		if (io && root.ownerDocument === document) io.observe(root);
		schedule();
		if (watchSchedule) watchSchedule(root);

		root.__marquezyDestroy = function () {
			if (frame) win.cancelAnimationFrame(frame);
			if (ro) ro.disconnect(); else win.removeEventListener('resize', schedule);
			if (io) io.unobserve(root);
			while (groupA.children.length > 1) groupA.removeChild(groupA.lastElementChild);
			while (track.children.length > 1) track.removeChild(track.lastElementChild);
			root.classList.remove('is-marquezy-ready', 'is-marquezy-offscreen');
			root.style.removeProperty('--marquezy-duration');
			delete root.__marquezyDestroy;
		};
		return root.__marquezyDestroy;
	}

	var watchSchedule = null; // set by the schedule code below

	window.marquezy = { initLoop: initLoop };

	/* ═══════════════════════════════════════
	 * GLOBAL BAR
	 * ═══════════════════════════════════════ */
	function isBarLike(el) {
		return !!el && el.classList && (el.classList.contains('marquezy-bar') || el.classList.contains('marquezy-bar-placeholder'));
	}

	function initBar(marquee) {
		if (marquee.__marquezyBar) return;
		marquee.__marquezyBar = true;

		// Pages cached before the update to 1.1.0 still carry the bar's 1.0.0 markup: its settings
		// are in the "marquezyConfig" global instead of data attributes.
		var legacy = (!marquee.hasAttribute('data-marquezy-flag') && window.marquezyConfig) || {};

		var flag = marquee.getAttribute('data-marquezy-flag') || 'marquezy-closed';
		if (document.documentElement.classList.contains(flag)) { // flagged in <head>
			marquee.remove();
			return;
		}

		var cfg = {
			stickyMode:     marquee.getAttribute('data-marquezy-sticky') || legacy.stickyMode || 'scroll',
			headerSelector: marquee.getAttribute('data-marquezy-header') || legacy.headerSelector || '',
			closePersist:   marquee.getAttribute('data-marquezy-persist') || legacy.closePersist || 'session',
			contentHash:    marquee.getAttribute('data-marquezy-hash') || legacy.contentHash || '',
			closeKey:       marquee.getAttribute('data-marquezy-key') || 'marquezy_closed'
		};
		var pos      = marquee.getAttribute('data-marquezy-pos');
		var cleanups = [];
		var HEADER_SELECTORS = [
			'header.wp-block-template-part',
			'.elementor-location-header',
			'#Header_wrapper', '.fusion-header-wrapper',
			'#masthead', '.site-header', '#site-header', '#header',
			'header[role="banner"]', 'body > header', 'header'
		];

		// Removes the bar and everything it attached (also used by extensions).
		marquee.__marquezyRemove = function () {
			while (cleanups.length) cleanups.pop()();
			marquee.remove();
		};

		var header = place();
		cleanups.push(initLoop(marquee));
		initSticky();
		initPause();
		initClose();

		/* Placement */
		function isHeaderCandidate(el) {
			return el !== marquee && !isBarLike(el) &&
				!el.contains(marquee) &&
				!marquee.contains(el) &&
				!el.closest('main, article, [role="main"]');
		}

		function findHeader() {
			if (cfg.headerSelector) {
				try {
					var custom = document.querySelector(cfg.headerSelector);
					if (custom && isHeaderCandidate(custom)) return custom;
				} catch (e) { /* invalid selector — fall back to auto-detect */ }
			}
			for (var i = 0; i < HEADER_SELECTORS.length; i++) {
				var list = document.querySelectorAll(HEADER_SELECTORS[i]);
				for (var j = 0; j < list.length; j++) {
					if (isHeaderCandidate(list[j])) return list[j];
				}
			}
			return null;
		}

		function place() {
			// Placed by the server right after the header template part (after other bars placed there).
			if (pos === 'header') {
				var prev = marquee.previousElementSibling;
				while (isBarLike(prev)) prev = prev.previousElementSibling;
				return prev;
			}
			// Other positions (set by extensions) stay where they were printed and do not follow the header.
			if (pos !== 'body' && pos !== 'footer') return null;
			var h = findHeader();
			if (h) {
				var after = h;
				while (isBarLike(after.nextElementSibling) && after.nextElementSibling !== marquee) after = after.nextElementSibling;
				if (after.nextElementSibling !== marquee) after.after(marquee);
			} else if (pos === 'footer') {
				document.body.prepend(marquee);
			}
			return h;
		}

		/* Sticky */
		function findStickyElement(el) {
			if (!el) return null;
			var candidates = [el, el.firstElementChild, el.parentElement];
			for (var i = 0; i < candidates.length; i++) {
				var c = candidates[i];
				if (!c || c === document.body || c === marquee) continue;
				var pos = window.getComputedStyle(c).position;
				if (pos === 'sticky' || pos === 'fixed') return c;
			}
			return null;
		}

		function initSticky() {
			var mode = cfg.stickyMode;
			if (mode !== 'always' && mode !== 'smart') return;

			var stickyHeader = findStickyElement(header);
			var adminBar     = document.getElementById('wpadminbar');
			var barFixed     = false;
			var ticking      = false;
			var stuck        = false;
			var ph           = null;

			function refreshBar() {
				barFixed = !!adminBar && window.getComputedStyle(adminBar).position === 'fixed';
			}

			function topOffset() {
				var el = stickyHeader || (barFixed ? adminBar : null);
				return el ? Math.max(0, Math.round(el.getBoundingClientRect().bottom)) : 0;
			}

			if (mode === 'smart') {
				// Placeholder sits before the marquee: its top is always the marquee's natural top.
				ph = document.createElement('div');
				ph.className = 'marquezy-bar-placeholder';
				ph.setAttribute('aria-hidden', 'true');
				marquee.parentNode.insertBefore(ph, marquee);
			}

			function update() {
				ticking = false;
				var top = topOffset();

				if (mode === 'always') {
					marquee.style.setProperty('--marquezy-top', top + 'px');
					return;
				}

				// smart: read first, then write
				var naturalTop = ph.getBoundingClientRect().top;
				var height     = marquee.offsetHeight;
				if (naturalTop < top) {
					if (!stuck) {
						stuck = true;
						ph.style.height = height + 'px';
						marquee.classList.add('marquezy-bar--stuck');
					}
					marquee.style.setProperty('--marquezy-top', top + 'px');
				} else if (stuck) {
					stuck = false;
					ph.style.height = '';
					marquee.classList.remove('marquezy-bar--stuck');
				}
			}

			function requestUpdate() {
				if (!ticking) {
					ticking = true;
					requestAnimationFrame(update);
				}
			}

			function onResize() {
				refreshBar();
				requestUpdate();
			}

			refreshBar();
			update();

			// "always" without a sticky header / fixed admin bar has a constant top — no scroll work.
			var needsScroll = mode === 'smart' || !!stickyHeader || barFixed;
			if (needsScroll) window.addEventListener('scroll', requestUpdate, { passive: true });
			window.addEventListener('resize', onResize, { passive: true });

			cleanups.push(function () {
				window.removeEventListener('scroll', requestUpdate);
				window.removeEventListener('resize', onResize);
				if (ph) ph.remove();
			});
		}

		/* Pause button */
		function initPause() {
			var btn = marquee.querySelector('.marquezy-pause');
			if (!btn) return;
			btn.addEventListener('click', function () {
				var paused = marquee.classList.toggle('marquezy-bar--paused');
				btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
			});
		}

		/* Close — remembered per content hash: new announcements show up again */
		function initClose() {
			var btn = marquee.querySelector('.marquezy-close');
			if (!btn) return;
			btn.addEventListener('click', function (e) {
				e.preventDefault();
				persistClose();
				marquee.__marquezyRemove();
			}, { once: true });
		}

		function persistClose() {
			var k    = cfg.closeKey;
			var hash = cfg.contentHash || '';
			try {
				if ((cfg.closePersist || 'session') === 'session') {
					sessionStorage.setItem(k, hash);
				} else {
					var days = cfg.closePersist === 'week' ? 7 : 1;
					localStorage.setItem(k, hash + '|' + (Date.now() + days * 864e5));
				}
			} catch (e) { /* storage blocked */ }
		}
	}

	/* ═══════════════════════════════════════
	 * BOOT
	 * ═══════════════════════════════════════ */
	// Themes without wp_body_open(): top bars were printed in the footer.
	document.querySelectorAll('[data-marquezy-move="top"]').forEach(function (bar) {
		if (document.body.firstElementChild !== bar) document.body.prepend(bar);
	});

	var bars = document.querySelectorAll('.marquezy-bar');
	for (var b = 0; b < bars.length; b++) initBar(bars[b]);

	// Shortcodes with a close button. The inline check after each one already removed those closed
	// before; this repeats it where builders strip inline scripts.
	function storedClosed(k, hash) {
		try {
			var l = (localStorage.getItem(k) || '').split('|');
			return sessionStorage.getItem(k) === hash || (l[0] === hash && Date.now() < +l[1]);
		} catch (e) { return false; }
	}
	function initClosable(wrap) {
		if (wrap.__marquezyClosable) return;
		wrap.__marquezyClosable = true;
		var k       = wrap.getAttribute('data-marquezy-key') || '';
		var hash    = wrap.getAttribute('data-marquezy-hash') || '';
		var persist = wrap.getAttribute('data-marquezy-persist') || 'session';
		if (storedClosed(k, hash)) { wrap.remove(); return; }
		var btn = wrap.querySelector('.marquezy-block-close');
		if (!btn) return;
		btn.addEventListener('click', function (e) {
			e.preventDefault();
			try {
				if (persist === 'session') sessionStorage.setItem(k, hash);
				else localStorage.setItem(k, hash + '|' + (Date.now() + (persist === 'week' ? 7 : 1) * 864e5));
			} catch (err) { /* storage blocked */ }
			wrap.remove();
		}, { once: true });
	}
	document.querySelectorAll('.marquezy-closable').forEach(initClosable);

	// Bottom bars cover the end of the page — a spacer as tall as the visible one keeps it reachable.
	var bottoms = Array.prototype.slice.call(document.querySelectorAll('.marquezy-bar--pos-bottom'));
	if (bottoms.length && typeof ResizeObserver !== 'undefined') {
		var spacer = document.createElement('div');
		spacer.className = 'marquezy-bottom-spacer';
		spacer.setAttribute('aria-hidden', 'true');
		document.body.appendChild(spacer);
		var syncSpacer = function () {
			var h = 0;
			bottoms.forEach(function (bar) { if (bar.isConnected) h = Math.max(h, bar.offsetHeight); });
			spacer.style.setProperty('--marquezy-bottom-space', h + 'px');
		};
		var spacerRo = new ResizeObserver(syncSpacer);
		bottoms.forEach(function (bar) { spacerRo.observe(bar); });
		new MutationObserver(syncSpacer).observe(document.body, { childList: true });
	}
	window.marquezy.initBar = initBar;
	window.marquezy.removeBar = function (el) {
		if (el && el.__marquezyRemove) el.__marquezyRemove(); else if (el) el.remove();
	};

	function initRows(scope) {
		var loops = scope.querySelectorAll ? scope.querySelectorAll('.marquezy-row.marquezy-loop') : [];
		for (var i = 0; i < loops.length; i++) {
			if (!loops[i].__marquezyDestroy) initLoop(loops[i]);
		}
		if (scope.matches && scope.matches('.marquezy-row.marquezy-loop') && !scope.__marquezyDestroy) initLoop(scope);
		if (scope.querySelectorAll) scope.querySelectorAll('.marquezy-closable').forEach(initClosable);
		if (scope.matches && scope.matches('.marquezy-closable')) initClosable(scope);
	}
	initRows(document);

	/* ═══════════════════════════════════════
	 * SCHEDULE — start, end and "{countdown}" of the global bar
	 * Checked here every second, so pages served from a cache follow the clock.
	 * (Elements carry these attributes only when Marquezy itself applies the schedule.)
	 * ═══════════════════════════════════════ */
	(function () {
		var SCHEDULED = '[data-marquezy-from], [data-marquezy-until]';
		var COUNTERS  = '.marquezy-countdown[data-marquezy-to]';
		var docs      = []; // documents with something to watch (the page; the editor's canvas)
		var timer     = 0;

		var dayLabel = (window.marquezyL10n && window.marquezyL10n.days) || '%dd';
		function pad(n) { return (n < 10 ? '0' : '') + n; }
		function format(ms) {
			var sec  = Math.max(0, Math.floor(ms / 1000));
			var days = Math.floor(sec / 86400);
			sec %= 86400;
			var time = pad(Math.floor(sec / 3600)) + ':' + pad(Math.floor(sec % 3600 / 60)) + ':' + pad(sec % 60);
			return days ? dayLabel.replace('%d', days) + ' ' + time : time;
		}
		function remove(el) {
			if (el.classList.contains('marquezy-bar')) {
				window.marquezy.removeBar(el);
				return;
			}
			var block = el.closest('.marquezy-block');
			if (el.__marquezyDestroy) el.__marquezyDestroy();
			el.remove();
			// The global bar's row was the block's only content: no empty band left behind.
			if (block && !block.querySelector('.marquezy-loop')) block.remove();
		}
		function tick() {
			var now = Date.now();
			docs = docs.filter(function (doc) { return !!doc.defaultView; });
			docs.forEach(function (doc) {
				var counters = doc.querySelectorAll(COUNTERS); // clones included
				for (var i = 0; i < counters.length; i++) {
					var text = format(+counters[i].getAttribute('data-marquezy-to') - now);
					if (counters[i].textContent !== text) counters[i].textContent = text;
				}
				var list = doc.querySelectorAll(SCHEDULED);
				for (var j = 0; j < list.length; j++) {
					var el    = list[j];
					var until = +el.getAttribute('data-marquezy-until');
					if (until && now >= until) {
						remove(el);
						continue;
					}
					var from = +el.getAttribute('data-marquezy-from');
					if (from && now >= from) {
						el.removeAttribute('data-marquezy-from');
						el.classList.remove('marquezy-bar--scheduled', 'marquezy-row--scheduled');
					}
				}
			});
		}
		// Called for the page and for every line that starts later (inserted content, editor previews).
		watchSchedule = function (root) {
			var doc = root.ownerDocument || root;
			if (docs.indexOf(doc) === -1) {
				if (!doc.querySelector(SCHEDULED) && !doc.querySelector(COUNTERS)) return;
				docs.push(doc);
			}
			tick();
			if (!timer) timer = window.setInterval(tick, 1000);
		};
		watchSchedule(document);
	})();

	// Rows added later (page-builder previews, AJAX content, popups) start too.
	if (typeof MutationObserver !== 'undefined' && document.body) {
		var pending = [];
		var queued  = false;
		new MutationObserver(function (records) {
			for (var r = 0; r < records.length; r++) {
				var added = records[r].addedNodes;
				for (var n = 0; n < added.length; n++) {
					var node = added[n];
					// Skip our own clones (inside a track) and non-elements.
					if (node.nodeType === 1 && !(node.closest && node.closest('.marquezy-track'))) pending.push(node);
				}
			}
			if (pending.length && !queued) {
				queued = true;
				requestAnimationFrame(function () {
					queued = false;
					var list = pending.splice(0);
					for (var k = 0; k < list.length; k++) {
						if (list[k].isConnected) initRows(list[k]);
					}
				});
			}
		}).observe(document.body, { childList: true, subtree: true });
	}
})();
