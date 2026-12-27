// Marks Christmas foods wherever they appear, so christmas.css can color them
(() => {
    const names = new Set(
        [...disneylandFoods, ...dcaFoods].filter((food) => food.season === "Christmas").map((food) => food.name)
    );

    function mark() {
        document.querySelectorAll(".dish b, .chosen b, .pick b, .seasonal-row b, .fav-panel li b, #choices b").forEach((title) => {
            // The planner's picker puts the price after the name
            const name = title.textContent.replace(/ \$[\d.]+$/, "").trim();
            if (!names.has(name)) return;
            title.closest(".dish, .chosen, .pick, .seasonal-row, li, button").classList.add("christmas");
        });
        // The home page list reads "name, restaurant"
        document.querySelectorAll("#favorite-list li").forEach((row) => {
            if ([...names].some((name) => row.textContent.startsWith(name + ", "))) row.classList.add("christmas");
        });
    }

    new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });
    mark();
})();