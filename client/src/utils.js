export function formatPrice(amount) {
    return "GH₵ " + Number(amount).toFixed(2);
}

// basket is a list of { fish, kilos }
export function basketTotal(basket) {
    return basket.reduce((sum, line) => sum + line.fish.price * line.kilos, 0);
}

// Keep the fish whose name contains the text (ignore capitals and extra spaces)
export function filterFish(list, text) {
    const query = String(text || "").trim().toLowerCase();
    if (!query) return list;
    return list.filter((fish) => fish.name.toLowerCase().includes(query));
}
