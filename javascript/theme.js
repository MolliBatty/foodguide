// Starts with the device setting, then remembers the person's choice
(() => {
    const root = document.documentElement;
    let saved = null;
    try {
        saved = localStorage.getItem("magicalTheme");
    } catch {
        // Storage is off, so follow the device
    }
    const device = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    root.dataset.theme = saved || device;

    document.addEventListener("DOMContentLoaded", () => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "theme-toggle";
        const paint = () => {
            const dark = root.dataset.theme === "dark";
            button.textContent = dark ? "☀️" : "🌙";
            button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
        };
        button.addEventListener("click", () => {
            root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
            try {
                localStorage.setItem("magicalTheme", root.dataset.theme);
            } catch {
                // The choice lasts until the page is closed
            }
            paint();
        });
        paint();
        document.querySelector("header nav").appendChild(button);
    });
})();