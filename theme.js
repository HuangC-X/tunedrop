/* TuneDrop theme state — shared by all pages.
   The inline bootstrap in <head> already set data-theme before first paint;
   this file wires the toggle buttons, persists the choice, keeps open tabs
   in sync, and tells the page (e.g. the waveform) when the theme changes. */
(function () {
  var KEY = "tunedrop-theme";

  function systemTheme() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light" : "dark";
    } catch (e) {
      return "dark";
    }
  }

  function storedTheme() {
    try {
      var t = localStorage.getItem(KEY);
      return t === "light" || t === "dark" ? t : null;
    } catch (e) {
      return null;
    }
  }

  function currentTheme() {
    return storedTheme() || systemTheme();
  }

  function applyTheme(theme, persist) {
    if (theme !== "light" && theme !== "dark") theme = "dark";
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) {
      try { localStorage.setItem(KEY, theme); } catch (e) {}
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f7f5ef" : "#08090e");
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      var isLight = theme === "light";
      btn.setAttribute("aria-pressed", isLight ? "true" : "false");
      btn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
      var label = btn.querySelector(".theme-toggle-label");
      if (label) label.textContent = isLight ? "Light" : "Dark";
    });
    document.dispatchEvent(new CustomEvent("tunedrop-theme-change", { detail: { theme: theme } }));
  }

  function toggleTheme() {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    // Transient-only colour transition: add the class for the switch,
    // remove it right after, so first paint and idle pages never animate.
    var reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (!reduce) {
      document.documentElement.classList.add("theme-anim");
      setTimeout(function () { document.documentElement.classList.remove("theme-anim"); }, 320);
    }
    applyTheme(next, true);
  }

  // Scroll reveal (shared): sections fade/slide in once when scrolled
  // into view. Transform/opacity only; unobserve after revealing.
  // Threshold is deliberately tiny (0.02) with no bottom margin: a section
  // peeking into the viewport by a sliver must reveal, otherwise its
  // heading sits visible-but-pale at the bottom of the first screen while
  // the observer waits for 12% of a tall section to show.
  function initReveal() {
    var els = document.querySelectorAll("main section:not(.hero)");
    if (!els.length) return;
    var reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.02, rootMargin: "0px" });
    els.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
    // Safety net: if the observer never fires for a section that is
    // already (even partly) in the viewport at load, never leave it
    // invisible. Only in-viewport sections are force-revealed, so the
    // scroll-in animation of sections further down is untouched.
    setTimeout(function () {
      els.forEach(function (el) {
        if (el.classList.contains("in-view")) return;
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in-view");
      });
    }, 1000);
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-theme-toggle]")) toggleTheme();
  });

  // Cross-tab sync: a theme change in another tab updates this one live,
  // with the same transient transition as a manual toggle.
  window.addEventListener("storage", function (e) {
    if (e.key === KEY && (e.newValue === "light" || e.newValue === "dark")) {
      var reduce = false;
      try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (err) {}
      if (!reduce) {
        document.documentElement.classList.add("theme-anim");
        setTimeout(function () { document.documentElement.classList.remove("theme-anim"); }, 320);
      }
      applyTheme(e.newValue, false);
    }
  });

  // Sync buttons/meta with the theme the bootstrap already applied.
  applyTheme(document.documentElement.getAttribute("data-theme") || currentTheme(), false);

  initReveal();

  window.TuneDropTheme = { get: currentTheme, apply: applyTheme, toggle: toggleTheme };
})();
