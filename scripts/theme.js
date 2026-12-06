
/* ============================================================
   SMARTTRACK - THEME CONTROLLER
   Light mode / Dark mode
   ============================================================ */

(() => {
  "use strict";

  const STORAGE_KEY = "smarttrack-theme";

  const root = document.documentElement;
  const themeButton = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.querySelector(".theme-label");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  // Read the saved preference.
  function getSavedTheme() {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY);

      if (savedTheme === "dark" || savedTheme === "light") {
        return savedTheme;
      }
    } catch (error) {
      console.warn("Theme preference could not be loaded.", error);
    }

    return "light";
  }

  // Apply the selected theme.
  function applyTheme(theme) {
    const selectedTheme = theme === "dark" ? "dark" : "light";
    const isDark = selectedTheme === "dark";

    root.dataset.theme = selectedTheme;

    if (themeButton) {
      themeButton.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
      );

      themeButton.setAttribute("aria-pressed", String(isDark));

      themeButton.title = isDark
        ? "Switch to light theme"
        : "Switch to dark theme";
    }

    if (themeIcon) {
      themeIcon.textContent = isDark ? "☀️" : "🌙";
    }

    if (themeLabel) {
      themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
    }

    if (themeMeta) {
      themeMeta.setAttribute(
        "content",
        isDark ? "#101B29" : "#F3F6F9"
      );
    }
  }

  // Save the user's preference.
  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      console.warn("Theme preference could not be saved.", error);
    }
  }

  // Set the saved theme when the page loads.
  applyTheme(getSavedTheme());

  // Switch themes when the button is clicked.
  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const currentTheme = root.dataset.theme || "light";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";

      saveTheme(nextTheme);
      applyTheme(nextTheme);
    });
  }

  // Make theme functions available to other scripts if needed.
  window.SmartTrackTheme = {
    applyTheme,
    getTheme: () => root.dataset.theme || "light"
  };
})();
