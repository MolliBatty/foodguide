// Turns the cart lists into food items that the other pages can use.
// Load this after churro-carts.js and popcorn-carts.js.
const cartFoods = [
    ...churroCarts.map((cart) => ({ cart, name: "Churro", meals: ["Snack", "Dessert"] })),
    ...popcornCarts.map((cart) => ({ cart, name: "Popcorn", meals: ["Snack"] }))
].map(({ cart, name, meals }) => ({
    name,
    meals,
    category: name,
    restaurant: cart.name,
    land: cart.location,
    // Keeps park spelling the same everywhere
    park: cart.park.replace("california", "California")
}));