(function () {
  var KEY = "veexoz.theme";

  function readTheme() {
    try {
      var stored = localStorage.getItem(KEY);
      return stored === "dark" || stored === "light" ? stored : "light";
    } catch (err) {
      return "light";
    }
  }

  function applyTheme(theme) {
    var next = theme === "dark" ? "dark" : "light";
    var root = document.documentElement;
    root.setAttribute("data-theme", next);
    root.style.colorScheme = next === "dark" ? "dark" : "light";
    root.style.background = next === "dark" ? "#080808" : "#f5f5f7";
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#4b0082" : "#bdff00");
    return next;
  }

  function persistTheme(theme) {
    try {
      localStorage.setItem(KEY, theme);
    } catch (err) {
      /* ignore quota / private mode */
    }
  }

  applyTheme(readTheme());

  window.VEEXOZ_THEME = {
    key: KEY,
    get: function () {
      return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    },
    set: function (theme) {
      var next = applyTheme(theme);
      persistTheme(next);
      return next;
    },
    toggle: function () {
      return this.set(this.get() === "dark" ? "light" : "dark");
    },
  };
})();
