(() => {
    const storageKey = "magicalFavorites";
    const homeList = document.getElementById("favorite-list");
    const cardGrid = document.getElementById("favorite-cards");

    function load() {
        try {
            return JSON.parse(localStorage.getItem(storageKey)) || [];
        } catch {
            return [];
        }
    }

    function save(list) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(list));
        } catch {
            alert("Your browser couldn’t save that favorite.");
        }
    }

    const idOf = (item) => [item.park, item.restaurant, item.name].join("|");
    const isSaved = (item) => load().some((saved) => idOf(saved) === idOf(item));

    function toggle(item) {
        const list = load();
        if (isSaved(item)) {
            save(list.filter((saved) => idOf(saved) !== idOf(item)));
        } else {
            const { name, restaurant, park, price, description } = item;
            save([...list, { name, restaurant, park, price, description }]);
        }
    }

    // Used by the food pages and the favorites page
    window.heartButton = (item, onChange) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "star";

        const paint = () => {
            const saved = isSaved(item);
            button.textContent = saved ? "★" : "☆";
            button.setAttribute("aria-label", (saved ? "Remove " : "Add ") + item.name + " favorite");
        };

        button.addEventListener("click", () => {
            toggle(item);
            paint();
            if (onChange) {
                onChange();
            }
        });

        paint();
        return button;
    };

    function line(parent, tag, text) {
        const element = document.createElement(tag);
        element.textContent = text;
        parent.appendChild(element);
        return element;
    }

    // Looks up the description, including for favorites saved earlier
    function describe(item) {
        const foods = [
            ...(typeof disneylandFoods === "undefined" ? [] : disneylandFoods),
            ...(typeof dcaFoods === "undefined" ? [] : dcaFoods)
        ];
        const match = foods.find((food) => idOf(food) === idOf(item));
        return (match ? match.description : item.description) || "";
    }

    function showFavorites() {
        const list = load();

        if (homeList) {
            homeList.textContent = "";
            list.forEach((item) => line(homeList, "li", item.name + ", " + item.restaurant));
            if (!list.length) {
                line(homeList, "li", "No favorites yet. Tap a star to add one.");
            }
        }

        if (cardGrid) {
            cardGrid.textContent = "";
            list.forEach((item) => {
                const card = line(cardGrid, "div", "");
                card.className = "pick fav";

                const head = line(card, "div", "");
                head.className = "fav-head";
                head.appendChild(window.heartButton(item, showFavorites));
                line(head, "b", item.name);
                line(head, "strong", item.price ? "$" + item.price.toFixed(2) : "");

                line(card, "span", item.restaurant + ", " + item.park).className = "fav-place";
                const about = describe(item);
                if (about) {
                    line(card, "p", about);
                }
            });
            if (!list.length) {
                line(cardGrid, "p", "No favorites yet. Tap a star to add one.");
            }
        }
    }

    window.showFavorites = showFavorites;
    showFavorites();
})();