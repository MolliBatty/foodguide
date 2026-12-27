// A small star tab that opens a side panel of favorites
(() => {
    function load() {
        try {
            return JSON.parse(localStorage.getItem("magicalFavorites")) || [];
        } catch {
            return [];
        }
    }

    function add(parent, tag, text, className) {
        const element = document.createElement(tag);
        element.textContent = text;
        if (className) element.className = className;
        parent.appendChild(element);
        return element;
    }

    const tab = add(document.body, "button", "", "fav-tab");
    tab.type = "button";
    const panel = add(document.body, "aside", "", "fav-panel");
    panel.setAttribute("aria-label", "My favorites");
    const close = add(panel, "button", "Close", "fav-close");
    close.type = "button";
    add(panel, "h2", "My Favorites");
    const list = add(panel, "ul", "");
    add(panel, "a", "See all favorites", "fav-all").href = "favorites.html";

    function setOpen(open) {
        panel.classList.toggle("open", open);
        tab.setAttribute("aria-expanded", open);
    }

    function paint() {
        const saved = load();
        tab.textContent = "★ " + saved.length;
        tab.setAttribute("aria-label", "Show favorites, " + saved.length + " saved");
        tab.hidden = !saved.length;
        list.textContent = "";
        saved.forEach((item) => {
            const row = add(list, "li", "");
            add(row, "b", item.name);
            add(row, "span", item.restaurant);
        });
        if (!saved.length) setOpen(false);
    }

    tab.addEventListener("click", () => setOpen(!panel.classList.contains("open")));
    close.addEventListener("click", () => {
        setOpen(false);
        tab.focus();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setOpen(false);
    });

    // Runs after a star has saved or removed its food
    document.addEventListener("click", (event) => {
        if (!event.target.closest(".star")) return;
        paint();
        tab.classList.remove("bounce");
        void tab.offsetWidth; // restarts the bounce
        tab.classList.add("bounce");
    });

    setOpen(false);
    paint();
})();