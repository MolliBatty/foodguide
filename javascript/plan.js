(() => {
    const storageKey = "magicalDayPlan";
    const slots = ["Breakfast", "Lunch", "Dinner", "Snacks"];
    const byId = (id) => document.getElementById(id);
    const picker = byId("picker");

    // Snacks can be any food or drink
    const foods = [...cartFoods, ...disneylandFoods, ...dcaFoods].filter((food) => food.name);
    const isDrink = (food) =>
        [].concat(food.category).some((c) => c === "Beverage" || c === "Smoothie");

    // Meals show only foods tagged for them, never desserts. Snacks show everything.
    const fits = (food, slot) => {
        const meals = [].concat(food.meals || []);
        return slot === "Snacks" || (!isDrink(food) && meals.includes(slot) && !meals.includes("Dessert"));
    };

    let plan = { Breakfast: [], Lunch: [], Dinner: [], Snacks: [] };
    try {
        plan = { ...plan, ...JSON.parse(localStorage.getItem(storageKey)) };
    } catch {
        // Nothing usable saved, so start with an empty day
    }

    let slot = "";
    let swapIndex = null;
    let fresh = null; // the food just chosen, so only it pops in

    function add(parent, tag, text, className) {
        const element = document.createElement(tag);
        element.textContent = text;
        if (className) element.className = className;
        parent.appendChild(element);
        return element;
    }

    function button(parent, text, action) {
        const element = add(parent, "button", text);
        element.type = "button";
        element.addEventListener("click", action);
        return element;
    }

    const price = (food) => (food.price ? "$" + food.price.toFixed(2) : "");

    function save() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(plan));
        } catch {
            // The plan still works until the page is closed
        }
        show();
    }

    // A snack's "when": 0 is before breakfast, 1, 2 and 3 are after each meal
    const when = (snack) => snack.when ?? 3;

    function chosen(parent, name, food, index) {
        const row = add(parent, "div", "", food === fresh ? "chosen pop" : "chosen");
        add(row, "b", food.name);
        add(row, "strong", price(food));
        add(row, "span", food.restaurant + ", " + food.park);
        const actions = add(row, "div", "", "actions");
        button(actions, "Change", () => open(name, index));
        button(actions, "Remove", () => {
            plan[name].splice(index, 1);
            save();
        });
        return actions;
    }

    function move(snack, step) {
        snack.when = when(snack) + step;
        save();
    }

    function showSnacks(box, position) {
        plan.Snacks.forEach((snack, index) => {
            if (when(snack) !== position) return;
            const area = add(box, "div", "", "slot snack");
            add(area, "h4", "Snack");
            const actions = chosen(area, "Snacks", snack, index);
            const up = button(actions, "↑ Move up", () => move(snack, -1));
            const down = button(actions, "↓ Move down", () => move(snack, 1));
            up.disabled = position === 0;
            down.disabled = position === 3;
        });
    }

    function show() {
        const box = byId("plan");
        box.textContent = "";

        showSnacks(box, 0);
        slots.slice(0, 3).forEach((name, position) => {
            const area = add(box, "div", "", "slot " + name.toLowerCase());
            add(area, "h4", name);
            plan[name].forEach((food, index) => chosen(area, name, food, index));
            const label = plan[name].length ? "Add another" : "Choose " + name.toLowerCase();
            button(area, label, () => open(name, null)).className = "add";
            showSnacks(box, position + 1);
        });
        button(box, "Add a snack", () => open("Snacks", null)).className = "add add-snack";

        const total = slots.flatMap((name) => plan[name]).reduce((sum, food) => sum + (food.price || 0), 0);
        byId("total").textContent = "Estimated total: $" + total.toFixed(2);
    }

    function open(name, index) {
        slot = name;
        swapIndex = index;
        byId("picker-title").textContent = name;
        byId("find").value = "";
        list();
        picker.showModal();
    }

    // Ignores capitals, apostrophes, accents and symbols: "tianas" finds "Tiana’s"
    const clean = (text) =>
        String(text).normalize("NFD").replace(/[\u0300-\u036f'’®.!:]/g, "").toLowerCase();

    function list() {
        const words = clean(byId("find").value.trim());
        const park = byId("park").value;
        const box = byId("choices");
        box.textContent = "";

        const matches = (food) => clean([food.name, food.restaurant, food.category].join(" ")).includes(words);

        const found = foods.filter(
            (food) =>
                fits(food, slot) &&
                (!park || food.park === park) &&
                matches(food, words)
        );

        found.forEach((food) => {
            const choice = button(box, "", () => {
                const { name, restaurant, park, price } = food;
                const picked = { name, restaurant, park, price };
                if (swapIndex === null) {
                    plan[slot].push(picked);
                    fresh = picked;
                } else {
                    fresh = { ...picked, when: plan[slot][swapIndex].when };
                    plan[slot][swapIndex] = fresh;
                }
                picker.close();
                save();
                fresh = null;
            });
            add(choice, "b", food.name + " " + price(food));
            add(choice, "span", food.restaurant + ", " + food.park);
            if (food.season) add(choice, "span", food.season + " item");
        });

        if (!found.length) {
            const elsewhere = foods.some((food) => (!park || food.park === park) && matches(food));
            add(box, "p", elsewhere
                ? "Nothing matching is tagged for " + slot.toLowerCase() + ". Look under Add a snack to see all foods and drinks."
                : "No matches. Try another word or choose both parks.");
        }
    }

    byId("find").addEventListener("input", list);
    byId("park").addEventListener("change", list);
    byId("close").addEventListener("click", () => picker.close());
    byId("clear").addEventListener("click", () => {
        slots.forEach((name) => (plan[name] = []));
        save();
    });

    show();
})();