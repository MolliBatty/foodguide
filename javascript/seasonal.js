// Christmas food pop-up, opened by the side tab
(() => {
    const tab = document.getElementById("seasonal-tab");
    const foods = [...disneylandFoods, ...dcaFoods].filter((food) => food.season === "Christmas");

    function add(parent, tag, text, className) {
        const element = document.createElement(tag);
        element.textContent = text;
        if (className) element.className = className;
        parent.appendChild(element);
        return element;
    }

    // Saves to the same place Plan Your Day reads from
    function addToPlan(food, slot) {
        try {
            const plan = { Breakfast: [], Lunch: [], Dinner: [], Snacks: [],
                ...JSON.parse(localStorage.getItem("magicalDayPlan")) };
            const { name, restaurant, park, price } = food;
            plan[slot].push({ name, restaurant, park, price });
            localStorage.setItem("magicalDayPlan", JSON.stringify(plan));
            return true;
        } catch {
            alert("Your browser couldn’t save that to your plan.");
            return false;
        }
    }

    // Drinks can only be snacks, and desserts are never meals
    function planPicker(row, food) {
        const drink = [].concat(food.category).includes("Beverage");
        const meals = [].concat(food.meals || []);
        const slots = ["Breakfast", "Lunch", "Dinner"].filter(
            (meal) => !drink && meals.includes(meal) && !meals.includes("Dessert")
        );
        const select = add(row, "select", "");
        select.setAttribute("aria-label", "Add " + food.name + " to your plan");
        const first = add(select, "option", "Add to plan");
        first.value = "";
        [...slots, "Snacks"].forEach((slot) => add(select, "option", slot));
        select.addEventListener("change", () => {
            if (select.value && addToPlan(food, select.value)) {
                first.textContent = "Added ✓";
            }
            select.value = "";
        });
    }

    const popup = add(document.body, "dialog", "", "seasonal-popup");
    popup.setAttribute("aria-label", "Christmas foods");
    const close = add(popup, "button", "Close", "seasonal-close");
    close.type = "button";
    close.addEventListener("click", () => popup.close());
    add(popup, "h3", "Christmas foods");
    const list = add(popup, "div", "");

    function show() {
        list.textContent = "";
        ["Disneyland", "Disney California Adventure"].forEach((park) => {
            add(list, "h4", park);
            foods.filter((food) => food.park === park).forEach((food) => {
                const row = add(list, "div", "", "seasonal-row");
                row.appendChild(heartButton(food, window.showFavorites));
                add(row, "b", food.name);
                add(row, "span", food.restaurant + (food.price ? ", $" + food.price.toFixed(2) : ""));
                planPicker(row, food);
            });
        });
    }

    tab.addEventListener("click", () => {
        show();
        popup.showModal();
    });
})();