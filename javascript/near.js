// Fixes spelling differences such as "Main U.S.A." and "new Orleans Square"
const clean = (text) => text.toLowerCase().replace(/['’.,!:]/g, "");
const landKey = (land) => clean(land).startsWith("main") ? "main street usa" : clean(land);

// An item's land or category can be one value or a list
const landsOf = (item) => [].concat(item.land).map(landKey);

const foods = [...disneylandFoods, ...dcaFoods, ...cartFoods].filter((item) => item.name && item.land);

// One display name per land
const lands = new Map();
foods.forEach((item) => {
    [].concat(item.land).forEach((land) => {
        const key = landKey(land);
        if (!lands.has(key)) {
            lands.set(key, key === "main street usa" ? "Main Street, U.S.A." : land[0].toUpperCase() + land.slice(1));
        }
    });
});

const search = document.getElementById("search");
const areas = document.getElementById("areas");
const status = document.getElementById("status");
const results = document.getElementById("results");

function add(parent, tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) {
        element.className = className;
    }
    parent.appendChild(element);
    return element;
}

const main = search.parentNode;

function price(item) {
    return item.price ? "$" + item.price.toFixed(2) : "";
}

// One simple menu line
function addDish(parent, item, place) {
    const row = add(parent, "div", "", "dish");
    add(row, "b", item.name);
    add(row, "strong", price(item));
    if (place) {
        add(row, "span", place);
    }
    if (item.description) {
        add(row, "span", item.description);
    }
    if (item.season) {
        add(row, "span", item.season + " item");
    }
    row.prepend(heartButton(item));
}

// Meal filter, used with both location and craving
const chosenMeals = new Set();
let current = null;
const mealOk = (item) =>
    !chosenMeals.size || [].concat(item.meals || []).some((meal) => chosenMeals.has(meal));

const filter = add(main, "div", "", "meal-filter");
main.insertBefore(filter, status);
add(filter, "p", "✨ Which feast is calling?");

["Breakfast", "Lunch", "Dinner", "Dessert", "Snack"].forEach((meal) => {
    const row = add(filter, "label", "");
    const box = add(row, "input", "");
    box.type = "checkbox";
    add(row, "span", meal);
    box.addEventListener("change", () => {
        if (box.checked) {
            chosenMeals.add(meal);
        } else {
            chosenMeals.delete(meal);
        }
        if (current) {
            current();
        }
    });
});

// Box that holds the title and the restaurant list
const box = add(main, "div", "");
main.insertBefore(box, status);
box.append(status, results);

const back = add(main, "button", "Back to start", "back");
back.type = "button";
main.insertBefore(back, search);

function showStart() {
    current = null;
    box.className = "";
    search.value = "";
    results.textContent = "";
    status.textContent = "";
    areas.hidden = false;
    filter.hidden = true;
    back.hidden = true;
}

// Hides the choices so only the results show
function showResults(message) {
    box.className = "";
    results.textContent = "";
    status.textContent = message;
    areas.hidden = true;
    filter.hidden = false;
    back.hidden = false;
}

// Results for a ride or land, grouped by restaurant
function showPlaces(allItems, message) {
    current = () => showPlaces(allItems, message);
    const items = allItems.filter(mealOk);
    showResults(message);
    box.className = "near-box";
    if (!items.length) {
        add(results, "p", "Nothing matches that meal here.");
    }
    const restaurants = new Map();
    items.forEach((item) => {
        const key = item.restaurant + "|" + landsOf(item)[0];
        if (!restaurants.has(key)) {
            restaurants.set(key, []);
        }
        restaurants.get(key).push(item);
    });

    restaurants.forEach((menu) => {
        const group = add(results, "details", "", "restaurant");
        const title = add(group, "summary", menu[0].restaurant);
        add(title, "small", lands.get(landsOf(menu[0])[0]) + ", " + menu[0].park);
        menu.forEach((item) => addDish(group, item));
    });
}

// Results for a meal or craving
function showDishes(title, test) {
    current = () => showDishes(title, test);
    const found = foods.filter(test).filter(mealOk);
    search.value = "";
    showResults(title + ": " + found.length + " options");
    found.forEach((item) => {
        addDish(results, item, item.restaurant + ", " + lands.get(landsOf(item)[0]) + ", " + item.park);
    });
}

// Start screen instructions
add(areas, "p", "Choose where you are or what you’re craving. Then check a meal to narrow your results, and tap a star to save a favorite. Disclaimer: Not every restaurant is listed. Kids meals are not listed.", "how-to");

// Ride and land dropdown
const dropdown = add(areas, "details", "", "dropdown");
dropdown.name = "start";
add(dropdown, "summary", "Where are you?");
const menu = add(dropdown, "div", "", "menu");

function addSpot(text, key, className) {
    const option = add(menu, "button", text, className);
    option.type = "button";
    option.addEventListener("click", () => {
        search.value = "";
        dropdown.open = false;
        showPlaces(foods.filter((item) => landsOf(item).includes(key)), "Food near " + text);
    });
}

["Disneyland", "Disney California Adventure"].forEach((park) => {
    add(menu, "p", park);
    lands.forEach((name, key) => {
        if (!foods.some((item) => item.park === park && landsOf(item).includes(key))) {
            return;
        }
        addSpot(name, key, "land");
        const rides = places.filter((place) => landKey(place.location) === key).map((place) => place.name);
        new Set(rides).forEach((ride) => addSpot(ride, key, "ride"));
    });
});

// A dropdown of meals or cravings
function addChoices(title, choices) {
    const box = add(areas, "details", "", "dropdown");
    box.name = "start";
    add(box, "summary", title);
    const list = add(box, "div", "", "menu");
    choices.forEach(([text, test]) => {
        const button = add(list, "button", text);
        button.type = "button";
        button.addEventListener("click", () => {
            box.open = false;
            showDishes(text, test);
        });
    });
}

const hasMeal = (meal) => (item) => [].concat(item.meals || []).includes(meal);
const hasWord = (word) => (item) =>
    [item.name, ...[].concat(item.category)].some((text) => (" " + clean(text)).includes(" " + word));

addChoices("What are you craving?", [
    ["Pizza", hasWord("pizza")],
    ["Burritos", hasWord("burrito")],
    ["Burgers", hasWord("burger")],
    ["Tacos", hasWord("taco")],
    ["Chicken", hasWord("chicken")],
    ["Sandwiches", hasWord("sandwich")],
    ["Pasta", hasWord("pasta")],
    ["Churros", hasWord("churro")],
    ["Popcorn", hasWord("popcorn")],
    ["Ice cream", hasWord("ice cream")],
    ["Beverages", (item) => [].concat(item.category).some((c) => c === "Beverage" || c === "Smoothie")]
]);

// Buttons to see everything in one park or both
add(areas, "p", "Or see all the food", "craving-title");
const parks = add(areas, "div", "", "park-buttons");

[
    ["Disneyland", "Disneyland"],
    ["Disney California Adventure", "Disney California Adventure"],
    ["Both parks", ""]
].forEach(([text, park]) => {
    const button = add(parks, "button", text);
    button.type = "button";
    button.addEventListener("click", () => {
        showPlaces(foods.filter((item) => !park || item.park === park), "All food: " + text);
    });
});

// The start screen has no search bar
search.hidden = true;
back.addEventListener("click", showStart);
showStart();