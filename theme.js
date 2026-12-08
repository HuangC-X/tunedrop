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
    applyTheme(next, true);
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-theme-toggle]")) toggleTheme();
  });

  // Cross-tab sync: a theme change in another tab updates this one live.
  window.addEventListener("storage", function (e) {
    if (e.key === KEY && (e.newValue === "light" || e.newValue === "dark")) {
      applyTheme(e.newValue, false);
    }
  });

  // Sync buttons/meta with the theme the bootstrap already applied.
  applyTheme(document.documentElement.getAttribute("data-theme") || currentTheme(), false);

  window.TuneDropTheme = { get: currentTheme, apply: applyTheme, toggle: toggleTheme };
})();
