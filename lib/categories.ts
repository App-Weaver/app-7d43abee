// Lightweight keyword-based grouping used only for analytics charts.
const RULES: Array<[string, string[]]> = [
  ["Produce", ["apple", "banana", "orange", "lemon", "lime", "berry", "berries", "grape", "melon", "peach", "pear", "plum", "mango", "pineapple", "avocado", "tomato", "potato", "onion", "garlic", "lettuce", "spinach", "kale", "carrot", "celery", "cucumber", "pepper", "broccoli", "cauliflower", "zucchini", "squash", "mushroom", "herb", "cilantro", "parsley", "basil", "ginger", "corn", "beans", "peas", "cabbage", "fruit", "vegetable", "veggie", "salad"]],
  ["Dairy & Eggs", ["milk", "cheese", "yogurt", "yoghurt", "butter", "cream", "egg", "sour cream", "cottage", "mozzarella", "cheddar", "parmesan"]],
  ["Meat & Seafood", ["chicken", "beef", "pork", "steak", "bacon", "sausage", "ham", "turkey", "lamb", "fish", "salmon", "tuna", "shrimp", "ground", "meat", "deli"]],
  ["Bakery", ["bread", "bagel", "bun", "roll", "tortilla", "muffin", "croissant", "cake", "pastry", "baguette", "pita"]],
  ["Pantry", ["rice", "pasta", "noodle", "flour", "sugar", "salt", "oil", "vinegar", "sauce", "spice", "cereal", "oat", "soup", "can", "canned", "honey", "jam", "peanut", "nut", "almond", "coffee", "tea", "broth", "stock", "ketchup", "mustard", "mayo", "syrup", "baking"]],
  ["Snacks & Sweets", ["chip", "cracker", "cookie", "candy", "chocolate", "snack", "popcorn", "pretzel", "ice cream", "dessert"]],
  ["Beverages", ["water", "juice", "soda", "beer", "wine", "drink", "sparkling", "kombucha", "lemonade"]],
  ["Frozen", ["frozen", "pizza", "fries"]],
  ["Household", ["paper", "towel", "tissue", "toilet", "soap", "detergent", "dish", "trash", "bag", "foil", "wrap", "sponge", "cleaner", "bleach", "battery", "batteries", "light bulb"]],
  ["Personal Care", ["shampoo", "conditioner", "toothpaste", "toothbrush", "deodorant", "razor", "lotion", "sunscreen", "floss", "vitamin", "medicine"]],
];

export function categorize(normalized: string): string {
  const text = ` ${normalized} `;
  for (const [category, words] of RULES) {
    if (words.some((w) => text.includes(w))) return category;
  }
  return "Other";
}

export function normalizeItem(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}
