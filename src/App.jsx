import { useState, useEffect, useLayoutEffect, useRef } from "react";

// ─── THEME ───────────────────────────────────────────────────────────────────

const THEMES = {
  light: {
    bg: "#f5ede0", bgAlt: "#faf7f2", bgCard: "#fffbf5", border: "#e8ddd0",
    borderAccent: "#c9955a", text: "#3d2b1a", textMuted: "#9a8570", textBody: "#5c4a2a",
    accent: "#c9955a", accentDark: "#8b4513", accentLight: "#e8b87a",
    gold: "#c9a84c", goldLight: "#e8c96d",
    headerGrad: "linear-gradient(135deg, #8b4513 0%, #c9955a 50%, #e8b87a 100%)",
    cardShadow: "0 4px 20px rgba(180,120,60,0.12)",
    tipBg: "#fef3e2", tipBorder: "#f0d9b0", tipText: "#7a5500",
    successBg: "#d4edda", successBorder: "#5a9e6f", successText: "#2d6a4f",
    inputBg: "#fff", inputBorder: "#c9b99a",
    rummyBg: "#f5ede0", rummyCard: "#fffbf5", rummyCardBorder: "#e8ddd0",
    rummyHeader: "linear-gradient(135deg, #3d2b1a 0%, #6b4c2a 100%)",
    rummyHeaderText: "#f5ede0", rummyMuted: "#9a8570",
    rummyAccent: "#c9a84c", rummyAccentLight: "#e8c96d",
    rummyDanger: "#c0392b", rummyTableBorder: "#e8ddd0", rummyInputBg: "#faf7f2",
    toggle: "#e8ddd0", toggleIcon: "🌙",
  },
  dark: {
    bg: "#0f1117", bgAlt: "#1a1f2e", bgCard: "#1a1f2e", border: "#2a3040",
    borderAccent: "#c9a84c", text: "#e8dfc8", textMuted: "#6b7a99", textBody: "#8891a8",
    accent: "#c9a84c", accentDark: "#a07830", accentLight: "#e8c96d",
    gold: "#c9a84c", goldLight: "#e8c96d",
    headerGrad: "linear-gradient(135deg, #1a1f2e 0%, #0f1117 100%)",
    cardShadow: "0 4px 20px rgba(0,0,0,0.4)",
    tipBg: "#1e2535", tipBorder: "#2a3040", tipText: "#c9a84c",
    successBg: "#1a2e1a", successBorder: "#5a9e6f", successText: "#7ecc94",
    inputBg: "#0f1117", inputBorder: "#2a3040",
    rummyBg: "#0f1117", rummyCard: "#1a1f2e", rummyCardBorder: "#2a3040",
    rummyHeader: "linear-gradient(135deg, #1a1f2e 0%, #0f1117 100%)",
    rummyHeaderText: "#e8dfc8", rummyMuted: "#6b7a99",
    rummyAccent: "#c9a84c", rummyAccentLight: "#e8c96d",
    rummyDanger: "#e87070", rummyTableBorder: "#2a3040", rummyInputBg: "#0f1117",
    toggle: "#2a3040", toggleIcon: "☀️",
  },
};

// ─── RECIPE DATA ──────────────────────────────────────────────────────────────

const RECIPES = {
  "tempeh-bowl": {
    title: "Tempeh Grain Bowl",
    emoji: "🥗",
    subtitle: "with Roasted Veggies & Tahini Dressing",
    stats: [["⏱", "~50 min"], ["🍽", "2 servings"], ["💪", "~40g protein"]],
    overview: [
      { step: "Gather", summary: "Collect all ingredients and equipment before starting." },
      { step: "Steam", summary: "Steam tempeh 10 min to remove bitterness." },
      { step: "Marinate", summary: "Cube tempeh and marinate 20+ min in soy, oil, maple, garlic, paprika." },
      { step: "Quinoa", summary: "Simmer quinoa in broth 15 min covered, rest 5 min off heat." },
      { step: "Roast veggies", summary: "Roast sweet potato first 5 min, then add remaining veggies at 400°F for 25 min total." },
      { step: "Sear tempeh", summary: "Sear marinated cubes 4 min per side until caramelized." },
      { step: "Dressing", summary: "Whisk tahini, lemon, garlic, soy sauce, and warm water until pourable." },
      { step: "Assemble", summary: "Grain base → veggies → tempeh → toppings → dressing." },
    ],
    steps: [
      {
        id: 0, title: "Gather everything", duration: null,
        instruction: "Before you start, get all of this ready:",
        gather: {
          ingredients: [
            "1 package tempeh (8 oz)", "1 cup quinoa (dry)", "2 cups vegetable broth",
            "1 sweet potato, cubed", "1 bell pepper, chopped", "1 red onion, cut into wedges",
            "1 head broccoli, cut into florets", "1 zucchini, chopped",
            "3 tbsp soy sauce", "2 tbsp olive oil", "1 tbsp maple syrup",
            "2 garlic cloves (minced)", "1 tsp smoked paprika",
            "¼ cup tahini", "Juice of 1 lemon", "1 tsp soy sauce (for dressing)",
            "Salt, pepper, red pepper flakes",
          ],
          equipment: [
            "Large skillet or sauté pan", "Medium saucepan (for quinoa)",
            "Steamer basket or sieve over boiling water", "Large baking sheet",
            "Cutting board + knife", "Small bowl (for marinade)",
            "Small bowl or jar (for dressing)", "Serving bowls",
          ],
        },
        tip: "Start the oven preheating to 400°F right now — it takes about 10–15 min and you'll need it ready for the veggies.",
      },
      {
        id: 1, title: "Steam the tempeh", duration: 10 * 60,
        instruction: "Fill a saucepan with about an inch of water and bring to a boil. Place tempeh in a steamer basket above the water, cover, and steam for 10 minutes. This removes the bitter taste tempeh naturally has. While it steams, prep your marinade in the next step.",
        tip: "Don't skip steaming — it makes a huge difference to the flavour. If you don't have a steamer basket, balance a colander over the pot.",
      },
      {
        id: 2, title: "Marinate the tempeh", duration: 20 * 60,
        instruction: "Remove tempeh from steamer and let it cool for 2 minutes. Cut into 1-inch cubes. In a bowl, mix together: 3 tbsp soy sauce, 2 tbsp olive oil, 1 tbsp maple syrup, 2 minced garlic cloves, and 1 tsp smoked paprika. Add tempeh cubes and toss to coat. Let marinate for at least 20 minutes — the longer the better. Use this time to cook your quinoa and prep veggies.",
        tip: "While tempeh marinates, get the quinoa going and your veggies into the oven — this is how you save time.",
      },
      {
        id: 3, title: "Cook the quinoa", duration: 20 * 60,
        instruction: "Rinse 1 cup quinoa under cold water in a fine-mesh sieve (this removes bitterness). Add it to a medium saucepan with 2 cups vegetable broth. Bring to a boil over high heat, then reduce to the lowest possible heat, cover with a lid, and simmer for 15 minutes. Then turn off the heat and let it sit covered for 5 more minutes. Fluff with a fork.",
        tip: "Using broth instead of water makes quinoa taste much better. Don't lift the lid while it simmers — the steam is doing the work.",
      },
      {
        id: 4, title: "Roast the veggies", duration: 25 * 60,
        instruction: "Spread sweet potato cubes on a large baking sheet, drizzle with olive oil, salt, and pepper, and roast at 400°F for 5 minutes. Then add bell pepper, red onion, broccoli, and zucchini to the same tray. Toss everything together and roast for another 20–25 minutes, until edges are caramelized and slightly charred.",
        tip: "Sweet potato takes longer than other veggies, which is why you add it first. Don't crowd the tray — spread veggies in a single layer or they'll steam instead of roast.",
      },
      {
        id: 5, title: "Sear the tempeh", duration: 8 * 60,
        instruction: "Heat 1 tbsp olive oil in a skillet over medium-high heat until shimmering. Add marinated tempeh cubes in a single layer — don't crowd. Sear for 3–4 minutes without moving them until a dark caramelized crust forms. Flip each cube and sear the other side for 3–4 more minutes. Pour any leftover marinade into the pan in the last minute.",
        tip: "Resist moving the tempeh — it needs time to build a crust. You'll know it's ready to flip when it releases easily from the pan.",
      },
      {
        id: 6, title: "Make the tahini dressing", duration: null,
        instruction: "In a small bowl, whisk together: ¼ cup tahini, juice of 1 lemon, 1 tsp soy sauce, 1 minced garlic clove, and 2–4 tbsp warm water. Add water gradually until the dressing is pourable but still thick. Taste and adjust — add more lemon for tang, more soy for depth, more water to thin.",
        tip: "Tahini seizes up when you first add liquid — keep whisking and it will come together. Warm water blends it much more smoothly than cold.",
      },
      {
        id: 7, title: "Assemble & serve", duration: null,
        instruction: "Build each bowl: start with a base of quinoa, then add roasted veggies, then tempeh on top. Drizzle generously with tahini dressing. Finish with a sprinkle of red pepper flakes and any optional toppings like sesame seeds, cucumber slices, or fresh herbs.",
        tip: "Don't be shy with the dressing — it ties everything together. Serve immediately while the tempeh is still crispy.",
      },
    ],
  },
};

const recipeData = {
  title: "Crispy Gnocchi with Cottage Cheese Sauce",
  emoji: "🥔",
  subtitle: "with Cottage Cheese Sauce, Chickpeas & Feta",
  stats: [["⏱", "~30 min"], ["🍽", "2 servings"], ["💪", "~35g protein"]],
  overview: [
    { step: "Gather", summary: "Collect all ingredients and equipment before starting." },
    { step: "Sauce", summary: "Blend cottage cheese, garlic, lemon, salt, pepper, and water until smooth." },
    { step: "Chickpeas", summary: "Crisp chickpeas in olive oil 5 min on medium-high, then set aside." },
    { step: "Gnocchi", summary: "Pan-fry gnocchi 3 min with lid on, flip and cook 2 more min until golden and soft inside." },
    { step: "Tomatoes", summary: "Blister cherry tomatoes in same pan until charred and burst (~3 min)." },
    { step: "Greens", summary: "Wilt spinach and heat peas in the pan (~90 sec)." },
    { step: "Combine", summary: "Return gnocchi + chickpeas, pour sauce, toss over low heat 1 min." },
    { step: "Plate", summary: "Top with crumbled feta and red pepper flakes. Serve immediately." },
  ],
  steps: [
    {
      id: 0, title: "Gather everything",
      instruction: "Before you start, get all of this ready:",
      duration: null,
      gather: {
        ingredients: [
          "1 package Trader Joe's gnocchi", "1 cup cottage cheese", "2 garlic cloves",
          "1 lemon", "½ cup cherry tomatoes", "½ cup frozen peas",
          "1 can chickpeas (15 oz), drained and patted dry", "2 large handfuls fresh spinach",
          "Feta cheese, for topping", "Olive oil", "Salt, pepper, red pepper flakes",
        ],
        equipment: [
          "Large skillet or sauté pan", "Blender or food processor", "Measuring cups",
          "Cutting board + knife", "Wooden spoon or spatula",
          "Paper towels (to dry chickpeas)", "Serving bowls",
        ],
      },
      tip: "Pat the chickpeas really dry with paper towels — this is the key to getting them crispy.",
    },
    { id: 1, title: "Make the sauce", instruction: "Blend 1 cup cottage cheese + 2 garlic cloves + juice of half a lemon + salt + pepper + 2–3 tbsp water until completely smooth. Taste and adjust salt. Set aside.", duration: null, tip: "The sauce should be pourable but thick. Add more water a splash at a time if needed." },
    { id: 2, title: "Crisp the chickpeas", instruction: "Heat 2 tbsp olive oil in a large skillet over medium-high heat. Add chickpeas in a single layer. Cook, shaking occasionally, until golden and crispy. Remove chickpeas and set aside on a plate.", duration: 5 * 60, tip: "Dry chickpeas = crispy chickpeas. Don't crowd the pan or they'll steam instead of crisp." },
    { id: 3, title: "Pan-fry the gnocchi", instruction: "In the same pan with remaining oil, add gnocchi in a single layer. Let them sear undisturbed for 3 minutes, then put the lid on for the last minute — the steam softens the inside while keeping the outside golden.", duration: 3 * 60, tip: "The lid is the key to getting them chewy and soft inside rather than tough. Don't skip it." },
    { id: 4, title: "Flip & finish gnocchi", instruction: "Remove the lid, flip gnocchi and cook the other side until golden. Remove gnocchi and set aside with the chickpeas.", duration: 2 * 60, tip: "They should have a golden crust on both sides and be soft and pillowy inside." },
    { id: 5, title: "Blister the tomatoes", instruction: "In the same pan, add cherry tomatoes. Let them sit on medium-high heat without stirring until the skin chars and they start to burst.", duration: 3 * 60, tip: "You'll hear them pop — that's what you want. A little char is good." },
    { id: 6, title: "Add spinach & peas", instruction: "Add spinach and frozen peas to the pan. Stir until spinach is wilted and peas are heated through.", duration: 90, tip: "Spinach wilts down a lot — don't be alarmed. Season with a pinch of salt." },
    { id: 7, title: "Bring it together", instruction: "Return gnocchi and chickpeas to the pan. Pour cottage cheese sauce over everything. Toss gently over low heat until everything is coated and warmed through.", duration: 60, tip: "Add a splash of water if the sauce feels too thick once it hits the hot pan." },
    { id: 8, title: "Plate & finish", instruction: "Plate it up. Top generously with crumbled feta and red pepper flakes. Serve immediately.", duration: null, tip: "More feta = more protein and more flavor. Don't be shy." },
  ],
};

RECIPES["gnocchi"] = recipeData;

RECIPES["panini"] = {
  title: "Veggie Amul Cheese Panini",
  emoji: "🥪",
  subtitle: "Crispy, buttery & melty with sautéed veggies",
  stats: [["⏱", "~20 min"], ["🍽", "1 serving"], ["💪", "~15g protein"]],
  overview: [
    { step: "Gather", summary: "Get all ingredients and equipment ready." },
    { step: "Sauté veggies", summary: "Cook bell pepper, zucchini/mushrooms, and onion in olive oil until soft and caramelized." },
    { step: "Assemble", summary: "Layer cheese on bread, add veggies, top with second slice, and butter the outside with garlic butter." },
    { step: "Press & grill", summary: "Press and cook until golden and crispy on both sides." },
    { step: "Rest & slice", summary: "Rest 1 min, then slice diagonally and serve immediately." },
  ],
  steps: [
    {
      id: 0, title: "Gather everything", duration: null,
      instruction: "Before you start, get all of this ready:",
      gather: {
        ingredients: [
          "2 thick slices of bread (sourdough or ciabatta work best)",
          "2 Amul cheese slices",
          "1 tbsp butter, softened",
          "½ bell pepper, thinly sliced",
          "½ small zucchini or a handful of mushrooms, thinly sliced",
          "¼ red onion, thinly sliced",
          "1 tsp olive oil",
          "Salt and pepper",
          "Optional: pinch of garlic powder (to mix into butter)",
          "Optional: green chutney, Dijon mustard, or pesto (for inside spread)",
        ],
        equipment: [
          "Skillet or frying pan (for veggies)",
          "Grill pan, second skillet, or panini press",
          "Spatula", "Small bowl (for garlic butter)",
          "Heavy pan or another spatula (to press the sandwich down)",
        ],
      },
      tip: "Sourdough or ciabatta are the best choices — soft sandwich bread gets soggy. Avoid it if you can.",
    },
    {
      id: 1, title: "Sauté the veggies", duration: 5 * 60,
      instruction: "Heat 1 tsp olive oil in a pan over medium-high heat. Add bell pepper, zucchini (or mushrooms), and red onion. Season with salt and pepper. Cook, stirring occasionally, until softened and slightly caramelized — about 4–5 minutes. Remove from heat and set aside.",
      tip: "For a big flavor upgrade, cook the onions on low heat for 10 minutes instead — they'll turn sweet and golden (caramelized onions). Only do this if you have the time.",
    },
    {
      id: 2, title: "Make garlic butter & assemble", duration: null,
      instruction: "Mix 1 tbsp softened butter with a pinch of garlic powder in a small bowl. Lay out your two bread slices. If using a spread (chutney, mustard, or pesto), add a thin layer to the inside of one slice now. Place Amul cheese slices on one piece of bread. Pile the sautéed veggies on top. Close the sandwich with the second slice. Spread the garlic butter evenly on both outer faces of the sandwich.",
      tip: "The butter goes on the outside — this is what makes it golden and crispy. Make sure you cover edge to edge.",
    },
    {
      id: 3, title: "Press & grill", duration: 3 * 60,
      instruction: "Heat a grill pan or skillet over medium heat. Place the sandwich in and press it down firmly with a heavy pan or spatula. Cook until the bottom is golden and crispy — about 3 minutes. Then flip carefully and press again. Cook the other side until equally golden.",
      tip: "Medium heat is key — too high and the bread burns before the cheese melts. You want a slow, even golden crust.",
    },
    {
      id: 4, title: "Rest & slice", duration: 60,
      instruction: "Remove the panini from the pan and let it rest for 1 minute on a cutting board. Then slice diagonally (corner to corner) and serve immediately.",
      tip: "Resting lets the cheese set slightly so it doesn't all pour out when you cut it. The diagonal slice also makes it easier to hold.",
    },
  ],
};

RECIPES["enchiladas"] = {
  title: "Bean & Cheese Enchiladas",
  emoji: "🌯",
  subtitle: "with Homemade Guacamole",
  stats: [["⏱", "~35 min"], ["🍽", "2–4 servings"], ["💪", "~20g protein"]],
  overview: [
    { step: "Gather", summary: "Collect all ingredients and equipment before starting." },
    { step: "Beans", summary: "Cook pinto beans + frozen beans with taco seasoning, salt, pepper — mash down until thick like refried beans." },
    { step: "Assemble", summary: "Fill tortillas with beans and Mexican cheese, roll up, then top with enchilada sauce." },
    { step: "Guac", summary: "Mash avocado with tomato and a squeeze of lemon." },
    { step: "Lemon", summary: "Slice the leftover lemon and store in the fridge for next time." },
    { step: "Serve", summary: "Serve with chips, salsas, and Taco Bell hot sauce." },
  ],
  steps: [
    {
      id: 0, title: "Gather everything", duration: null,
      instruction: "Before you start, get all of this ready:",
      gather: {
        ingredients: [
          "3 cans pinto beans", "Frozen beans (container next to the cans)",
          "Taco seasoning", "Salt and pepper", "Tortillas",
          "Mexican shredded cheese (not mozzarella)",
          "Enchilada sauce (finish the jar in the fridge, backup jar in pantry)",
          "Avocado(s)", "Tomato", "Lemon",
          "Tortilla chips", "Salsas (fridge)", "Taco Bell hot sauce",
        ],
        equipment: [
          "Large pot", "Wooden spoon or spatula (for mashing)",
          "Cutting board + knife", "Small bowl (for guac)", "Tupperware (for leftover lemon)",
        ],
      },
    },
    {
      id: 1, title: "Cook the beans", duration: 15 * 60,
      instruction: "Pour all 3 cans of pinto beans into a large pot along with the frozen beans from the container next to the cans. Cook over medium heat, pressing down on the beans with your spoon as they cook so they mash and turn more like refried beans. Stir in a good amount of taco seasoning plus a bit of salt and pepper. Keep cooking and mashing until most of the liquid is gone.",
      tip: "The more you press and mash, the more they'll feel like real refried beans.",
    },
    {
      id: 2, title: "Assemble the enchiladas", duration: null,
      instruction: "Lay out a tortilla, add a good amount of beans and Mexican cheese, and wrap it up. Repeat for however many you and bhaiya want. Pour enchilada sauce over the top — finish the opened jar in the fridge first, then open the new one from the pantry if you need more.",
      tip: "Use the Mexican cheese blend in the fridge, not mozzarella.",
    },
    {
      id: 3, title: "Make the guacamole", duration: null,
      instruction: "Mash the avocado from the counter with chopped tomato and a squeeze of lemon until it's the consistency you like.",
    },
    {
      id: 4, title: "Save the extra lemon", duration: null,
      instruction: "Cut whatever's left of the lemon into slices and put them in a Tupperware in the fridge for next time.",
    },
    {
      id: 5, title: "Serve", duration: null,
      instruction: "Serve the enchiladas and guac with chips from the pantry, salsas from the fridge, and Taco Bell hot sauce on the side.",
      tip: "I love uuuu 💛",
    },
  ],
};

// ─── RUMMY DATA ───────────────────────────────────────────────────────────────

const CONTRACTS = [
  { round: 1, name: "Two Sets", desc: "2 sets of 3", cards: 10 },
  { round: 2, name: "One Set + One Run", desc: "1 set of 3 + 1 run of 4", cards: 10 },
  { round: 3, name: "Two Runs", desc: "2 runs of 4", cards: 10 },
  { round: 4, name: "Three Sets", desc: "3 sets of 3", cards: 10 },
  { round: 5, name: "Two Sets + One Run", desc: "2 sets of 3 + 1 run of 4", cards: 12 },
  { round: 6, name: "One Set + Two Runs", desc: "1 set of 3 + 2 runs of 4", cards: 12 },
  { round: 7, name: "Three Runs", desc: "3 runs of 4 (no discard)", cards: 12 },
];

const RULES = [
  { title: "Objective", text: "Complete specific contracts each round. Lowest total score after 7 rounds wins." },
  { title: "Buying", text: "If a card is discarded that you want, you may 'buy' it by drawing an extra card from the deck. Only 3 buys per round." },
  { title: "Going Out", text: "Lay down your full contract, then discard. The player who goes out scores 0 for that round." },
  { title: "Scoring", text: "Cards left in hand count against you: number cards = face value, J/Q/K = 10 pts, Ace = 15 pts, Joker = 25 pts." },
  { title: "Sets", text: "3 or more cards of the same rank (e.g. three 7s). Jokers can be used as wild cards — max 1 joker per set." },
  { title: "Runs", text: "4 or more consecutive cards of the same suit (e.g. 4-5-6-7 of hearts). Jokers can fill gaps — max 1 joker per run." },
  { title: "Round 7", text: "Final round — no discard when going out. You must use all cards in your hand." },
];

// ─── CABO DATA ────────────────────────────────────────────────────────────────

const CABO_STORAGE_KEY = "cabo-state";
const CABO_POWER_CARDS = [
  { label: "7 / 8", action: "Peek", desc: "Look at one of your own face-down cards." },
  { label: "9 / 10", action: "Spy", desc: "Look at one of an opponent's face-down cards." },
  { label: "J / Q", action: "Blind Swap", desc: "Swap one of your cards with an opponent's — neither player looks." },
  { label: "Black King", action: "Seen Swap", desc: "Swap one of your cards with an opponent's — you may look at both before deciding." },
  { label: "Red King", action: "0 pts", desc: "Worth 0 points. Keep it!" },
];
const defaultCaboState = () => ({ phase: "setup", playerCount: 4, names: Array(8).fill(""), scores: Array(8).fill(null).map(() => []), currentRound: 0 });
function loadCaboState() {
  try { const raw = localStorage.getItem(CABO_STORAGE_KEY); return raw ? JSON.parse(raw) : defaultCaboState(); } catch { return defaultCaboState(); }
}

// ─── CANASTA RULES ────────────────────────────────────────────────────────────

const CANASTA_RULES = [
  { title: "Overview", text: "Canasta is a team card game for 4 players (2 teams of 2). Use 2 standard decks + 4 jokers (108 cards total). Your team scores points by making melds — sets of 3+ cards of the same rank — and canastas (melds of 7+ cards). Most points after one or more rounds wins." },
  { title: "The Deal", text: "Each player is dealt 11 cards. The remaining cards form the draw pile (the stock). The top card is flipped to start the discard pile. If it's a wild card or red 3, keep flipping until a natural card appears." },
  { title: "Wild Cards", text: "Jokers and 2s are wild. They can substitute for any natural card in a meld, but a meld can never have more wild cards than natural cards. Wild cards cannot form melds on their own." },
  { title: "Red Threes", text: "If you draw or are dealt a red 3, place it face-up immediately and draw a replacement. Each red 3 is worth 100 points for your team at the end — but if your team hasn't melded anything, they count against you." },
  { title: "Black Threes", text: "Black 3s cannot be melded (except when going out). Discarding a black 3 freezes the discard pile for one turn — the next player cannot pick it up." },
  { title: "On Your Turn", text: "Draw 2 cards from the stock, OR pick up the entire discard pile (with conditions — see Picking Up the Pile). Then meld if you want to. Then discard one card to end your turn." },
  { title: "Picking Up the Pile", text: "You can take the entire discard pile if: (1) the top card is a natural card, (2) you can immediately meld it with 2+ natural cards from your hand, and (3) your team has already made their initial meld. The pile is frozen if it contains a wild card — in that case, you need 2 natural cards matching the top card." },
  { title: "Initial Meld Requirement", text: "Your team must make an initial meld worth a minimum number of points before you can add to existing melds or pick up the pile. The minimum depends on your team's current score: below 0 pts → 15 pts minimum; 0–1499 pts → 50 pts minimum; 1500–2999 pts → 90 pts minimum; 3000+ pts → 120 pts minimum." },
  { title: "Canastas", text: "A canasta is a completed meld of 7 or more cards. Natural canasta (no wilds): worth 500 points. Mixed canasta (with wilds): worth 300 points. You need at least one canasta before your team can go out." },
  { title: "Going Out", text: "To go out, a player must meld or add all their cards, with a final discard (optional). Your team must have at least one canasta. You may ask your partner 'May I go out?' — their answer is binding. Going out earns a 100-point bonus (or 200 if concealed — going out without previously melding anything)." },
  { title: "Scoring", text: "Card values: Joker = 50 pts, 2 = 20 pts, Ace = 20 pts, 8–K = 10 pts, 4–7 = 5 pts, Black 3 = 5 pts. Add the value of all melded cards, plus canasta bonuses and red 3 bonuses. Subtract the value of cards left in your hand. The game ends when a team reaches 5,000 points." },
];

// ─── DEFAULT NAMES ────────────────────────────────────────────────────────────

const DEFAULT_NAMES = ["Player 1", "Player 2", "Player 3", "Player 4", "Player 5", "Player 6", "Player 7", "Player 8"];
const STORAGE_KEY = "liverpool-rummy-state";
const defaultRummyState = () => ({ phase: "setup", playerCount: 5, names: [...DEFAULT_NAMES], scores: Array(5).fill(null).map(() => []), currentRound: 0 });
function loadRummyState() {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : defaultRummyState(); } catch { return defaultRummyState(); }
}

// ─── SHARED UTILS ─────────────────────────────────────────────────────────────

function formatTime(seconds) {
  const m = Math.floor(seconds / 60), s = seconds % 60;
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
}

// ─── TIMER (stateless display, state lives in parent) ─────────────────────────

function TimerButton({ stepId, duration, timerState, onTimerAction, t }) {
  const { timeLeft, running, done } = timerState;
  const progress = 1 - timeLeft / duration;
  const circumference = 2 * Math.PI * 18;
  const btnBg = done ? t.successBg : running ? t.tipBg : t.bgAlt;
  const btnBorder = done ? t.successBorder : running ? t.gold : t.inputBorder;
  const btnColor = done ? t.successText : running ? t.tipText : t.textBody;

  return (
    <button onClick={() => onTimerAction(stepId)} style={{
      display: "flex", alignItems: "center", gap: "10px",
      background: btnBg, border: `2px solid ${btnBorder}`,
      borderRadius: "40px", padding: "8px 16px 8px 10px",
      cursor: "pointer", fontFamily: "inherit", fontSize: "14px",
      fontWeight: 600, color: btnColor, transition: "all 0.2s", marginTop: "10px",
    }}>
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="18" fill="none" stroke={t.border} strokeWidth="3" />
        <circle cx="20" cy="20" r="18" fill="none" stroke={btnBorder} strokeWidth="3"
          strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)}
          strokeLinecap="round" transform="rotate(-90 20 20)"
          style={{ transition: "stroke-dashoffset 1s linear" }} />
        <text x="20" y="20" textAnchor="middle" dominantBaseline="central"
          fontSize="9" fontWeight="700" fill={btnColor} fontFamily="inherit">
          {done ? "✓" : formatTime(timeLeft)}
        </text>
      </svg>
      {done ? "Done! Reset" : running ? "Tap to pause" : `Start ${formatTime(duration)} timer`}
    </button>
  );
}

// ─── ACTIVE TIMERS BAR ────────────────────────────────────────────────────────

function ActiveTimersBar({ timerStates, steps, onTimerAction, t }) {
  const running = steps.filter(s => s.duration && timerStates[s.id]?.running);
  if (running.length === 0) return null;
  return (
    <div style={{
      position: "sticky", top: 0, zIndex: 20,
      background: t.tipBg, borderBottom: `2px solid ${t.tipBorder}`,
      padding: "10px 16px", display: "flex", gap: "10px", flexWrap: "wrap",
      alignItems: "center",
    }}>
      <span style={{ fontSize: "12px", fontWeight: 700, color: t.tipText, textTransform: "uppercase", letterSpacing: "0.06em" }}>⏱ Running</span>
      {running.map(step => {
        const ts = timerStates[step.id];
        return (
          <div key={step.id} onClick={() => onTimerAction(step.id)} style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: t.bgCard, border: `1px solid ${t.gold}`,
            borderRadius: "20px", padding: "5px 12px", cursor: "pointer",
            fontSize: "13px", fontWeight: 600, color: t.tipText,
          }}>
            <span>{step.title}</span>
            <span style={{ color: t.accent, fontVariantNumeric: "tabular-nums" }}>{formatTime(ts.timeLeft)}</span>
            <span style={{ fontSize: "11px", color: t.textMuted }}>⏸</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── RECIPE COMPONENTS ────────────────────────────────────────────────────────

function CheckItem({ label, t }) {
  const [checked, setChecked] = useState(false);
  return (
    <div onClick={() => setChecked(!checked)} style={{
      display: "flex", alignItems: "flex-start", gap: "8px",
      padding: "4px 0", cursor: "pointer", opacity: checked ? 0.45 : 1, transition: "opacity 0.2s",
    }}>
      <div style={{
        minWidth: "18px", height: "18px", borderRadius: "4px",
        border: `2px solid ${checked ? t.successBorder : t.inputBorder}`,
        background: checked ? t.successBorder : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginTop: "1px", transition: "all 0.2s",
      }}>
        {checked && <span style={{ color: "#fff", fontSize: "11px", fontWeight: 800 }}>✓</span>}
      </div>
      <span style={{ fontSize: "13px", color: t.textBody, lineHeight: 1.4, textDecoration: checked ? "line-through" : "none" }}>{label}</span>
    </div>
  );
}

function GatherSection({ gather, t, scaleIngredient }) {
  const scale = scaleIngredient || (x => x);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "10px" }}>
      {[["🛒 Ingredients", gather.ingredients], ["🍳 Equipment", gather.equipment]].map(([label, items]) => (
        <div key={label}>
          <div style={{ fontSize: "12px", fontWeight: 700, color: t.accent, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>{label}</div>
          {items.map((item, i) => <CheckItem key={i} label={label.includes("Ingredients") ? scale(item) : item} t={t} />)}
        </div>
      ))}
    </div>
  );
}

function StepCard({ step, index, expanded, onToggle, timerState, onTimerAction, t, scaleIngredient }) {
  const hasTimer = !!step.duration;
  const timerRunning = hasTimer && timerState?.running;
  const timerDone = hasTimer && timerState?.done;

  return (
    <div style={{
      background: expanded ? t.bgCard : t.bgAlt,
      border: `2px solid ${expanded ? t.borderAccent : timerRunning ? t.gold : t.border}`,
      borderRadius: "16px", padding: "18px 22px", cursor: "pointer",
      transition: "all 0.25s", boxShadow: expanded ? t.cardShadow : "none",
    }}>
      <div onClick={onToggle} style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div style={{
          minWidth: "34px", height: "34px", borderRadius: "50%",
          background: expanded ? t.accent : timerRunning ? t.gold : t.border,
          color: expanded || timerRunning ? "#fff" : t.textMuted,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 800, fontSize: index === 0 ? "16px" : "14px", transition: "all 0.25s", flexShrink: 0,
        }}>
          {index === 0 ? "📋" : index}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "16px", fontWeight: 700, color: t.text }}>
            {step.title}
          </div>
          {!expanded && hasTimer && (
            <div style={{ fontSize: "12px", color: timerRunning ? t.gold : timerDone ? t.successText : t.textMuted, marginTop: "2px" }}>
              {timerRunning ? `⏱ ${formatTime(timerState.timeLeft)} remaining` : timerDone ? "✓ Done" : `⏱ ${formatTime(step.duration)}`}
            </div>
          )}
        </div>
        <div style={{ fontSize: "18px", color: t.textMuted, transition: "transform 0.2s", transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}>›</div>
      </div>

      {expanded && (
        <div style={{ animation: "fadeIn 0.25s ease", marginTop: "14px" }}>
          <p style={{ margin: "0 0 10px", color: t.textBody, fontSize: "15px", lineHeight: "1.6" }}>{step.instruction}</p>
          {step.gather && <GatherSection gather={step.gather} t={t} scaleIngredient={scaleIngredient} />}
          {step.tip && (
            <div style={{ background: t.tipBg, border: `1px solid ${t.tipBorder}`, borderRadius: "10px", padding: "10px 14px", fontSize: "13px", color: t.tipText, display: "flex", gap: "8px", alignItems: "flex-start", marginTop: "12px" }}>
              <span style={{ fontSize: "16px" }}>💡</span>
              <span>{step.tip}</span>
            </div>
          )}
          {hasTimer && (
            <TimerButton stepId={step.id} duration={step.duration} timerState={timerState} onTimerAction={onTimerAction} t={t} />
          )}
        </div>
      )}
    </div>
  );
}

// ─── OVERVIEW DROPDOWN ────────────────────────────────────────────────────────

function OverviewDropdown({ overview, t, onClose }) {
  return (
    <div style={{
      position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50,
      background: t.bgCard, border: `1px solid ${t.border}`,
      borderRadius: "14px", marginTop: "8px", padding: "16px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
        <div style={{ fontSize: "12px", fontWeight: 700, color: t.accent, textTransform: "uppercase", letterSpacing: "0.08em" }}>Recipe Overview</div>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted, fontSize: "18px", lineHeight: 1 }}>✕</button>
      </div>
      {overview.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start", marginBottom: "10px" }}>
          <div style={{
            minWidth: "24px", height: "24px", borderRadius: "50%", background: t.bgAlt,
            border: `1px solid ${t.border}`, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: "11px", fontWeight: 700, color: t.textMuted, flexShrink: 0,
          }}>{i + 1}</div>
          <div>
            <span style={{ fontSize: "13px", fontWeight: 700, color: t.text }}>{item.step}: </span>
            <span style={{ fontSize: "13px", color: t.textBody }}>{item.summary}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── ALARM SOUND ─────────────────────────────────────────────────────────────
// Shared AudioContext reused across calls — iOS requires resume() from user gesture

let sharedAudioCtx = null;

function getAudioCtx() {
  if (!sharedAudioCtx) sharedAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return sharedAudioCtx;
}

function unlockAudioCtx() {
  try {
    const ctx = getAudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch (e) {}
}

function playAlarm() {
  try {
    const ctx = getAudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    const beepTones = [880, 1100, 880, 1100];
    beepTones.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.25;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.4, start + 0.02);
      gain.gain.linearRampToValueAtTime(0, start + 0.2);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  } catch (e) {}
}

// ─── RECIPE VIEW ──────────────────────────────────────────────────────────────

function RecipeView({ t, onBack, recipe }) {
  const r = recipe || recipeData;

  // Servings scaler
  const baseServings = r.baseServings || parseInt(r.stats.find(([i]) => i === "🍽")?.[1]) || 2;
  const [servings, setServings] = useState(baseServings);
  const scale = servings / baseServings;

  // Scale a quantity string like "1 cup", "2 tbsp", "½", "3", "1 package" etc.
  const scaleAmount = (str) => {
    if (scale === 1) return str;
    // Match leading number/fraction: e.g. "1½", "½", "2", "¼", "3–4"
    const fracMap = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 0.333, "⅔": 0.667, "⅛": 0.125 };
    let s = str;
    let num = 0;
    // Replace unicode fractions
    const fracRegex = /[¼½¾⅓⅔⅛]/;
    const match = s.match(/^(\d+)?\s*([¼½¾⅓⅔⅛])?(.*)$/);
    if (match) {
      const whole = match[1] ? parseInt(match[1]) : 0;
      const frac = match[2] ? fracMap[match[2]] : 0;
      const rest = match[3] || "";
      if (whole > 0 || frac > 0) {
        num = (whole + frac) * scale;
        // Format nicely
        let formatted;
        if (Number.isInteger(num)) formatted = String(num);
        else if (Math.abs(num - Math.round(num * 4) / 4) < 0.01) {
          const rounded = Math.round(num * 4) / 4;
          const w = Math.floor(rounded);
          const f = rounded - w;
          const fracOut = { 0.25: "¼", 0.5: "½", 0.75: "¾", 0.333: "⅓", 0.667: "⅔" }[Math.round(f * 12) / 12] || "";
          formatted = (w > 0 ? String(w) : "") + fracOut;
          if (!formatted) formatted = rounded.toFixed(1);
        } else {
          formatted = (Math.round(num * 4) / 4).toFixed(1).replace(/\.0$/, "");
        }
        return formatted + rest;
      }
    }
    return str;
  };

  const scaleIngredient = (ingredient) => {
    if (scale === 1) return ingredient;
    return ingredient.replace(/^[\d¼½¾⅓⅔⅛][^\w]*/, (match) => scaleAmount(match));
  };

  // All steps expanded by default
  const [expandedSteps, setExpandedSteps] = useState(() => new Set(r.steps.map(s => s.id)));
  const [showOverview, setShowOverview] = useState(false);

  // Timer state lifted here so timers persist across step expansions
  const [timerStates, setTimerStates] = useState(() => {
    const init = {};
    r.steps.forEach(s => {
      if (s.duration) init[s.id] = { timeLeft: s.duration, running: false, done: false };
    });
    return init;
  });
  const intervalsRef = useRef({});
  const audioUnlockedRef = useRef(false);

  const unlockAudio = () => {
    if (audioUnlockedRef.current) return;
    unlockAudioCtx();
    audioUnlockedRef.current = true;
  };

  // Tick all running timers
  useEffect(() => {
    const tick = setInterval(() => {
      setTimerStates(prev => {
        const next = { ...prev };
        let changed = false;
        Object.keys(next).forEach(id => {
          const ts = next[id];
          if (ts.running && ts.timeLeft > 0) {
            next[id] = { ...ts, timeLeft: ts.timeLeft - 1 };
            changed = true;
          } else if (ts.running && ts.timeLeft <= 0) {
            next[id] = { ...ts, running: false, done: true, timeLeft: 0 };
            changed = true;
            playAlarm();
            setTimeout(() => showToast(parseInt(id)), 0);
          }
        });
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const handleTimerAction = (stepId) => {
    unlockAudio();
    setTimerStates(prev => {
      const ts = prev[stepId];
      const step = r.steps.find(s => s.id === stepId);
      if (ts.done) return { ...prev, [stepId]: { timeLeft: step.duration, running: false, done: false } };
      return { ...prev, [stepId]: { ...ts, running: !ts.running } };
    });
  };

  const [toast, setToast] = useState(null); // { title, stepNum }
  const toastTimerRef = useRef(null);

  const showToast = (stepId) => {
    const step = r.steps.find(s => s.id === stepId);
    const stepNum = r.steps.indexOf(step);
    setToast({ title: step.title, stepNum });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  };

  const allExpanded = expandedSteps.size === r.steps.length;
  const toggleAll = () => {
    if (allExpanded) setExpandedSteps(new Set());
    else setExpandedSteps(new Set(r.steps.map(s => s.id)));
  };
  const toggleStep = (id) => {
    setExpandedSteps(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif", paddingBottom: "60px" }}>

      {/* Toast notification */}
      {toast && (
        <div style={{
          position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)",
          zIndex: 999, animation: "toastIn 0.35s cubic-bezier(0.34,1.56,0.64,1)",
          pointerEvents: "none",
        }}>
          <div style={{
            background: t.successBg, border: `2px solid ${t.successBorder}`,
            borderRadius: "16px", padding: "14px 20px",
            display: "flex", alignItems: "center", gap: "12px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            minWidth: "260px", maxWidth: "90vw",
          }}>
            <div style={{ fontSize: "28px" }}>✅</div>
            <div>
              <div style={{ fontSize: "11px", fontWeight: 700, color: t.successText, textTransform: "uppercase", letterSpacing: "0.08em" }}>Step {toast.stepNum} Complete</div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: t.successText, fontFamily: "'Playfair Display', Georgia, serif" }}>{toast.title}</div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ background: t.headerGrad, padding: "20px 24px 16px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: "36px", marginBottom: "4px" }}>{r.emoji}</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "22px", fontWeight: 900, color: "#fff", margin: "0 0 4px", lineHeight: 1.2 }}>{r.title.split(" with")[0]}</h1>
        <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "13px", fontWeight: 600 }}>{r.subtitle}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "12px", flexWrap: "wrap", alignItems: "center" }}>
          {r.stats.map(([icon, label]) => {
            if (icon === "🍽") {
              return (
                <div key="servings" style={{ background: "rgba(255,255,255,0.2)", borderRadius: "20px", padding: "4px 6px 4px 12px", fontSize: "12px", color: "#fff", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                  🍽 {servings} serving{servings !== 1 ? "s" : ""}
                  <button onClick={() => setServings(s => Math.max(1, s - 1))} style={{ background: "rgba(255,255,255,0.25)", border: "none", borderRadius: "50%", width: 22, height: 22, color: "#fff", fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>−</button>
                  <button onClick={() => setServings(s => Math.min(20, s + 1))} style={{ background: "rgba(255,255,255,0.25)", border: "none", borderRadius: "50%", width: 22, height: 22, color: "#fff", fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>+</button>
                </div>
              );
            }
            return (
              <div key={label} style={{ background: "rgba(255,255,255,0.2)", borderRadius: "20px", padding: "4px 12px", fontSize: "12px", color: "#fff", fontWeight: 600 }}>{icon} {label}</div>
            );
          })}
        </div>
      </div>

      {/* Active timers bar */}
      <ActiveTimersBar timerStates={timerStates} steps={r.steps} onTimerAction={handleTimerAction} t={t} />

      {/* Controls row */}
      <div style={{ padding: "14px 16px 0", maxWidth: "600px", margin: "0 auto", position: "relative" }}>
        <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
          {/* Overview button */}
          <button onClick={() => setShowOverview(v => !v)} style={{
            flex: 1, padding: "10px 14px", borderRadius: "10px",
            border: `1px solid ${showOverview ? t.accent : t.border}`,
            background: showOverview ? t.accent : t.bgCard,
            color: showOverview ? "#fff" : t.textBody,
            fontFamily: "inherit", fontWeight: 600, fontSize: "13px", cursor: "pointer",
          }}>
            📋 Overview {showOverview ? "▲" : "▼"}
          </button>
          {/* Collapse/expand all */}
          <button onClick={toggleAll} style={{
            flex: 1, padding: "10px 14px", borderRadius: "10px",
            border: `1px solid ${t.border}`, background: t.bgCard,
            color: t.textBody, fontFamily: "inherit", fontWeight: 600, fontSize: "13px", cursor: "pointer",
          }}>
            {allExpanded ? "⊖ Collapse All" : "⊕ Expand All"}
          </button>
        </div>

        {/* Overview dropdown */}
        {showOverview && (
          <OverviewDropdown overview={r.overview} t={t} onClose={() => setShowOverview(false)} />
        )}
      </div>

      {/* Steps */}
      <div style={{ padding: "0 16px", maxWidth: "600px", margin: "0 auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {r.steps.map((step, i) => (
            <StepCard
              key={step.id}
              step={step}
              index={i}
              expanded={expandedSteps.has(step.id)}
              onToggle={() => toggleStep(step.id)}
              timerState={step.duration ? timerStates[step.id] : null}
              onTimerAction={handleTimerAction}
              t={t}
              scaleIngredient={scaleIngredient}
            />
          ))}
        </div>

        {/* Done banner */}
        <div style={{ marginTop: "20px", background: t.successBg, border: `2px solid ${t.successBorder}`, borderRadius: "14px", padding: "16px 20px", textAlign: "center", color: t.successText, fontWeight: 700, fontSize: "16px" }}>
          🎉 Enjoy your meal!
        </div>
      </div>
    </div>
  );
}

// ─── RUMMY COMPONENTS ─────────────────────────────────────────────────────────

function LiverpoolRummy({ t, onBack }) {
  const saved = loadRummyState();
  const [phase, setPhase] = useState(saved.phase);
  const [playerCount, setPlayerCount] = useState(saved.playerCount || 5);
  const [names, setNames] = useState(saved.names);
  const [scores, setScores] = useState(saved.scores);
  const [currentRound, setCurrentRound] = useState(saved.currentRound);
  const [inputs, setInputs] = useState(Array(8).fill(""));
  const [showContract, setShowContract] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [showRestart, setShowRestart] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ phase, playerCount, names, scores, currentRound })); } catch {}
  }, [phase, playerCount, names, scores, currentRound]);

  const totalScore = (i) => scores[i]?.reduce((a, b) => a + b, 0) ?? 0;
  const handleNameChange = (i, val) => { const n = [...names]; n[i] = val; setNames(n); };
  const handleStart = () => {
    setNames(DEFAULT_NAMES.slice(0, playerCount).map((n, i) => names[i] || n));
    setScores(Array(playerCount).fill(null).map(() => []));
    setPhase("game"); setShowContract(true);
  };
  const handleInputChange = (i, val) => { const arr = [...inputs]; arr[i] = val; setInputs(arr); };
  const handleSubmitRound = () => {
    const newScores = scores.map((s, i) => { const val = parseInt(inputs[i], 10); return [...s, isNaN(val) ? 0 : val]; });
    setScores(newScores); setInputs(Array(8).fill(""));
    if (currentRound + 1 >= CONTRACTS.length) { setPhase("end"); } else { setCurrentRound(currentRound + 1); setShowContract(true); }
  };
  const handleBack = () => {
    if (phase === "end") { setPhase("game"); setCurrentRound(CONTRACTS.length - 1); setScores(scores.map(s => s.slice(0, -1))); setInputs(Array(8).fill("")); setShowContract(true); return; }
    if (currentRound === 0) return;
    setScores(scores.map(s => s.slice(0, -1))); setCurrentRound(currentRound - 1); setInputs(Array(8).fill("")); setShowContract(true);
  };
  const handleRestart = () => {
    setPhase("setup"); setNames(DEFAULT_NAMES.slice(0, 8)); setScores(Array(playerCount).fill(null).map(() => []));
    setCurrentRound(0); setInputs(Array(8).fill("")); setShowContract(true); setShowRules(false); setShowRestart(false);
    localStorage.removeItem(STORAGE_KEY);
  };
  const getRanking = () => [...names].slice(0, playerCount).map((name, i) => ({ name, total: totalScore(i) })).sort((a, b) => a.total - b.total);
  const contract = CONTRACTS[currentRound];

  const btn = (label, onClick, style = {}) => (
    <button onClick={onClick} style={{ background: "transparent", border: `1px solid ${t.border}`, borderRadius: 6, color: t.textMuted, fontSize: 12, padding: "6px 14px", cursor: "pointer", fontFamily: "Georgia, serif", ...style }}>{label}</button>
  );

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "Georgia, serif", color: t.text }}>
      <div style={{ background: t.rummyHeader, borderBottom: `1px solid ${t.rummyCardBorder}`, padding: "20px 24px 16px", textAlign: "center", position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: t.rummyHeaderText, fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 4 }}>Card Game Tracker</div>
        <div style={{ fontSize: 24, fontWeight: "bold", color: t.rummyHeaderText, letterSpacing: 1 }}>Liverpool Rummy</div>
        {phase === "game" && <div style={{ fontSize: 13, color: t.rummyMuted, marginTop: 4 }}>Round {currentRound + 1} of {CONTRACTS.length}</div>}
        {phase !== "setup" && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 10 }}>
            {btn("📖 Rules", () => setShowRules(!showRules), { color: t.rummyAccent, border: `1px solid ${t.rummyAccent}55` })}
            {btn("🔄 Restart", () => setShowRestart(true), { color: t.rummyDanger, border: `1px solid ${t.rummyDanger}55` })}
          </div>
        )}
      </div>

      {showRules && (
        <div style={{ background: t.bgAlt, borderBottom: `1px solid ${t.border}`, padding: "16px 24px" }}>
          {RULES.map(r => (
            <div key={r.title} style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: t.rummyAccent, fontWeight: "bold", marginBottom: 2 }}>{r.title}</div>
              <div style={{ fontSize: 13, color: t.textBody, lineHeight: 1.5 }}>{r.text}</div>
            </div>
          ))}
          {btn("Close ✕", () => setShowRules(false), { marginTop: 4, color: t.textMuted })}
        </div>
      )}

      {showRestart && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: "24px" }}>
          <div style={{ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 14, padding: "28px 24px", maxWidth: 320, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: "bold", color: t.text, marginBottom: 8 }}>Restart Game?</div>
            <div style={{ fontSize: 13, color: t.textBody, marginBottom: 20 }}>All scores will be cleared.</div>
            <div style={{ display: "flex", gap: 10 }}>
              {btn("Cancel", () => setShowRestart(false), { flex: 1, padding: "12px" })}
              <button onClick={handleRestart} style={{ flex: 1, background: t.rummyDanger, border: "none", borderRadius: 8, color: "#fff", fontSize: 14, fontWeight: "bold", padding: "12px", cursor: "pointer", fontFamily: "Georgia, serif" }}>Restart</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: 540, margin: "0 auto", padding: "24px 16px" }}>
        {phase === "setup" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 8 }}>New Game</div>
              <div style={{ fontSize: 26, fontWeight: "bold", color: t.text }}>How many players?</div>
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 28 }}>
              {[2, 3, 4, 5, 6, 7, 8].map(n => (
                <button key={n} onClick={() => setPlayerCount(n)} style={{ width: 42, height: 42, borderRadius: "50%", border: `2px solid ${playerCount === n ? t.rummyAccent : t.border}`, background: playerCount === n ? t.rummyAccent : "transparent", color: playerCount === n ? "#0f1117" : t.text, fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif", transition: "all 0.2s" }}>{n}</button>
              ))}
            </div>
            <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Player Names</div>
            {Array.from({ length: playerCount }).map((_, i) => (
              <input key={i} value={names[i] || ""} onChange={e => handleNameChange(i, e.target.value)} placeholder={DEFAULT_NAMES[i]} style={{ display: "block", width: "100%", boxSizing: "border-box", background: t.rummyInputBg, border: `1px solid ${t.border}`, borderRadius: 10, color: t.text, fontSize: 15, padding: "12px 14px", marginBottom: 8, outline: "none", fontFamily: "Georgia, serif" }} />
            ))}
            <button onClick={handleStart} style={{ width: "100%", marginTop: 16, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 12, padding: "16px", fontSize: 17, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>Start Game →</button>
          </div>
        )}

        {phase === "game" && (
          <div>
            {showContract && (
              <div style={{ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 20px 16px", marginBottom: 20, textAlign: "center" }}>
                <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 6 }}>Round {currentRound + 1}</div>
                <div style={{ fontSize: 22, fontWeight: "bold", color: t.rummyAccent, marginBottom: 4 }}>{contract.name}</div>
                <div style={{ fontSize: 15, color: t.text, marginBottom: 4 }}>{contract.desc}</div>
                <div style={{ fontSize: 13, color: t.rummyMuted }}>Deal {contract.cards} cards</div>
                {currentRound === 6 && <div style={{ fontSize: 12, color: t.rummyAccent, marginTop: 8, fontStyle: "italic" }}>★ Final round — no discard allowed</div>}
                <div style={{ marginTop: 14 }}>{btn("Got it ✓", () => setShowContract(false))}</div>
              </div>
            )}
            {!showContract && (
              <button onClick={() => setShowContract(true)} style={{ marginBottom: 16, background: "transparent", border: `1px solid ${t.border}`, borderRadius: 6, color: t.rummyAccent, fontSize: 12, padding: "6px 14px", cursor: "pointer", fontFamily: "Georgia, serif" }}>↑ Show Contract</button>
            )}
            <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Enter Scores</div>
            {names.slice(0, playerCount).map((name, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 14px" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, color: t.text }}>{name}</div>
                  <div style={{ fontSize: 12, color: t.rummyMuted }}>Total: {totalScore(i)}</div>
                </div>
                <input type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={inputs[i]} onChange={e => handleInputChange(i, e.target.value.replace(/\D/g, ""))} placeholder="pts" style={{ width: 72, background: t.rummyInputBg, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 16, padding: "8px 10px", outline: "none", textAlign: "center", fontFamily: "Georgia, serif" }} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              {currentRound > 0 && (
                <button onClick={handleBack} style={{ flex: 1, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "15px", fontSize: 15, color: t.textBody, cursor: "pointer", fontFamily: "Georgia, serif" }}>← Back</button>
              )}
              <button onClick={handleSubmitRound} style={{ flex: 3, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 10, padding: "15px", fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>
                {currentRound + 1 < CONTRACTS.length ? "Submit & Next Round →" : "Submit Final Round"}
              </button>
            </div>
            {scores[0]?.length > 0 && (
              <div style={{ marginTop: 32 }}>
                <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Scoreboard</div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: "left", color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}` }}>Player</th>
                        {scores[0].map((_, r) => <th key={r} style={{ color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>R{r + 1}</th>)}
                        <th style={{ color: t.rummyAccent, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {names.slice(0, playerCount).map((name, i) => (
                        <tr key={i}>
                          <td style={{ padding: "8px 8px", color: t.text, borderBottom: `1px solid ${t.bgAlt}` }}>{name}</td>
                          {scores[i].map((s, r) => <td key={r} style={{ padding: "8px 8px", color: t.textBody, textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{s}</td>)}
                          <td style={{ padding: "8px 8px", color: t.rummyAccent, fontWeight: "bold", textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{totalScore(i)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {phase === "end" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 8 }}>Game Over</div>
              <div style={{ fontSize: 28, fontWeight: "bold", color: t.text }}>Final Results</div>
              <div style={{ fontSize: 13, color: t.rummyMuted, marginTop: 4 }}>Lowest score wins</div>
            </div>
            {getRanking().map((p, rank) => (
              <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 14, background: rank === 0 ? t.bgCard : t.bgAlt, border: `1px solid ${rank === 0 ? t.rummyAccent + "88" : t.border}`, borderRadius: 12, padding: "14px 18px", marginBottom: 10 }}>
                <div style={{ fontSize: rank === 0 ? 22 : 18, width: 36, textAlign: "center", color: rank === 0 ? t.rummyAccent : t.rummyMuted }}>{rank === 0 ? "🏆" : `#${rank + 1}`}</div>
                <div style={{ flex: 1 }}><div style={{ fontSize: 17, color: rank === 0 ? t.text : t.textBody, fontWeight: rank === 0 ? "bold" : "normal" }}>{p.name}</div></div>
                <div style={{ fontSize: 20, color: rank === 0 ? t.rummyAccent : t.rummyMuted, fontWeight: "bold" }}>{p.total}</div>
              </div>
            ))}
            <div style={{ marginTop: 28 }}>
              <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Full Scoreboard</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}` }}>Player</th>
                      {CONTRACTS.map((_, r) => <th key={r} style={{ color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>R{r + 1}</th>)}
                      <th style={{ color: t.rummyAccent, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {names.slice(0, playerCount).map((name, i) => (
                      <tr key={i}>
                        <td style={{ padding: "8px 8px", color: t.text, borderBottom: `1px solid ${t.bgAlt}` }}>{name}</td>
                        {scores[i].map((s, r) => <td key={r} style={{ padding: "8px 8px", color: t.textBody, textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{s}</td>)}
                        <td style={{ padding: "8px 8px", color: t.rummyAccent, fontWeight: "bold", textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{totalScore(i)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              <button onClick={handleBack} style={{ flex: 1, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "15px", fontSize: 15, color: t.textBody, cursor: "pointer", fontFamily: "Georgia, serif" }}>← Back</button>
              <button onClick={handleRestart} style={{ flex: 3, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 10, padding: "15px", fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>Play Again</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── CABO TRACKER ─────────────────────────────────────────────────────────────

const CABO_RULES = [
  { title: "Objective", text: "Have the lowest total card value when the round ends. Kings = 0 pts, Aces = 1 pt, number cards = face value, J/Q = 10 pts." },
  { title: "The Deal", text: "Each player is dealt 4 cards face-down in a row. Before play begins, everyone peeks at their two outer cards once — memorise them!" },
  { title: "On Your Turn", text: "Draw from the deck (swap it with one of your face-down cards, or discard it), OR take the top discard and swap it with one of your cards." },
  { title: "Power Cards", text: "When discarding: 7 or 8 → Peek at one of your own cards. 9 or 10 → Spy on one opponent's card. J or Q → Blind swap: swap one of your cards with an opponent's without looking at either. Black King → Seen swap: swap one of your cards with an opponent's and you may look at both. Red King → Worth 0 pts — keep it!" },
  { title: "Calling Cabo", text: "On your turn instead of drawing, you may call \"Cabo!\" Everyone else gets one final turn, then all cards are revealed and scored." },
  { title: "Penalty", text: "If the player who called Cabo doesn't have the lowest score, they receive a +10 point penalty on top of their actual score." },
  { title: "Winning", text: "Play as many rounds as agreed. Lowest cumulative score wins." },
];

function Cabo({ t, onBack }) {
  const saved = loadCaboState();
  const [phase, setPhase] = useState(saved.phase);
  const [playerCount, setPlayerCount] = useState(saved.playerCount || 4);
  const [names, setNames] = useState(saved.names);
  const [scores, setScores] = useState(saved.scores);
  const [currentRound, setCurrentRound] = useState(saved.currentRound);
  const [inputs, setInputs] = useState(Array(8).fill(""));
  const [caboCallerIdx, setCaboCallerIdx] = useState(null);
  const [showRules, setShowRules] = useState(false);
  const [showRestart, setShowRestart] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(CABO_STORAGE_KEY, JSON.stringify({ phase, playerCount, names, scores, currentRound })); } catch {}
  }, [phase, playerCount, names, scores, currentRound]);

  const totalScore = (i) => scores[i]?.reduce((a, b) => a + b, 0) ?? 0;
  const handleNameChange = (i, val) => { const n = [...names]; n[i] = val; setNames(n); };
  const handleStart = () => {
    setNames(Array(8).fill("").map((_, i) => names[i] || `Player ${i + 1}`));
    setScores(Array(playerCount).fill(null).map(() => []));
    setPhase("game");
  };
  const handleInputChange = (i, val) => { const arr = [...inputs]; arr[i] = val; setInputs(arr); };
  const handleSubmitRound = () => {
    const newScores = scores.map((s, i) => {
      let score = parseInt(inputs[i], 10);
      if (isNaN(score)) score = 0;
      if (caboCallerIdx === i) {
        const others = names.slice(0, playerCount).map((_, j) => { const v = parseInt(inputs[j], 10); return isNaN(v) ? 0 : v; }).filter((_, j) => j !== i);
        if (!others.every(o => score <= o)) score += 10;
      }
      return [...s, score];
    });
    setScores(newScores);
    setInputs(Array(8).fill(""));
    setCaboCallerIdx(null);
    setCurrentRound(currentRound + 1);
  };
  const handleBack = () => {
    if (phase === "end") { setPhase("game"); setCurrentRound(currentRound - 1); setScores(scores.map(s => s.slice(0, -1))); setInputs(Array(8).fill("")); setCaboCallerIdx(null); return; }
    if (currentRound === 0) return;
    setScores(scores.map(s => s.slice(0, -1))); setCurrentRound(currentRound - 1); setInputs(Array(8).fill("")); setCaboCallerIdx(null);
  };
  const handleRestart = () => {
    setPhase("setup"); setNames(Array(8).fill("")); setScores(Array(playerCount).fill(null).map(() => []));
    setCurrentRound(0); setInputs(Array(8).fill("")); setCaboCallerIdx(null); setShowRules(false); setShowRestart(false);
    localStorage.removeItem(CABO_STORAGE_KEY);
  };
  const getRanking = () => [...names].slice(0, playerCount).map((name, i) => ({ name, total: totalScore(i) })).sort((a, b) => a.total - b.total);

  const btn = (label, onClick, style = {}) => (
    <button onClick={onClick} style={{ background: "transparent", border: `1px solid ${t.border}`, borderRadius: 6, color: t.textMuted, fontSize: 12, padding: "6px 14px", cursor: "pointer", fontFamily: "Georgia, serif", ...style }}>{label}</button>
  );

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "Georgia, serif", color: t.text }}>
      <div style={{ background: t.rummyHeader, borderBottom: `1px solid ${t.rummyCardBorder}`, padding: "20px 24px 16px", textAlign: "center", position: "sticky", top: 0, zIndex: 10 }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: t.rummyHeaderText, fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 4 }}>Card Game Tracker</div>
        <div style={{ fontSize: 24, fontWeight: "bold", color: t.rummyHeaderText, letterSpacing: 1 }}>Cabo</div>
        {phase === "game" && <div style={{ fontSize: 13, color: t.rummyMuted, marginTop: 4 }}>Round {currentRound + 1}</div>}
        {phase !== "setup" && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 10 }}>
            {btn("📖 Rules", () => setShowRules(!showRules), { color: t.rummyAccent, border: `1px solid ${t.rummyAccent}55` })}
            {btn("🔄 Restart", () => setShowRestart(true), { color: t.rummyDanger, border: `1px solid ${t.rummyDanger}55` })}
          </div>
        )}
      </div>

      {showRules && (
        <div style={{ background: t.bgAlt, borderBottom: `1px solid ${t.border}`, padding: "16px 24px" }}>
          {CABO_RULES.map(r => (
            <div key={r.title} style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: t.rummyAccent, fontWeight: "bold", marginBottom: 2 }}>{r.title}</div>
              {r.title === "Power Cards" ? (
                <div>
                  {CABO_POWER_CARDS.map((c, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 5 }}>
                      <span style={{ fontSize: 13, fontWeight: "bold", color: t.textBody, minWidth: 76, flexShrink: 0 }}>{c.label}</span>
                      <span style={{ fontSize: 13, color: t.textBody, lineHeight: 1.5 }}><span style={{ fontWeight: "bold" }}>{c.action}:</span> {c.desc}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: t.textBody, lineHeight: 1.5 }}>{r.text}</div>
              )}
            </div>
          ))}
          {btn("Close ✕", () => setShowRules(false), { marginTop: 4, color: t.textMuted })}
        </div>
      )}

      {showRestart && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: "24px" }}>
          <div style={{ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 14, padding: "28px 24px", maxWidth: 320, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: "bold", color: t.text, marginBottom: 8 }}>Restart Game?</div>
            <div style={{ fontSize: 13, color: t.textBody, marginBottom: 20 }}>All scores will be cleared.</div>
            <div style={{ display: "flex", gap: 10 }}>
              {btn("Cancel", () => setShowRestart(false), { flex: 1, padding: "12px" })}
              <button onClick={handleRestart} style={{ flex: 1, background: t.rummyDanger, border: "none", borderRadius: 8, color: "#fff", fontSize: 14, fontWeight: "bold", padding: "12px", cursor: "pointer", fontFamily: "Georgia, serif" }}>Restart</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: 540, margin: "0 auto", padding: "24px 16px" }}>
        {phase === "setup" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 8 }}>New Game</div>
              <div style={{ fontSize: 26, fontWeight: "bold", color: t.text }}>How many players?</div>
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 28 }}>
              {[2, 3, 4, 5, 6, 7, 8].map(n => (
                <button key={n} onClick={() => setPlayerCount(n)} style={{ width: 42, height: 42, borderRadius: "50%", border: `2px solid ${playerCount === n ? t.rummyAccent : t.border}`, background: playerCount === n ? t.rummyAccent : "transparent", color: playerCount === n ? "#0f1117" : t.text, fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif", transition: "all 0.2s" }}>{n}</button>
              ))}
            </div>
            <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Player Names</div>
            {Array.from({ length: playerCount }).map((_, i) => (
              <input key={i} value={names[i] || ""} onChange={e => handleNameChange(i, e.target.value)} placeholder={`Player ${i + 1}`} style={{ display: "block", width: "100%", boxSizing: "border-box", background: t.rummyInputBg, border: `1px solid ${t.border}`, borderRadius: 10, color: t.text, fontSize: 15, padding: "12px 14px", marginBottom: 8, outline: "none", fontFamily: "Georgia, serif" }} />
            ))}
            <button onClick={handleStart} style={{ width: "100%", marginTop: 16, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 12, padding: "16px", fontSize: 17, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>Start Game →</button>
          </div>
        )}

        {phase === "game" && (
          <div>
            <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 10 }}>Who called Cabo?</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              <button onClick={() => setCaboCallerIdx(null)} style={{ borderRadius: 20, border: `2px solid ${caboCallerIdx === null ? t.rummyAccent : t.border}`, padding: "6px 14px", fontSize: 13, cursor: "pointer", fontFamily: "Georgia, serif", background: caboCallerIdx === null ? t.rummyAccent : "transparent", color: caboCallerIdx === null ? "#0f1117" : t.text }}>Nobody</button>
              {names.slice(0, playerCount).map((name, i) => (
                <button key={i} onClick={() => setCaboCallerIdx(i)} style={{ borderRadius: 20, border: `2px solid ${caboCallerIdx === i ? t.rummyAccent : t.border}`, padding: "6px 14px", fontSize: 13, cursor: "pointer", fontFamily: "Georgia, serif", background: caboCallerIdx === i ? t.rummyAccent : "transparent", color: caboCallerIdx === i ? "#0f1117" : t.text }}>{name}</button>
              ))}
            </div>
            {caboCallerIdx !== null && (
              <div style={{ background: t.tipBg, border: `1px solid ${t.tipBorder}`, borderRadius: 10, padding: "10px 14px", fontSize: 13, color: t.tipText, marginBottom: 16 }}>
                💡 If {names[caboCallerIdx]} didn't have the lowest score, +10 will be added automatically.
              </div>
            )}
            <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Enter Scores</div>
            {names.slice(0, playerCount).map((name, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 14px" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, color: t.text }}>{name}{caboCallerIdx === i ? " 📣" : ""}</div>
                  <div style={{ fontSize: 12, color: t.rummyMuted }}>Total: {totalScore(i)}</div>
                </div>
                <input type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={inputs[i]} onChange={e => handleInputChange(i, e.target.value.replace(/\D/g, ""))} placeholder="pts" style={{ width: 72, background: t.rummyInputBg, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 16, padding: "8px 10px", outline: "none", textAlign: "center", fontFamily: "Georgia, serif" }} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              {currentRound > 0 && (
                <button onClick={handleBack} style={{ flex: 1, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "15px", fontSize: 15, color: t.textBody, cursor: "pointer", fontFamily: "Georgia, serif" }}>← Back</button>
              )}
              <button onClick={handleSubmitRound} style={{ flex: 3, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 10, padding: "15px", fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>Submit Round →</button>
            </div>
            {scores[0]?.length > 0 && (
              <div style={{ marginTop: 32 }}>
                <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Scoreboard</div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: "left", color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}` }}>Player</th>
                        {scores[0].map((_, r) => <th key={r} style={{ color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>R{r + 1}</th>)}
                        <th style={{ color: t.rummyAccent, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {names.slice(0, playerCount).map((name, i) => (
                        <tr key={i}>
                          <td style={{ padding: "8px 8px", color: t.text, borderBottom: `1px solid ${t.bgAlt}` }}>{name}</td>
                          {scores[i].map((s, r) => <td key={r} style={{ padding: "8px 8px", color: t.textBody, textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{s}</td>)}
                          <td style={{ padding: "8px 8px", color: t.rummyAccent, fontWeight: "bold", textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{totalScore(i)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ marginTop: 16 }}>
                  <button onClick={() => setPhase("end")} style={{ width: "100%", background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "14px", fontSize: 15, color: t.textBody, cursor: "pointer", fontFamily: "Georgia, serif" }}>End Game & See Results →</button>
                </div>
              </div>
            )}
          </div>
        )}

        {phase === "end" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: t.rummyMuted, textTransform: "uppercase", marginBottom: 8 }}>Game Over</div>
              <div style={{ fontSize: 28, fontWeight: "bold", color: t.text }}>Final Results</div>
              <div style={{ fontSize: 13, color: t.rummyMuted, marginTop: 4 }}>Lowest score wins</div>
            </div>
            {getRanking().map((p, rank) => (
              <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 14, background: rank === 0 ? t.bgCard : t.bgAlt, border: `1px solid ${rank === 0 ? t.rummyAccent + "88" : t.border}`, borderRadius: 12, padding: "14px 18px", marginBottom: 10 }}>
                <div style={{ fontSize: rank === 0 ? 22 : 18, width: 36, textAlign: "center", color: rank === 0 ? t.rummyAccent : t.rummyMuted }}>{rank === 0 ? "🏆" : `#${rank + 1}`}</div>
                <div style={{ flex: 1 }}><div style={{ fontSize: 17, color: rank === 0 ? t.text : t.textBody, fontWeight: rank === 0 ? "bold" : "normal" }}>{p.name}</div></div>
                <div style={{ fontSize: 20, color: rank === 0 ? t.rummyAccent : t.rummyMuted, fontWeight: "bold" }}>{p.total}</div>
              </div>
            ))}
            <div style={{ marginTop: 28 }}>
              <div style={{ fontSize: 13, color: t.rummyMuted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Full Scoreboard</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}` }}>Player</th>
                      {scores[0]?.map((_, r) => <th key={r} style={{ color: t.rummyMuted, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>R{r + 1}</th>)}
                      <th style={{ color: t.rummyAccent, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, textAlign: "center" }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {names.slice(0, playerCount).map((name, i) => (
                      <tr key={i}>
                        <td style={{ padding: "8px 8px", color: t.text, borderBottom: `1px solid ${t.bgAlt}` }}>{name}</td>
                        {scores[i].map((s, r) => <td key={r} style={{ padding: "8px 8px", color: t.textBody, textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{s}</td>)}
                        <td style={{ padding: "8px 8px", color: t.rummyAccent, fontWeight: "bold", textAlign: "center", borderBottom: `1px solid ${t.bgAlt}` }}>{totalScore(i)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              <button onClick={handleBack} style={{ flex: 1, background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 10, padding: "15px", fontSize: 15, color: t.textBody, cursor: "pointer", fontFamily: "Georgia, serif" }}>← Back</button>
              <button onClick={handleRestart} style={{ flex: 3, background: `linear-gradient(135deg, ${t.rummyAccent}, ${t.rummyAccentLight})`, color: "#0f1117", border: "none", borderRadius: 10, padding: "15px", fontSize: 16, fontWeight: "bold", cursor: "pointer", fontFamily: "Georgia, serif" }}>Play Again</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── CANASTA RULES VIEW ───────────────────────────────────────────────────────

function CanastaRules({ t, onBack }) {
  const [expanded, setExpanded] = useState(() => new Set(CANASTA_RULES.map((_, i) => i)));
  const allExpanded = expanded.size === CANASTA_RULES.length;
  const toggle = (i) => setExpanded(prev => { const s = new Set(prev); s.has(i) ? s.delete(i) : s.add(i); return s; });
  const toggleAll = () => setExpanded(allExpanded ? new Set() : new Set(CANASTA_RULES.map((_, i) => i)));
  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif" }}>
      <div style={{ background: `linear-gradient(135deg, #1a3a2a, #2d6a4f)`, padding: "20px 24px 28px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: "36px", marginBottom: "8px" }}>🃏</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "26px", fontWeight: 900, color: "#fff", margin: "0 0 4px" }}>Canasta</h1>
        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px" }}>Standard rules reference</div>
      </div>
      <div style={{ padding: "24px 20px", maxWidth: "540px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 11, letterSpacing: 4, color: t.textMuted, textTransform: "uppercase" }}>Rules</div>
          <button onClick={toggleAll} style={{ background: t.bgCard, border: `1px solid ${t.border}`, borderRadius: 8, color: t.textMuted, fontSize: 12, padding: "6px 14px", cursor: "pointer", fontFamily: "Georgia, serif" }}>
            {allExpanded ? "⊖ Collapse All" : "⊕ Expand All"}
          </button>
        </div>
        {CANASTA_RULES.map((rule, i) => (
          <div key={i} onClick={() => toggle(i)} style={{ background: expanded.has(i) ? t.bgCard : t.bgAlt, border: `2px solid ${expanded.has(i) ? "#2d6a4f" : t.border}`, borderRadius: 14, padding: "16px 20px", marginBottom: 10, cursor: "pointer", transition: "all 0.2s", boxShadow: expanded.has(i) ? t.cardShadow : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ minWidth: 28, height: 28, borderRadius: "50%", background: expanded.has(i) ? "#2d6a4f" : t.border, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, flexShrink: 0 }}>{i + 1}</div>
              <div style={{ flex: 1, fontFamily: "'Playfair Display', Georgia, serif", fontSize: 16, fontWeight: 700, color: t.text }}>{rule.title}</div>
              <div style={{ fontSize: 18, color: t.textMuted, transition: "transform 0.2s", transform: expanded.has(i) ? "rotate(90deg)" : "rotate(0deg)" }}>›</div>
            </div>
            {expanded.has(i) && (
              <div style={{ marginTop: 12, fontSize: 14, color: t.textBody, lineHeight: 1.65, animation: "fadeIn 0.2s ease" }}>{rule.text}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── HOME SCREEN ──────────────────────────────────────────────────────────────

function HomeScreen({ t, onNavigate }) {
  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif", display: "flex", flexDirection: "column" }}>
      <div style={{ background: t.headerGrad, padding: "56px 24px 48px", textAlign: "center" }}>
        <div style={{ fontSize: 14, letterSpacing: 5, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", marginBottom: 10 }}>Welcome</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "36px", fontWeight: 900, color: "#fff", margin: "0 0 10px", textShadow: "0 2px 12px rgba(0,0,0,0.2)" }}>Aadesh's App</h1>
        <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "15px", margin: 0 }}>Recipes & Games, all in one place</p>
      </div>
      <div style={{ flex: 1, padding: "32px 20px", maxWidth: "540px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.textMuted, textTransform: "uppercase", marginBottom: 20 }}>What are we doing?</div>
        <div onClick={() => onNavigate("recipes")} style={{ background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "20px", padding: "28px 24px", marginBottom: "16px", cursor: "pointer", transition: "all 0.2s", boxShadow: t.cardShadow }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div style={{ width: 64, height: 64, borderRadius: "16px", background: t.headerGrad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", flexShrink: 0 }}>🍳</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "4px" }}>Recipes</div>
              <div style={{ fontSize: "13px", color: t.textMuted, lineHeight: 1.4 }}>Step-by-step cooking with timers</div>
              <div style={{ marginTop: "10px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🥔 Gnocchi</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🥗 Tempeh Bowl</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🥪 Panini</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🌯 Enchiladas</span>
              </div>
            </div>
            <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
          </div>
        </div>
        <div onClick={() => onNavigate("games")} style={{ background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "20px", padding: "28px 24px", cursor: "pointer", transition: "all 0.2s", boxShadow: t.cardShadow }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div style={{ width: 64, height: 64, borderRadius: "16px", background: `linear-gradient(135deg, #3d2b1a, #6b4c2a)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", flexShrink: 0 }}>🃏</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "4px" }}>Games</div>
              <div style={{ fontSize: "13px", color: t.textMuted, lineHeight: 1.4 }}>Score trackers for game night</div>
              <div style={{ marginTop: "10px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🂡 Liverpool Rummy</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🃟 Cabo</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🃏 Canasta</span>
                <span style={{ fontSize: "11px", background: t.bgAlt, border: `1px solid ${t.border}`, borderRadius: "20px", padding: "3px 10px", color: t.textBody }}>🎴 Judgement</span>
              </div>
            </div>
            <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── JUDGEMENT DATA ───────────────────────────────────────────────────────────

const JUDGEMENT_STORAGE_KEY = "judgement-state";
const JUDGEMENT_MAX_PLAYERS = 15;

function buildJudgementRounds({ maxCards, direction, roundsAtOne }) {
  const r1 = Math.max(1, roundsAtOne || 1);
  let seq = [];
  if (direction === "down") {
    for (let c = maxCards; c > 1; c--) seq.push(c);
    for (let i = 0; i < r1; i++) seq.push(1);
  } else if (direction === "up") {
    for (let i = 0; i < r1; i++) seq.push(1);
    for (let c = 2; c <= maxCards; c++) seq.push(c);
  } else {
    // down-then-up (mountain)
    for (let c = maxCards; c > 1; c--) seq.push(c);
    for (let i = 0; i < r1; i++) seq.push(1);
    for (let c = 2; c <= maxCards; c++) seq.push(c);
  }
  return seq.map((cards, i) => ({ round: i + 1, cards }));
}

const defaultJudgementState = () => ({
  phase: "setup",
  playerCount: 4,
  names: Array(JUDGEMENT_MAX_PLAYERS).fill("").map((_, i) => `Player ${i + 1}`),
  scores: Array(JUDGEMENT_MAX_PLAYERS).fill(null).map(() => []),
  currentRound: 0,
  bids: [],
  results: [],
  roundConfig: { maxCards: 9, direction: "down", roundsAtOne: 2 },
});
function loadJudgementState() {
  try {
    const raw = localStorage.getItem(JUDGEMENT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultJudgementState();
  } catch { return defaultJudgementState(); }
}

// The round in progress (typed bids, locked/unlocked, hit/bust taps) is saved
// separately so closing the app mid-round doesn't lose it.
const JUDGEMENT_ROUND_KEY = "judgement-round";
function loadJudgementRound(state) {
  const n = state.playerCount;
  const fresh = { bidInputs: Array(n).fill(""), hitInputs: Array(n).fill(null), subPhase: "bidding" };
  try {
    const r = JSON.parse(localStorage.getItem(JUDGEMENT_ROUND_KEY));
    if (!r || state.phase !== "playing" || r.round !== state.currentRound) return fresh;
    if (r.bidInputs?.length !== n || r.hitInputs?.length !== n) return fresh;
    // "results" is only valid if the locked bids were saved with the game
    const subPhase = r.subPhase === "results" && state.bids?.length === n ? "results" : "bidding";
    return { bidInputs: r.bidInputs, hitInputs: subPhase === "results" ? r.hitInputs : fresh.hitInputs, subPhase };
  } catch { return fresh; }
}

// Competition ranking on a list already sorted by total: tied players share a
// rank and the next rank skips (3-way tie for first → T1, T1, T1, then 4).
function withTiedRanks(sorted) {
  return sorted.map(p => ({
    ...p,
    rank: sorted.findIndex(q => q.total === p.total) + 1,
    tied: sorted.filter(q => q.total === p.total).length > 1,
  }));
}

function JudgementRankBadge({ rank, tied, t }) {
  const medal = ["🥇", "🥈", "🥉"][rank - 1];
  const label = tied ? `T${rank}` : `${rank}.`;
  if (!medal) return <span style={{ fontSize: "16px", fontWeight: 700, color: t.rummyMuted }}>{label}</span>;
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
      <span style={{ fontSize: rank === 1 ? "26px" : "20px" }}>{medal}</span>
      {tied && <span style={{ fontSize: "10px", fontWeight: 800, color: t.rummyMuted, marginTop: "3px" }}>{label}</span>}
    </span>
  );
}

// "7 bid / 9 available": gold when exact, red when over, muted when under.
function JudgementBidCount({ total, tricks, t }) {
  const color = total === tricks ? t.rummyAccent : total > tricks ? t.rummyDanger : t.rummyMuted;
  return <span><span style={{ color, fontWeight: 700 }}>{total} bid</span> / {tricks} available</span>;
}

function calcJudgementScore(bid, tricks) {
  if (bid === 0) return tricks === 0 ? 5 : -5;
  return tricks === bid ? bid * 10 : -(bid * 10);
}

const JUDGEMENT_TRUMP_CYCLE = [
  { suit: "Spades",   symbol: "♠", color: "#e8dfc8" },
  { suit: "Hearts",   symbol: "♥", color: "#e87070" },
  { suit: "Clubs",    symbol: "♣", color: "#e8dfc8" },
  { suit: "Diamonds", symbol: "♦", color: "#e87070" },
  { suit: "No Trump", symbol: "∅", color: "#6b7a99" },
];

// ─── JUDGEMENT LIVE SCORES ────────────────────────────────────────────────────
// The scorer's phone publishes a snapshot to a random ntfy.sh topic (free public
// relay, no account). Viewers open /?live=<topic> and receive updates over SSE.
// ntfy.sh keeps messages for 12h, caps each at 4,096 bytes, and may replay them
// out of order, so every snapshot carries `ts` and viewers keep only the newest.

const LIVE_RELAY = "https://ntfy.sh";
const LIVE_ID_PATTERN = /^jdg[a-z0-9]{12,32}$/;

function makeLiveId() {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789"; // 32 chars: no modulo bias
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return "jdg" + Array.from(bytes, b => chars[b % chars.length]).join("");
}

function liveLink(id) {
  return `${window.location.origin}/?live=${id}`;
}

function packLiveState(state, subPhase) {
  const n = state.playerCount;
  const packed = {
    v: 1,
    phase: state.phase,
    sub: subPhase,
    round: state.currentRound,
    cfg: state.roundConfig || { maxCards: 9, direction: "down", roundsAtOne: 2 },
    names: state.names.slice(0, n),
    scores: state.phase === "setup" ? [] : state.scores.slice(0, n),
    bids: state.phase === "playing" && subPhase === "results" ? state.bids : [],
  };
  // Stay under ntfy's 4 KB message cap: very long games fall back to totals only.
  if (new TextEncoder().encode(JSON.stringify(packed)).length > 3800) {
    packed.scores = packed.scores.map(arr => [arr.reduce((a, b) => a + b, 0)]);
    packed.totalsOnly = true;
  }
  return packed;
}

const LIVE_ID_FROM_URL = (() => {
  try {
    const id = new URLSearchParams(window.location.search).get("live");
    return id && LIVE_ID_PATTERN.test(id) ? id : null;
  } catch { return null; }
})();

function LiveShareModal({ t, id, status, onClose, onStop }) {
  const [copied, setCopied] = useState(false);
  const link = liveLink(id);
  const canShare = typeof navigator.share === "function";
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", link);
    }
  };
  const shareLink = async () => {
    try { await navigator.share({ title: "Judgement live scores", url: link }); } catch { /* share sheet closed */ }
  };
  const statusLine = {
    idle: { color: t.rummyMuted, text: "Connecting…" },
    sending: { color: t.rummyMuted, text: "Sending latest scores…" },
    ok: { color: t.successBorder, text: "● Live · viewers are up to date" },
    error: { color: t.rummyDanger, text: "Can't reach the live server. Retrying…" },
  }[status] || { color: t.rummyMuted, text: "" };
  const btn = { flex: 1, padding: "12px", borderRadius: "12px", fontSize: "15px", fontFamily: "inherit", cursor: "pointer" };
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "380px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
        <div style={{ fontSize: "32px", marginBottom: "12px" }}>📡</div>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>Live Scores</div>
        <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "16px", lineHeight: 1.45 }}>Send this link to the table. Anyone who opens it sees the scoreboard update after every round.</div>
        <div style={{ background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "10px", padding: "10px 12px", fontSize: "13px", color: t.text, wordBreak: "break-all", userSelect: "all", WebkitUserSelect: "all", marginBottom: "10px" }}>{link}</div>
        <div style={{ fontSize: "12px", fontWeight: 700, color: statusLine.color, marginBottom: "18px" }}>{statusLine.text}</div>
        <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
          {canShare && <button onClick={shareLink} style={{ ...btn, background: t.rummyAccent, border: "none", color: "#fff", fontWeight: 700 }}>Share…</button>}
          <button onClick={copyLink} style={{ ...btn, background: canShare ? t.rummyBg : t.rummyAccent, border: canShare ? `1px solid ${t.rummyTableBorder}` : "none", color: canShare ? t.text : "#fff", fontWeight: 700 }}>{copied ? "Copied ✓" : "Copy Link"}</button>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={onStop} style={{ ...btn, background: "none", border: "none", color: t.rummyDanger, fontSize: "13px" }}>Stop sharing</button>
          <button onClick={onClose} style={{ ...btn, background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, color: t.text }}>Done</button>
        </div>
      </div>
    </div>
  );
}

// Rename players mid-game. Only names change: scores, bids and the round in
// progress are untouched. Tapping outside doesn't close it, so edits aren't lost.
function JudgementNamesModal({ t, names, onSave, onClose }) {
  const [draft, setDraft] = useState(names);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "24px 20px 20px", maxWidth: "380px", width: "100%", maxHeight: "85vh", display: "flex", flexDirection: "column", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "4px", textAlign: "center" }}>Edit Names</div>
        <div style={{ color: t.rummyMuted, fontSize: "13px", marginBottom: "16px", textAlign: "center" }}>Scores and this round's bids stay as they are.</div>
        <div style={{ overflowY: "auto", flex: 1, minHeight: 0, margin: "0 -4px", padding: "0 4px" }}>
          {draft.map((name, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: t.rummyAccent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700, color: "#fff", flexShrink: 0 }}>{i + 1}</div>
              <input type="search" value={name} placeholder={`Player ${i + 1}`} autoComplete="off" autoCorrect="off" spellCheck={false}
                onChange={e => { const v = e.target.value; setDraft(d => d.map((x, j) => (j === i ? v : x))); }}
                style={{ flex: 1, minWidth: 0, padding: "10px 12px", background: t.inputBg, border: `1px solid ${t.inputBorder}`, borderRadius: "10px", color: t.text, fontSize: "16px", fontFamily: "inherit" }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
          <button onClick={() => onSave(draft)} style={{ flex: 1, padding: "12px", background: t.rummyAccent, border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>Save</button>
        </div>
      </div>
    </div>
  );
}

// ─── JUDGEMENT POSITION CHART (viewer) ────────────────────────────────────────
// Bump chart of every player's position after each round. Colors are the
// data-viz reference palette, validated on this app's light (#fffbf5) and dark
// (#1a1f2e) cards. Players 9–15 reuse the 8 hues with dashed lines. Color
// follows the player's seat, never their rank, so it never changes mid-game.

const POSITION_COLORS = {
  light: ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#e34948"],
  dark:  ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#0ca30c", "#9085e9", "#e66767"],
};

// For each round played: running totals, the display order (ties broken by who
// was ahead the round before, so tied lines sit in neighbouring rows instead of
// overlapping), each player's row slot, and their shared T-rank.
function judgementPositions(scores) {
  const n = scores.length;
  const played = scores[0]?.length || 0;
  const cum = Array(n).fill(0);
  let prevOrder = scores.map((_, i) => i);
  const byRound = [];
  for (let r = 0; r < played; r++) {
    for (let p = 0; p < n; p++) cum[p] += scores[p][r] ?? 0;
    const prevSlot = [];
    prevOrder.forEach((p, k) => { prevSlot[p] = k; });
    const order = [...prevOrder].sort((a, b) => (cum[b] - cum[a]) || (prevSlot[a] - prevSlot[b]));
    const slot = [];
    order.forEach((p, k) => { slot[p] = k; });
    const totals = [...cum];
    const rank = totals.map(v => 1 + totals.filter(w => w > v).length);
    const tied = totals.map(v => totals.filter(w => w === v).length > 1);
    byRound.push({ slot, totals, rank, tied });
    prevOrder = order;
  }
  return byRound;
}

function useElementWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  // Measure right away (before paint), then follow resizes/rotation.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(Math.round(el.getBoundingClientRect().width));
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

function JudgementPositionChart({ t, names, scores, totalRounds }) {
  const [boxRef, width] = useElementWidth();
  const [focus, setFocus] = useState(null); // highlighted player index
  const [scrub, setScrub] = useState(null); // round index being replayed; null = latest
  const scrubBeforeDrag = useRef(null);

  const palette = POSITION_COLORS[t === THEMES.dark ? "dark" : "light"];
  const colorOf = p => palette[p % palette.length];
  const dashOf = p => (p >= palette.length ? "5 3" : undefined);
  const fmt = v => (v > 0 ? `+${v}` : `${v}`);

  const byRound = judgementPositions(scores);
  const played = byRound.length;
  const n = names.length;
  const view = scrub !== null && scrub < played ? scrub : played - 1;
  const at = byRound[view];

  // Geometry: the legend column and the plot share the same row grid, so row k
  // on the left is whoever sits in position k at the round being viewed.
  const rowH = n <= 6 ? 30 : n <= 10 ? 26 : 22;
  const padT = 18;
  const padB = 22;
  const H = padT + n * rowH + padB;
  const legendW = Math.round(Math.min(160, Math.max(116, width * 0.4)));
  const plotW = Math.max(60, width - legendW);
  const x0 = 10;
  const x1 = plotW - 10;
  const span = Math.max(1, (totalRounds || played) - 1, played - 1);
  const xAt = r => x0 + (r / span) * (x1 - x0);
  const yAt = slot => padT + slot * rowH + rowH / 2;

  const pathFor = p => byRound.map((rd, r) => {
    const x = xAt(r);
    const y = yAt(rd.slot[p]);
    if (r === 0) return `M${x},${y}`;
    const px = xAt(r - 1);
    const py = yAt(byRound[r - 1].slot[p]);
    const mx = (px + x) / 2;
    return `C${mx},${py} ${mx},${y} ${x},${y}`;
  }).join(" ");

  const roundFromEvent = e => {
    const rect = e.currentTarget.getBoundingClientRect();
    const r = Math.round(((e.clientX - rect.left - x0) / (x1 - x0)) * span);
    return Math.max(0, Math.min(played - 1, r));
  };

  const tickEvery = [1, 2, 5, 10].find(s => ((x1 - x0) / span) * s >= 22) || 10;
  const drawOrder = names.map((_, p) => p).sort((a, b) => (a === focus) - (b === focus));
  const lastX = xAt(played - 1);

  return (
    <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", padding: "12px 10px 8px", marginBottom: "20px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: "0 4px 6px", minHeight: "24px" }}>
        <div style={{ fontSize: "12px", color: t.rummyMuted, textAlign: "left", minWidth: 0 }}>
          {scrub === null && focus === null && "Tap a name to highlight · drag across to replay"}
          {scrub !== null && `Round ${view + 1}`}
          {scrub !== null && focus !== null && focus < n && " · "}
          {focus !== null && focus < n && (
            <span>
              <span style={{ color: t.text, fontWeight: 700 }}>{names[focus]}</span>
              {` ${at.tied[focus] ? "T" : "#"}${at.rank[focus]} · ${fmt(at.totals[focus])}`}
            </span>
          )}
        </div>
        {scrub !== null && (
          <button onClick={() => setScrub(null)} style={{ background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", color: t.text, fontSize: "12px", fontWeight: 700, padding: "3px 10px", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}>Back to now ✕</button>
        )}
      </div>
      <div ref={boxRef} style={{ display: "flex", width: "100%" }}>
        {width > 0 && (
          <>
            {/* Legend: one row per position at the round being viewed */}
            <div style={{ position: "relative", width: legendW, height: H, flexShrink: 0 }}>
              {names.map((name, p) => {
                const focused = focus === p;
                return (
                  <div key={p} onClick={() => setFocus(f => (f === p ? null : p))}
                    style={{ position: "absolute", left: 0, right: 0, top: padT + at.slot[p] * rowH, height: rowH, display: "flex", alignItems: "center", gap: "6px", padding: "0 4px 0 0", borderRadius: "6px", cursor: "pointer", background: focused ? t.rummyBg : "transparent", opacity: focus !== null && !focused ? 0.4 : 1, transition: "top 240ms ease, opacity 150ms" }}>
                    <span style={{ width: "20px", flexShrink: 0, textAlign: "right", fontSize: "11px", fontWeight: 700, color: t.rummyMuted, fontVariantNumeric: "tabular-nums" }}>{at.tied[p] ? `T${at.rank[p]}` : at.rank[p]}</span>
                    <svg width="16" height="8" aria-hidden="true" style={{ flexShrink: 0 }}>
                      <line x1="1.5" y1="4" x2="14.5" y2="4" stroke={colorOf(p)} strokeWidth="3" strokeLinecap="round" strokeDasharray={dashOf(p) ? "3 3" : undefined} />
                    </svg>
                    <span style={{ flex: 1, minWidth: 0, textAlign: "left", fontSize: "13px", fontWeight: focused ? 800 : 600, color: t.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
                    {scrub !== null && (
                      <span style={{ flexShrink: 0, fontSize: "11px", color: t.rummyMuted, fontVariantNumeric: "tabular-nums" }}>{fmt(at.totals[p])}</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Plot: drag (or hover with a mouse) to replay any round */}
            <svg width={plotW} height={H} role="img" aria-label="Each player's position after every round"
              style={{ display: "block", touchAction: "pan-y", cursor: "crosshair", userSelect: "none", WebkitUserSelect: "none" }}
              onPointerDown={e => {
                scrubBeforeDrag.current = scrub;
                setScrub(roundFromEvent(e));
                try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* keep scrubbing without capture */ }
              }}
              onPointerMove={e => { if (e.pointerType === "mouse" || e.buttons) setScrub(roundFromEvent(e)); }}
              onPointerCancel={() => setScrub(scrubBeforeDrag.current) /* page scrolled instead: undo */}
              onPointerLeave={e => { if (e.pointerType === "mouse") setScrub(null); }}>
              {names.map((_, k) => (
                <line key={k} x1={x0} x2={x1} y1={yAt(k)} y2={yAt(k)} stroke={t.rummyTableBorder} strokeWidth="1" />
              ))}
              {Array.from({ length: span + 1 }, (_, r) => r).filter(r => (r + 1) % tickEvery === 0 || (r === 0 && tickEvery >= 3)).map(r => (
                <text key={r} x={xAt(r)} y={H - 6} textAnchor="middle" fontSize="10" fill={t.rummyMuted} opacity={r < played ? 1 : 0.45} style={{ fontVariantNumeric: "tabular-nums" }}>{r + 1}</text>
              ))}
              {scrub !== null && (
                <g>
                  <line x1={xAt(view)} x2={xAt(view)} y1={padT - 4} y2={padT + n * rowH} stroke={t.rummyMuted} strokeWidth="1" />
                  <text x={Math.min(Math.max(xAt(view), 12), plotW - 12)} y={11} textAnchor="middle" fontSize="10" fontWeight="700" fill={t.text}>R{view + 1}</text>
                </g>
              )}
              {drawOrder.map(p => (
                <path key={p} d={pathFor(p)} fill="none" stroke={colorOf(p)} strokeWidth={focus === p ? 3.5 : 2} strokeDasharray={dashOf(p)} strokeLinecap="round" strokeLinejoin="round" opacity={focus !== null && focus !== p ? 0.15 : 1} />
              ))}
              {drawOrder.map(p => (
                <circle key={p} cx={lastX} cy={yAt(byRound[played - 1].slot[p])} r="4.5" fill={colorOf(p)} stroke={t.rummyCard} strokeWidth="2" opacity={focus !== null && focus !== p ? 0.15 : 1} />
              ))}
              {scrub !== null && view !== played - 1 && drawOrder.map(p => (
                <circle key={`s${p}`} cx={xAt(view)} cy={yAt(at.slot[p])} r="3.5" fill={colorOf(p)} stroke={t.rummyCard} strokeWidth="1.5" opacity={focus !== null && focus !== p ? 0.15 : 1} />
              ))}
            </svg>
          </>
        )}
      </div>
    </div>
  );
}

// ─── JUDGEMENT REPLAYS & PAST GAMES ───────────────────────────────────────────
// A finished game is small (names + per-round scores), so a replay link carries
// the whole game after `#replay=` (deflate + base64url; the # part never reaches
// a server). Bids and hit/bust are recovered from the scores: bid 0 scores ±5,
// bid N scores ±10N, positive = hit. Finished games also go to a "Past games"
// list on this phone (localStorage `judgement-history`, newest first, max 50).

const JUDGEMENT_HISTORY_KEY = "judgement-history";

function judgementBidFromScore(sc) {
  return Math.abs(sc) === 5 ? 0 : Math.abs(sc) / 10;
}

function loadPastGames() {
  try {
    const list = JSON.parse(localStorage.getItem(JUDGEMENT_HISTORY_KEY));
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}
function savePastGame(game) {
  const list = loadPastGames().filter(g => g.id !== game.id);
  list.unshift(game);
  localStorage.setItem(JUDGEMENT_HISTORY_KEY, JSON.stringify(list.slice(0, 50)));
}
function deletePastGame(id) {
  localStorage.setItem(JUDGEMENT_HISTORY_KEY, JSON.stringify(loadPastGames().filter(g => g.id !== id)));
}
function makeGameId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function toBase64Url(bytes) {
  let bin = "";
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(text) {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}

// "z" + deflated, or "j" + plain JSON where CompressionStream is unavailable.
async function encodeReplay(game) {
  const json = JSON.stringify({ v: 1, id: game.id ?? null, t: game.t ?? null, cfg: game.cfg, n: game.names, s: game.scores });
  const bytes = new TextEncoder().encode(json);
  if (typeof CompressionStream === "function") {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    return "z" + toBase64Url(new Uint8Array(await new Response(stream).arrayBuffer()));
  }
  return "j" + toBase64Url(bytes);
}
async function decodeReplay(code) {
  const bytes = fromBase64Url(code.slice(1));
  let json;
  if (code[0] === "z") {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    json = await new Response(stream).text();
  } else if (code[0] === "j") {
    json = new TextDecoder().decode(bytes);
  } else {
    throw new Error("Unknown replay format");
  }
  const d = JSON.parse(json);
  const ok = d && d.v === 1 && Array.isArray(d.n) && Array.isArray(d.s) && d.n.length === d.s.length
    && d.n.length >= 1 && d.n.length <= JUDGEMENT_MAX_PLAYERS && d.n.every(x => typeof x === "string")
    && d.s.every(arr => Array.isArray(arr) && arr.length <= 40 && arr.length === d.s[0].length && arr.every(Number.isFinite));
  if (!ok) throw new Error("Not a valid replay");
  return {
    id: typeof d.id === "string" && d.id.length <= 40 ? d.id : null,
    t: typeof d.t === "number" ? d.t : null,
    cfg: d.cfg || null, names: d.n, scores: d.s,
  };
}

const REPLAY_CODE_FROM_URL = (() => {
  try {
    const h = window.location.hash;
    return h.startsWith("#replay=") && h.length > 9 ? h.slice(8) : null;
  } catch { return null; }
})();

// Builds the replay link ahead of time so the tap can open the iOS share sheet
// immediately (Safari only allows share() right after a tap).
function ReplayShareButton({ game, style }) {
  const [link, setLink] = useState(null);
  const [copied, setCopied] = useState(false);
  const gameJson = JSON.stringify({ id: game.id ?? null, t: game.t ?? null, cfg: game.cfg, names: game.names, scores: game.scores });
  useEffect(() => {
    let alive = true;
    encodeReplay(JSON.parse(gameJson))
      .then(code => { if (alive) setLink(`${window.location.origin}/#replay=${code}`); })
      .catch(() => { if (alive) setLink(null); });
    return () => { alive = false; };
  }, [gameJson]);
  const share = async () => {
    if (!link) return;
    if (typeof navigator.share === "function") {
      try { await navigator.share({ title: "Judgement replay", url: link }); return; }
      catch (e) { if (e?.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", link);
    }
  };
  return (
    <button onClick={share} disabled={!link} style={{ background: "#2e7d5b", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: link ? "pointer" : "default", fontFamily: "inherit", opacity: link ? 1 : 0.6, ...style }}>
      {copied ? "Link copied ✓" : "🔗 Share replay"}
    </button>
  );
}

function JudgementReplay({ t, game, onBack, onDelete, onSave }) {
  const [showBids, setShowBids] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saved, setSaved] = useState(false);
  const n = game.names.length;
  const rounds = game.scores[0]?.length || 0;
  const ranked = withTiedRanks(game.names
    .map((name, i) => ({ name, i, total: game.scores[i].reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total));
  const date = game.t ? new Date(game.t).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : null;
  const label = { fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em" };
  const pill = active => ({ background: active ? t.rummyAccent : "transparent", border: "none", borderRadius: "14px", color: active ? "#fff" : t.rummyMuted, fontSize: "12px", fontWeight: 700, padding: "4px 12px", cursor: "pointer", fontFamily: "inherit" });

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif", paddingBottom: "40px" }}>
      <div style={{ background: t.rummyHeader, position: "sticky", top: 0, zIndex: 30 }}>
        <div style={{ padding: "20px 24px 12px", textAlign: "center", position: "relative" }}>
          {onBack && <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>}
          <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "22px", fontWeight: 900, color: t.rummyHeaderText, margin: "0 0 4px" }}>🎴 Judgement Replay</h1>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "12px" }}>{[date, `${rounds} rounds`, `${n} players`].filter(Boolean).join(" · ")}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: "10px", paddingBottom: "14px", flexWrap: "wrap" }}>
          <ReplayShareButton game={game} />
          {onSave && (
            <button onClick={() => { onSave(); setSaved(true); }} disabled={saved} style={{ background: t.rummyAccent, border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: saved ? "default" : "pointer", fontFamily: "inherit" }}>{saved ? "Saved ✓" : "⭐ Save to my games"}</button>
          )}
          {onDelete && (
            <button onClick={() => setConfirmDelete(true)} style={{ background: "#c0392b", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>🗑 Delete</button>
          )}
        </div>
      </div>

      <div style={{ padding: "20px 16px", maxWidth: "540px", margin: "0 auto" }}>
        <div style={{ ...label, marginBottom: "10px" }}>Final standings</div>
        {ranked.map(p => (
          <div key={p.i} style={{ display: "flex", alignItems: "center", gap: "14px", background: p.rank === 1 ? t.rummyCard : t.rummyBg, border: `2px solid ${p.rank === 1 ? t.rummyAccent : t.rummyCardBorder}`, borderRadius: "14px", padding: "14px 16px", marginBottom: "10px", boxShadow: p.rank === 1 ? t.cardShadow : "none" }}>
            <div style={{ width: "34px", textAlign: "center", flexShrink: 0 }}><JudgementRankBadge rank={p.rank} tied={p.tied} t={t} /></div>
            <div style={{ flex: 1, minWidth: 0, fontFamily: "'Playfair Display', Georgia, serif", fontSize: "17px", fontWeight: 700, color: t.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
            <div style={{ fontSize: "20px", fontWeight: 800, color: p.total >= 0 ? t.rummyAccent : t.rummyDanger }}>{p.total > 0 ? `+${p.total}` : p.total}</div>
          </div>
        ))}

        {rounds >= 2 && n >= 2 && (
          <>
            <div style={{ ...label, margin: "24px 0 10px" }}>Position over time</div>
            <JudgementPositionChart t={t} names={game.names} scores={game.scores} totalRounds={rounds} />
          </>
        )}

        {rounds > 0 && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "24px 0 10px" }}>
              <div style={label}>Round by round</div>
              <div style={{ display: "flex", background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "16px", padding: "2px" }}>
                <button onClick={() => setShowBids(false)} style={pill(!showBids)}>Scores</button>
                <button onClick={() => setShowBids(true)} style={pill(showBids)}>Bids</button>
              </div>
            </div>
            <JudgementScoreboard t={t} names={game.names} scores={game.scores} showBids={showBids} />
          </>
        )}
      </div>

      {confirmDelete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "360px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>🗑</div>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>Delete this game?</div>
            <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "24px" }}>It's removed from Past games on this phone. Replay links you've already shared keep working.</div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => setConfirmDelete(false)} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
              <button onClick={onDelete} style={{ flex: 1, padding: "12px", background: "#c0392b", border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Opened from a replay link: unpack the game from the URL, then show it.
function JudgementReplayLink({ t, code, onExit }) {
  const [game, setGame] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    document.title = "Judgement · Replay";
    let alive = true;
    decodeReplay(code)
      .then(g => { if (alive) setGame(g); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [code]);
  if (game) {
    return <JudgementReplay t={t} game={game} onBack={onExit}
      onSave={() => savePastGame({ ...game, id: game.id || `link-${game.t ?? ""}-${game.names.join("|")}` })} />;
  }
  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "'Lora', Georgia, serif" }}>
      <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", padding: "28px 20px", textAlign: "center", color: t.rummyMuted, fontSize: "14px", maxWidth: "360px" }}>
        {failed ? (
          <>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>🤔</div>
            This replay link looks incomplete. Ask for the link again; it may have been cut off when it was copied.
            <div><button onClick={onExit} style={{ marginTop: "16px", background: t.rummyAccent, border: "none", borderRadius: "12px", color: "#fff", fontSize: "14px", fontWeight: 700, padding: "10px 18px", cursor: "pointer", fontFamily: "inherit" }}>Open the app</button></div>
          </>
        ) : "Loading replay…"}
      </div>
    </div>
  );
}

// "Past games" list on the Judgement start screen.
function JudgementPastGames({ t, onOpen }) {
  const [games] = useState(loadPastGames);
  if (games.length === 0) return null;
  return (
    <div style={{ marginTop: "32px" }}>
      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Past Games</div>
      {games.map(g => {
        const totals = g.scores.map(arr => arr.reduce((a, b) => a + b, 0));
        const top = Math.max(...totals);
        const winners = g.names.filter((_, i) => totals[i] === top).join(" & ");
        const rounds = g.scores[0]?.length || 0;
        const date = g.t ? new Date(g.t).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "Saved game";
        return (
          <div key={g.id} onClick={() => onOpen(g)} style={{ display: "flex", alignItems: "center", gap: "12px", background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", padding: "12px 14px", marginBottom: "8px", cursor: "pointer", textAlign: "left" }}>
            <div style={{ fontSize: "22px" }}>🏆</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, color: t.text, fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{winners} · {top > 0 ? `+${top}` : top}</div>
              <div style={{ fontSize: "12px", color: t.rummyMuted }}>{date} · {g.names.length} players · {rounds} rounds</div>
            </div>
            <div style={{ fontSize: "20px", color: t.rummyMuted }}>›</div>
          </div>
        );
      })}
    </div>
  );
}

// ─── JUDGEMENT LIVE VIEWER ────────────────────────────────────────────────────

function JudgementLive({ t, id }) {
  const [data, setData] = useState(null);
  const [conn, setConn] = useState("connecting"); // connecting | live | lost

  useEffect(() => {
    document.title = "Judgement · Live Scores";
    let es = null;
    let latestTs = 0;
    const connect = () => {
      if (es) es.close();
      es = new EventSource(`${LIVE_RELAY}/${id}/sse?since=all`);
      es.onopen = () => setConn("live");
      es.onerror = () => setConn("lost");
      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.event !== "message") return;
          const d = JSON.parse(msg.message);
          if (d?.v !== 1 || !(d.ts > latestTs)) return;
          latestTs = d.ts;
          setData(d);
        } catch { /* ignore anything that isn't a scoreboard snapshot */ }
      };
    };
    connect();
    // iOS Safari drops the connection while the phone sleeps; reopen it on return.
    const onVisible = () => { if (document.visibilityState === "visible") connect(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { es?.close(); document.removeEventListener("visibilitychange", onVisible); };
  }, [id]);

  const rounds = data ? buildJudgementRounds(data.cfg || {}) : [];
  const names = data?.names || [];
  const scores = data?.scores || [];
  const bids = data?.bids || [];
  const playing = data?.phase === "playing";
  const finished = data?.phase === "finished";
  const started = playing || finished;
  const roundCards = rounds[data?.round]?.cards ?? 0;
  const trump = JUDGEMENT_TRUMP_CYCLE[(data?.round || 0) % 5];
  const ranked = withTiedRanks(names
    .map((name, i) => ({ name, i, total: (scores[i] || []).reduce((a, b) => a + b, 0), bid: bids[i] }))
    .sort((a, b) => b.total - a.total));
  const showTable = started && !data.totalsOnly && scores[0]?.length > 0;
  const showChart = started && !data.totalsOnly && scores[0]?.length >= 2 && names.length >= 2;
  const bidsLocked = playing && data.sub === "results" && bids.length > 0;
  const bidTotal = bids.reduce((a, b) => a + b, 0);
  const live = {
    connecting: { dot: "rgba(255,255,255,0.5)", label: "CONNECTING…" },
    live: { dot: "#4cd964", label: "LIVE" },
    lost: { dot: "#f5a623", label: "RECONNECTING…" },
  }[conn];

  let subtitle = "Waiting for the scorekeeper…";
  if (data?.phase === "setup") subtitle = "Setting up the next game…";
  const playedCount = scores[0]?.length || 0;
  if (finished) subtitle = playedCount < rounds.length ? `Final scores · ended after ${playedCount} of ${rounds.length} rounds` : `Final scores · ${rounds.length} rounds`;
  if (playing) subtitle = `Round ${data.round + 1} of ${rounds.length} · ${roundCards} card${roundCards !== 1 ? "s" : ""} dealt`;
  const status = playing ? (data.sub === "results" && bids.length ? "Bids are in · round in play" : "Bidding…") : null;

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif", paddingBottom: "40px" }}>
      <div style={{ background: t.rummyHeader, position: "sticky", top: 0, zIndex: 30 }}>
        <div style={{ padding: "16px 24px 14px", textAlign: "center" }}>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 900, color: t.rummyHeaderText }}>🎴 Judgement</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginTop: "6px", background: "rgba(255,255,255,0.12)", borderRadius: "20px", padding: "3px 10px", fontSize: "11px", fontWeight: 700, color: "#fff", letterSpacing: "0.06em" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: live.dot }} />
            {live.label}
          </div>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "12px", marginTop: "8px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
            <span>{subtitle}</span>
            {playing && (
              <span style={{ background: "rgba(255,255,255,0.15)", borderRadius: "20px", padding: "2px 10px", fontWeight: 700, fontSize: "13px", color: trump.color, letterSpacing: "0.02em" }}>
                {trump.symbol} {trump.suit}
              </span>
            )}
          </div>
        </div>
      </div>

      <div style={{ padding: "20px 16px", maxWidth: "540px", margin: "0 auto" }}>
        {!started && (
          <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", padding: "28px 20px", textAlign: "center", color: t.rummyMuted, fontSize: "14px", lineHeight: 1.5 }}>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>📡</div>
            Scores will appear here as soon as the game starts.<br />Keep this page open; it updates by itself.
          </div>
        )}

        {started && (
          <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "16px", justifyContent: "center" }}>
            {rounds.map((r, i) => {
              const done = finished ? i < playedCount : i < data.round;
              const active = playing && i === data.round;
              return (
                <div key={i} style={{
                  width: "28px", height: "28px", borderRadius: "50%",
                  background: done ? t.rummyAccent : active ? t.rummyAccentLight : t.rummyCard,
                  border: `2px solid ${active || done ? t.rummyAccent : t.rummyTableBorder}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "10px", fontWeight: 700,
                  color: done ? "#fff" : active ? t.accentDark : t.rummyMuted,
                }}>{r.cards}</div>
              );
            })}
          </div>
        )}

        {status && (
          <div style={{ textAlign: "center", fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: bidsLocked ? "4px" : "12px" }}>{status}</div>
        )}

        {bidsLocked && (
          <div style={{ textAlign: "center", fontSize: "14px", color: t.rummyMuted, marginBottom: "14px" }}>
            <JudgementBidCount total={bidTotal} tricks={roundCards} t={t} />
          </div>
        )}

        {started && ranked.map(p => (
          <div key={p.i} style={{ display: "flex", alignItems: "center", gap: "14px", background: p.rank === 1 ? t.rummyCard : t.rummyBg, border: `2px solid ${p.rank === 1 ? t.rummyAccent : t.rummyCardBorder}`, borderRadius: "14px", padding: "14px 16px", marginBottom: "10px", boxShadow: p.rank === 1 ? t.cardShadow : "none" }}>
            <div style={{ width: "34px", textAlign: "center", flexShrink: 0 }}><JudgementRankBadge rank={p.rank} tied={p.tied} t={t} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "17px", fontWeight: 700, color: t.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
              {playing && p.bid !== undefined && (
                <div style={{ fontSize: "12px", marginTop: "2px", color: p.bid > 0 ? t.rummyDanger : t.rummyMuted, fontWeight: p.bid > 0 ? 800 : 400 }}>Bid {p.bid} this round</div>
              )}
            </div>
            <div style={{ fontSize: "20px", fontWeight: 800, color: p.total >= 0 ? t.rummyAccent : t.rummyDanger }}>{p.total > 0 ? `+${p.total}` : p.total}</div>
          </div>
        ))}

        {showChart && (
          <>
            <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", margin: "22px 0 10px" }}>Position over time</div>
            <JudgementPositionChart t={t} names={names} scores={scores} totalRounds={finished ? playedCount : rounds.length} />
          </>
        )}

        {showTable && (
          <>
            <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", margin: "22px 0 10px" }}>Round by round</div>
            <JudgementScoreboard t={t} names={names} scores={scores} />
          </>
        )}

        {started && (
          <div style={{ textAlign: "center", fontSize: "11px", color: t.rummyMuted, marginTop: "8px" }}>Updates automatically · no refresh needed</div>
        )}
      </div>
    </div>
  );
}

// Round-by-round table, sorted by total, with rank movement since last round.
function JudgementScoreboard({ t, names, scores: allScores, showBids = false }) {
  const totals = allScores.map(arr => arr.reduce((a, b) => a + b, 0));
  const sorted = names
    .map((name, pi) => ({ name, pi, total: totals[pi], scores: allScores[pi] || [] }))
    .sort((a, b) => b.total - a.total);
  // Compute rank movement: compare rank this round vs previous round
  const prevTotals = sorted.map(({ scores }) => scores.slice(0, -1).reduce((a, b) => a + b, 0));
  const prevRanked = [...sorted].sort((a, b) => {
    const ai = sorted.indexOf(a), bi = sorted.indexOf(b);
    return prevTotals[bi] - prevTotals[ai];
  }).map(p => p.pi);
  const currRanked = sorted.map(p => p.pi);
  return (
    <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", marginBottom: "20px", overflow: "hidden" }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", fontSize: "13px", tableLayout: "auto" }}>
          <thead>
            <tr style={{ background: t.rummyBg }}>
              <th style={{ padding: "10px 12px", textAlign: "left", color: t.rummyMuted, fontWeight: 600, whiteSpace: "nowrap", position: "sticky", left: 0, background: t.rummyBg, zIndex: 2, minWidth: "90px" }}>Player</th>
              {allScores[0].map((_, ri) => (
                <th key={ri} style={{ padding: "10px 8px", textAlign: "center", color: t.rummyMuted, fontWeight: 600, whiteSpace: "nowrap" }}>R{ri + 1}</th>
              ))}
              <th style={{ padding: "10px 8px", textAlign: "center", color: t.rummyAccent, fontWeight: 700, whiteSpace: "nowrap" }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ name, pi, total, scores }, rank) => {
              const prevRank = prevRanked.indexOf(pi);
              const moved = scores.length > 1 ? prevRank - rank : null;
              return (
                <tr key={pi} style={{ borderTop: `1px solid ${t.rummyTableBorder}` }}>
                  <td style={{ padding: "9px 12px", color: t.text, fontWeight: 600, whiteSpace: "nowrap", position: "sticky", left: 0, background: t.rummyCard, zIndex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span>{name}</span>
                      {moved !== null && moved !== 0 && (
                        <span style={{ fontSize: "11px", fontWeight: 700, color: moved > 0 ? t.successBorder : t.rummyDanger }}>
                          {moved > 0 ? `▲${moved}` : `▼${Math.abs(moved)}`}
                        </span>
                      )}
                      {moved === 0 && scores.length > 1 && (
                        <span style={{ fontSize: "11px", color: t.rummyMuted }}>–</span>
                      )}
                    </div>
                  </td>
                  {scores.map((sc, ri) => (
                    <td key={ri} style={{ padding: "9px 8px", textAlign: "center", color: sc >= 0 ? t.rummyAccent : t.rummyDanger, fontWeight: 600 }}>{showBids ? `${judgementBidFromScore(sc)}${sc > 0 ? "✓" : "✗"}` : (sc > 0 ? `+${sc}` : sc)}</td>
                  ))}
                  <td style={{ padding: "9px 8px", textAlign: "center", fontWeight: 800, color: total >= 0 ? t.rummyAccent : t.rummyDanger, whiteSpace: "nowrap" }}>{total > 0 ? `+${total}` : total}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── JUDGEMENT COMPONENT ──────────────────────────────────────────────────────

function Judgement({ t, onBack }) {
  const [state, setState] = useState(loadJudgementState);
  const [showRules, setShowRules] = useState(false);
  const [showRestart, setShowRestart] = useState(false);
  const [savedRound] = useState(() => loadJudgementRound(state));
  const [bidInputs, setBidInputs] = useState(savedRound.bidInputs);
  const [hitInputs, setHitInputs] = useState(savedRound.hitInputs); // null | true | false per player
  const [subPhase, setSubPhase] = useState(savedRound.subPhase); // "bidding" | "results"
  const [showShare, setShowShare] = useState(false);
  const [showNames, setShowNames] = useState(false);
  const [replayGame, setReplayGame] = useState(null); // a Past game being viewed
  const [showEndEarly, setShowEndEarly] = useState(false);
  const [liveStatus, setLiveStatus] = useState("idle"); // idle | sending | ok | error
  const [liveRetry, setLiveRetry] = useState(0);

  const roundConfig = state.roundConfig || { maxCards: 9, direction: "down", roundsAtOne: 2 };
  const ROUNDS = buildJudgementRounds(roundConfig);

  useEffect(() => {
    localStorage.setItem(JUDGEMENT_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Publish a snapshot to live viewers whenever the scoreboard changes (debounced).
  const liveId = state.liveId;
  const livePayload = liveId ? JSON.stringify(packLiveState(state, subPhase)) : null;
  useEffect(() => {
    if (!liveId) return;
    let cancelled = false;
    let retryTimer;
    const sendTimer = setTimeout(async () => {
      setLiveStatus("sending");
      try {
        const body = JSON.stringify({ ...JSON.parse(livePayload), ts: Date.now() });
        const res = await fetch(`${LIVE_RELAY}/${liveId}`, { method: "POST", body });
        if (!res.ok) throw new Error(`relay ${res.status}`);
        if (!cancelled) setLiveStatus("ok");
      } catch {
        if (!cancelled) {
          setLiveStatus("error");
          retryTimer = setTimeout(() => setLiveRetry(r => r + 1), 5000);
        }
      }
    }, 600);
    return () => { cancelled = true; clearTimeout(sendTimer); clearTimeout(retryTimer); };
  }, [liveId, livePayload, liveRetry]);

  const openShare = () => {
    if (!state.liveId) setState(s => ({ ...s, liveId: makeLiveId() }));
    setShowShare(true);
  };
  const stopSharing = () => {
    setState(s => ({ ...s, liveId: null }));
    setLiveStatus("idle");
    setShowShare(false);
  };

  // Reset bid/hit inputs when the round actually changes. Skips the first render,
  // so a round restored from storage after reopening the app isn't wiped.
  const roundKey = `${state.phase}:${state.currentRound}`;
  const lastRoundKey = useRef(roundKey);
  useEffect(() => {
    if (lastRoundKey.current === roundKey) return;
    lastRoundKey.current = roundKey;
    if (state.phase === "playing") {
      setBidInputs(Array(state.playerCount).fill(""));
      setHitInputs(Array(state.playerCount).fill(null));
      setSubPhase("bidding");
    }
  }, [roundKey, state.phase, state.playerCount]);

  useEffect(() => {
    localStorage.setItem(JUDGEMENT_ROUND_KEY, JSON.stringify({ round: state.currentRound, bidInputs, hitInputs, subPhase }));
  }, [state.currentRound, bidInputs, hitInputs, subPhase]);

  const handleStart = () => {
    setState(s => ({
      ...s,
      phase: "playing",
      scores: Array(s.playerCount).fill(null).map(() => []),
      currentRound: 0,
      bids: [],
      results: [],
      gameId: makeGameId(),
      finishedAt: null,
    }));
  };

  const handleRestart = () => {
    const fresh = defaultJudgementState();
    fresh.playerCount = state.playerCount;
    fresh.names = state.names.slice(0, state.playerCount);
    fresh.roundConfig = state.roundConfig;
    fresh.liveId = state.liveId; // viewers keep the same link across games
    setState(fresh);
    setShowRestart(false);
  };

  const round = ROUNDS[state.currentRound];
  const tricks = round?.cards ?? 0;

  const handleSubmitBids = () => {
    const parsed = bidInputs.map(v => { const n = parseInt(v); return isNaN(n) ? 0 : n; });
    if (parsed.some(b => b < 0)) { alert("Bids cannot be negative."); return; }
    setState(s => ({ ...s, bids: parsed }));
    setSubPhase("results");
  };

  const handleSubmitResults = () => {
    if (hitInputs.some(v => v === null)) { alert("Please mark hit or bust for every player."); return; }
    const roundScores = state.bids.map((bid, i) => {
      const hit = hitInputs[i];
      return calcJudgementScore(bid, hit ? bid : (bid === 0 ? 1 : 0));
    });
    const newScores = state.scores.map((arr, i) => [...arr, roundScores[i]]);
    const isLast = state.currentRound === ROUNDS.length - 1;
    const gameId = state.gameId || makeGameId(); // games started before Past games existed get one now
    const finishedAt = isLast ? Date.now() : state.finishedAt ?? null;
    if (isLast) {
      savePastGame({ id: gameId, t: finishedAt, cfg: roundConfig, names: state.names.slice(0, state.playerCount), scores: newScores.slice(0, state.playerCount) });
    }
    setState(s => ({
      ...s,
      scores: newScores,
      currentRound: isLast ? s.currentRound : s.currentRound + 1,
      phase: isLast ? "finished" : "playing",
      bids: [],
      results: hitInputs,
      gameId,
      finishedAt,
    }));
    // Reset in the same render so the results card never shows with bids cleared (NaN flash)
    setSubPhase("bidding");
    setBidInputs(Array(state.playerCount).fill(""));
    setHitInputs(Array(state.playerCount).fill(null));
  };

  const totals = state.scores.map(arr => arr.reduce((a, b) => a + b, 0));
  const ranked = withTiedRanks(state.names.slice(0, state.playerCount)
    .map((name, i) => ({ name, i, total: totals[i] }))
    .sort((a, b) => b.total - a.total));

  const inputStyle = {
    width: "60px", padding: "8px 4px", textAlign: "center",
    background: t.rummyInputBg, border: `1px solid ${t.rummyTableBorder}`,
    borderRadius: "8px", color: t.text, fontSize: "16px", fontFamily: "inherit",
  };

  const headerStyle = {
    background: t.rummyHeader, padding: "0 0 0 0",
    position: "sticky", top: 0, zIndex: 30,
  };

  const liveButton = (
    <button onClick={openShare} style={{ background: state.liveId ? (liveStatus === "error" ? t.rummyDanger : "#2e7d5b") : "rgba(255,255,255,0.15)", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>📡 Live</button>
  );
  const shareModal = showShare && state.liveId && (
    <LiveShareModal t={t} id={state.liveId} status={liveStatus} onClose={() => setShowShare(false)} onStop={stopSharing} />
  );
  const namesModal = showNames && (
    <JudgementNamesModal t={t} names={state.names.slice(0, state.playerCount)} onClose={() => setShowNames(false)}
      onSave={draft => {
        setState(s => {
          const names = [...s.names];
          draft.forEach((v, i) => { names[i] = v.trim() || `Player ${i + 1}`; });
          return { ...s, names };
        });
        setShowNames(false);
      }} />
  );
  const playedRounds = state.scores[0]?.length || 0;
  const positionChart = state.phase !== "setup" && state.playerCount >= 2 && playedRounds >= 2 && (
    <>
      <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", margin: "24px 0 10px" }}>Position over time</div>
      <JudgementPositionChart t={t} names={state.names.slice(0, state.playerCount)} scores={state.scores.slice(0, state.playerCount)} totalRounds={state.phase === "finished" ? playedRounds : ROUNDS.length} />
    </>
  );

  // End early: final scores = rounds scored so far; the unscored round in
  // progress is dropped. Saved to Past Games like a normal finish. Resume puts
  // the game back at that round (same game id, so Past Games gets replaced).
  const endEarly = () => {
    const gameId = state.gameId || makeGameId();
    const finishedAt = Date.now();
    savePastGame({ id: gameId, t: finishedAt, cfg: roundConfig, names: state.names.slice(0, state.playerCount), scores: state.scores.slice(0, state.playerCount) });
    setState(s => ({ ...s, phase: "finished", bids: [], gameId, finishedAt, endedEarly: true }));
    setShowEndEarly(false);
  };
  const resumeGame = () => setState(s => ({ ...s, phase: "playing", endedEarly: false, finishedAt: null }));
  const endModal = showEndEarly && (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "360px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
        <div style={{ fontSize: "32px", marginBottom: "12px" }}>🏁</div>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>End game now?</div>
        <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "24px", lineHeight: 1.45 }}>
          Final scores use the {playedRounds} round{playedRounds !== 1 ? "s" : ""} played. Round {state.currentRound + 1} hasn't been scored, so it won't count. You can resume from the final screen.
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={() => setShowEndEarly(false)} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
          <button onClick={endEarly} style={{ flex: 1, padding: "12px", background: t.rummyAccent, border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>End game</button>
        </div>
      </div>
    </div>
  );

  // ── Past game replay ──
  if (replayGame) {
    return <JudgementReplay t={t} game={replayGame} onBack={() => setReplayGame(null)}
      onDelete={() => { deletePastGame(replayGame.id); setReplayGame(null); }} />;
  }

  // ── Setup screen ──
  if (state.phase === "setup") {
    return (
      <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif" }}>
        <div style={headerStyle}>
          <div style={{ padding: "20px 24px 20px", textAlign: "center", position: "relative" }}>
            <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
            <div style={{ fontSize: "36px", marginBottom: "4px" }}>🎴</div>
            <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "24px", fontWeight: 900, color: t.rummyHeaderText, margin: "0 0 4px" }}>Judgement</h1>
            <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "13px" }}>Trick-taking · Bid exactly right</div>
          </div>
        </div>
        <div style={{ padding: "28px 20px", maxWidth: "480px", margin: "0 auto" }}>

          {/* Round structure config */}
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Max Cards in Hand</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
            {[1,2,3,4,5,6,7,8,9,10,11,12,13].map(n => (
              <button key={n} onClick={() => setState(s => ({ ...s, roundConfig: { ...roundConfig, maxCards: n } }))}
                style={{ width: "40px", height: "40px", borderRadius: "50%", border: `2px solid ${roundConfig.maxCards === n ? t.rummyAccent : t.inputBorder}`, background: roundConfig.maxCards === n ? t.rummyAccent : t.inputBg, color: roundConfig.maxCards === n ? "#fff" : t.text, fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                {n}
              </button>
            ))}
          </div>

          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Direction</div>
          <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
            {[{ val: "down", label: "↓ Down only" }, { val: "up", label: "↑ Up only" }, { val: "mountain", label: "↓↑ Down then up" }].map(({ val, label }) => (
              <button key={val} onClick={() => setState(s => ({ ...s, roundConfig: { ...roundConfig, direction: val } }))}
                style={{ flex: 1, padding: "10px 6px", borderRadius: "10px", border: `2px solid ${roundConfig.direction === val ? t.rummyAccent : t.inputBorder}`, background: roundConfig.direction === val ? t.rummyAccent : t.inputBg, color: roundConfig.direction === val ? "#fff" : t.text, fontSize: "12px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", lineHeight: 1.3 }}>
                {label}
              </button>
            ))}
          </div>

          {roundConfig.maxCards > 1 && (
            <>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Rounds at 1 Card</div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => setState(s => ({ ...s, roundConfig: { ...roundConfig, roundsAtOne: n } }))}
                    style={{ width: "40px", height: "40px", borderRadius: "50%", border: `2px solid ${roundConfig.roundsAtOne === n ? t.rummyAccent : t.inputBorder}`, background: roundConfig.roundsAtOne === n ? t.rummyAccent : t.inputBg, color: roundConfig.roundsAtOne === n ? "#fff" : t.text, fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                    {n}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Round preview */}
          <div style={{ background: t.bgAlt, border: `1px solid ${t.inputBorder}`, borderRadius: "12px", padding: "12px 14px", marginBottom: "24px" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>Round Preview — {buildJudgementRounds(roundConfig).length} rounds</div>
            <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
              {buildJudgementRounds(roundConfig).map((r, i) => (
                <div key={i} style={{ width: "26px", height: "26px", borderRadius: "50%", background: t.rummyCard, border: `1px solid ${t.inputBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 700, color: t.rummyMuted }}>{r.cards}</div>
              ))}
            </div>
          </div>

          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "12px" }}>Number of Players</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" }}>
            {[2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(n => (
              <button key={n} onClick={() => setState(s => ({ ...s, playerCount: n }))}
                style={{ width: "40px", height: "40px", borderRadius: "50%", border: `2px solid ${state.playerCount === n ? t.rummyAccent : t.inputBorder}`, background: state.playerCount === n ? t.rummyAccent : t.inputBg, color: state.playerCount === n ? "#fff" : t.text, fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                {n}
              </button>
            ))}
          </div>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text, marginBottom: "16px" }}>Player Names</div>
          {Array.from({ length: state.playerCount }, (_, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: t.rummyAccent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: "#fff", flexShrink: 0 }}>{i + 1}</div>
              <input
                value={state.names[i]}
                onChange={e => {
                  const names = [...state.names];
                  names[i] = e.target.value;
                  setState(s => ({ ...s, names }));
                }}
                placeholder={`Player ${i + 1}`}
                style={{ flex: 1, padding: "10px 14px", background: t.inputBg, border: `1px solid ${t.inputBorder}`, borderRadius: "10px", color: t.text, fontSize: "15px", fontFamily: "inherit" }}
              />
            </div>
          ))}
          <button onClick={handleStart} style={{ marginTop: "24px", width: "100%", padding: "14px", background: t.rummyAccent, border: "none", borderRadius: "12px", color: "#fff", fontSize: "16px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>
            Start Game →
          </button>
          <JudgementPastGames t={t} onOpen={setReplayGame} />
        </div>
      </div>
    );
  }

  // ── Finished screen ──
  if (state.phase === "finished") {
    return (
      <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif" }}>
        <div style={headerStyle}>
          <div style={{ padding: "20px 24px 20px", textAlign: "center", position: "relative" }}>
            <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
            <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "24px", fontWeight: 900, color: t.rummyHeaderText, margin: "0 0 4px" }}>Final Scores</h1>
            <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "13px" }}>
              {playedRounds < ROUNDS.length ? `Judgement · ended after ${playedRounds} of ${ROUNDS.length} rounds` : `Judgement · ${ROUNDS.length} rounds complete`}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", paddingBottom: "16px", gap: "10px", flexWrap: "wrap", padding: "0 12px 16px" }}>
            {liveButton}
            <ReplayShareButton game={{ id: state.gameId ?? null, t: state.finishedAt ?? null, cfg: roundConfig, names: state.names.slice(0, state.playerCount), scores: state.scores.slice(0, state.playerCount) }} />
            {playedRounds < ROUNDS.length && (
              <button onClick={resumeGame} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>↩ Resume</button>
            )}
            <button onClick={() => setShowRestart(true)} style={{ background: "#c0392b", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>🔄 New Game</button>
          </div>
        </div>
        <div style={{ padding: "24px 20px", maxWidth: "480px", margin: "0 auto" }}>
          {ranked.map(p => (
            <div key={p.i} style={{ display: "flex", alignItems: "center", gap: "14px", background: p.rank === 1 ? t.rummyCard : t.rummyBg, border: `2px solid ${p.rank === 1 ? t.rummyAccent : t.rummyCardBorder}`, borderRadius: "14px", padding: "16px 18px", marginBottom: "10px", boxShadow: p.rank === 1 ? t.cardShadow : "none" }}>
              <div style={{ width: "36px", textAlign: "center", flexShrink: 0 }}><JudgementRankBadge rank={p.rank} tied={p.tied} t={t} /></div>
              <div style={{ flex: 1, fontFamily: "'Playfair Display', Georgia, serif", fontSize: "17px", fontWeight: 700, color: t.text }}>{p.name}</div>
              <div style={{ fontSize: "20px", fontWeight: 800, color: p.total >= 0 ? t.rummyAccent : t.rummyDanger }}>{p.total > 0 ? `+${p.total}` : p.total}</div>
            </div>
          ))}
          <div style={{ textAlign: "center", fontSize: "12px", color: t.rummyMuted, margin: "4px 0 0" }}>Saved to Past Games on this phone · Share replay sends a link anyone can open</div>
          {positionChart}
        </div>
        {shareModal}
        {showRestart && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
            <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "360px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
              <div style={{ fontSize: "32px", marginBottom: "12px" }}>🔄</div>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>Start New Game?</div>
              <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "24px" }}>All scores will be cleared.</div>
              <div style={{ display: "flex", gap: "12px" }}>
                <button onClick={() => setShowRestart(false)} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
                <button onClick={handleRestart} style={{ flex: 1, padding: "12px", background: "#c0392b", border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>Restart</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── Playing screen ──
  const TRUMP_CYCLE = JUDGEMENT_TRUMP_CYCLE;
  const getTrump = (roundIndex) => TRUMP_CYCLE[roundIndex % 5];
  const currentTrump = getTrump(state.currentRound);

  const totalRounds = ROUNDS.length;
  const JUDGEMENT_RULES = [
    { title: "Objective", text: "Predict exactly how many tricks you'll win each round. Score points only if you hit your bid exactly." },
    { title: "Round Structure", text: `The number of cards dealt per round is configured before the game starts. Each round, one player leads a trick; others must follow suit if able. Highest trump wins; if no trump played, highest card of the led suit wins.` },
    { title: "Bidding", text: "All players reveal their bid simultaneously (fist down, fingers up). There is no restriction on the total bids — they can equal the number of tricks available." },
    { title: "Trump", text: "Trump rotates on a fixed 5-round cycle: ♠ Spades → ♥ Hearts → ♣ Clubs → ♦ Diamonds → ∅ No Trump, then repeats. So rounds 1, 6, 11... are Spades; rounds 5, 10, 15... are No Trump." },
    { title: "Scoring", text: "Bid 0 and make 0 → +5. Bid 0 and miss → −5. Bid N (≥1) and hit exactly → +10×N. Bid N (≥1) and miss → −10×N. Only an exact hit scores — overbidding and underbidding both lose the same amount." },
  ];

  return (
    <div style={{ minHeight: "100vh", background: t.rummyBg, fontFamily: "'Lora', Georgia, serif", paddingBottom: "60px" }}>
      {/* Sticky header */}
      <div style={headerStyle}>
        <div style={{ padding: "16px 24px 12px", textAlign: "center", position: "relative" }}>
          <button onClick={onBack} style={{ position: "absolute", left: 16, top: 16, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 900, color: t.rummyHeaderText }}>Judgement</div>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "12px", marginTop: "2px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
            <span>Round {state.currentRound + 1} of {ROUNDS.length} · {tricks} card{tricks !== 1 ? "s" : ""} dealt</span>
            <span style={{ background: "rgba(255,255,255,0.15)", borderRadius: "20px", padding: "2px 10px", fontWeight: 700, fontSize: "13px", color: currentTrump.color, letterSpacing: "0.02em" }}>
              {currentTrump.symbol} {currentTrump.suit}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", paddingBottom: "14px", gap: "10px" }}>
          <button onClick={() => setShowRules(r => !r)} style={{ background: t.rummyAccent, border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>📖 Rules</button>
          {liveButton}
          <button onClick={() => setShowRestart(true)} style={{ background: "#c0392b", border: "none", borderRadius: "20px", color: "#fff", fontSize: "13px", fontWeight: 700, padding: "7px 18px", cursor: "pointer", fontFamily: "inherit" }}>🔄 Restart</button>
        </div>
        {showRules && (
          <div style={{ background: t.rummyCard, borderTop: `1px solid ${t.rummyTableBorder}`, padding: "16px 20px" }}>
            {JUDGEMENT_RULES.map((rule, i) => (
              <div key={i} style={{ marginBottom: "10px" }}>
                <span style={{ fontWeight: 700, color: t.rummyAccent, fontSize: "13px" }}>{rule.title}: </span>
                <span style={{ color: t.rummyMuted, fontSize: "13px" }}>{rule.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: "20px 16px", maxWidth: "540px", margin: "0 auto" }}>

        {/* Round progress pills */}
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "20px", justifyContent: "center" }}>
          {ROUNDS.map((r, i) => {
            const done = i < state.currentRound;
            const active = i === state.currentRound;
            return (
              <div key={i} style={{
                width: "28px", height: "28px", borderRadius: "50%",
                background: done ? t.rummyAccent : active ? t.rummyAccentLight : t.rummyCard,
                border: `2px solid ${active ? t.rummyAccent : done ? t.rummyAccent : t.rummyTableBorder}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "10px", fontWeight: 700,
                color: done || active ? (done ? "#fff" : t.accentDark) : t.rummyMuted,
              }}>{r.cards}</div>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
          {playedRounds >= 1 ? (
            <button onClick={() => setShowEndEarly(true)} style={{ background: "none", border: "none", color: t.rummyMuted, fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", padding: "4px 2px" }}>🏁 End game early</button>
          ) : <span />}
          <button onClick={() => setShowNames(true)} style={{ background: "none", border: "none", color: t.rummyAccent, fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", padding: "4px 2px" }}>✏️ Edit names</button>
        </div>

        {/* Bidding phase */}
        {subPhase === "bidding" && (
          <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", overflow: "hidden" }}>
            <div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.rummyTableBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: t.text, fontSize: "16px" }}>Enter Bids</div>
              <div style={{ fontSize: "12px", color: t.rummyMuted, textAlign: "right" }}>
                <JudgementBidCount total={bidInputs.reduce((a, v) => { const n = parseInt(v); return a + (isNaN(n) ? 0 : n); }, 0)} tricks={tricks} t={t} />
              </div>
            </div>
            {state.names.slice(0, state.playerCount).map((name, i) => {
              return (
                <div key={i} style={{ padding: "12px 16px", borderTop: i === 0 ? "none" : `1px solid ${t.rummyTableBorder}`, display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: t.text, fontSize: "14px" }}>{name}</div>
                  </div>
                  <input
                    type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off"
                    value={bidInputs[i] ?? ""}
                    onChange={e => {
                      const vals = [...bidInputs];
                      vals[i] = e.target.value.replace(/\D/g, "");
                      setBidInputs(vals);
                    }}
                    style={inputStyle}
                  />
                </div>
              );
            })}
            <div style={{ padding: "14px 16px", display: "flex", gap: "10px" }}>
              <button onClick={() => {
                if (state.currentRound === 0) {
                  setState(s => ({ ...s, phase: "setup", bids: [] }));
                } else {
                  setState(s => ({ ...s, currentRound: s.currentRound - 1, bids: [], scores: s.scores.map(arr => arr.slice(0, s.currentRound - 1)) }));
                }
                setBidInputs(Array(state.playerCount).fill(""));
                setSubPhase("bidding");
              }} style={{ padding: "13px 16px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "10px", color: t.rummyMuted, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>
                ← Back
              </button>
              <button onClick={handleSubmitBids} style={{ flex: 1, padding: "13px", background: t.rummyAccent, border: "none", borderRadius: "10px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>
                Lock Bids →
              </button>
            </div>
          </div>
        )}

        {/* Results phase */}
        {subPhase === "results" && (
          <div style={{ background: t.rummyCard, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "14px", overflow: "hidden" }}>
            <div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.rummyTableBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: t.text, fontSize: "16px" }}>Results</div>
              <div style={{ fontSize: "12px", color: t.rummyMuted, textAlign: "right" }}>
                <JudgementBidCount total={state.bids.reduce((a, b) => a + b, 0)} tricks={tricks} t={t} />
                <span style={{ margin: "0 4px", color: t.rummyTableBorder }}>·</span>
                <span>{hitInputs.filter(v => v !== null).length} / {state.playerCount} marked</span>
              </div>
            </div>
            {state.names.slice(0, state.playerCount).map((name, i) => {
              const bid = state.bids[i];
              const hit = hitInputs[i];
              const score = hit === null ? null : calcJudgementScore(bid, hit ? bid : (bid === 0 ? 1 : 0));
              return (
                <div key={i} style={{ padding: "12px 16px", borderTop: i === 0 ? "none" : `1px solid ${t.rummyTableBorder}`, display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: t.text, fontSize: "14px" }}>{name}</div>
                    <div style={{ fontSize: "12px", color: t.rummyMuted }}>Bid: {bid}{score !== null && <span style={{ marginLeft: 8, fontWeight: 700, color: score >= 0 ? t.rummyAccent : t.rummyDanger }}>{score > 0 ? `+${score}` : score}</span>}</div>
                  </div>
                  <button onClick={() => setHitInputs(prev => { const v = [...prev]; v[i] = prev[i] === true ? null : true; return v; })}
                    style={{ padding: "8px 14px", borderRadius: "20px", border: `2px solid ${hit === true ? t.successBorder : t.rummyTableBorder}`, background: hit === true ? t.successBg : t.rummyBg, color: hit === true ? t.successText : t.rummyMuted, fontWeight: 700, fontSize: "13px", cursor: "pointer", fontFamily: "inherit" }}>
                    ✓ Hit
                  </button>
                  <button onClick={() => setHitInputs(prev => { const v = [...prev]; v[i] = prev[i] === false ? null : false; return v; })}
                    style={{ padding: "8px 14px", borderRadius: "20px", border: `2px solid ${hit === false ? t.rummyDanger : t.rummyTableBorder}`, background: hit === false ? "#fde8e8" : t.rummyBg, color: hit === false ? t.rummyDanger : t.rummyMuted, fontWeight: 700, fontSize: "13px", cursor: "pointer", fontFamily: "inherit" }}>
                    ✗ Bust
                  </button>
                </div>
              );
            })}
            <div style={{ padding: "14px 16px", display: "flex", gap: "10px" }}>
              <button onClick={() => {
                setHitInputs(Array(state.playerCount).fill(null));
                setSubPhase("bidding");
              }} style={{ padding: "13px 16px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "10px", color: t.rummyMuted, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>
                ← Back
              </button>
              <button onClick={handleSubmitResults} style={{ flex: 1, padding: "13px", background: t.rummyAccent, border: "none", borderRadius: "10px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>
                {state.currentRound === ROUNDS.length - 1 ? "Finish Game" : "Next Round →"}
              </button>
            </div>
          </div>
        )}

        {positionChart}

        {/* Scoreboard: round-by-round table, at the bottom so entry stays on top */}
        {state.scores[0]?.length > 0 && (
          <>
            <div style={{ fontSize: "11px", fontWeight: 700, color: t.rummyAccent, textTransform: "uppercase", letterSpacing: "0.08em", margin: "24px 0 10px" }}>Round by round</div>
            <JudgementScoreboard t={t} names={state.names.slice(0, state.playerCount)} scores={state.scores} />
          </>
        )}
      </div>

      {shareModal}
      {namesModal}
      {endModal}

      {/* Restart modal */}
      {showRestart && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div style={{ background: t.rummyCard, borderRadius: "20px", padding: "28px 24px", maxWidth: "360px", width: "100%", textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>🔄</div>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "20px", fontWeight: 700, color: t.text, marginBottom: "8px" }}>Restart Game?</div>
            <div style={{ color: t.rummyMuted, fontSize: "14px", marginBottom: "24px" }}>All scores will be cleared.</div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => setShowRestart(false)} style={{ flex: 1, padding: "12px", background: t.rummyBg, border: `1px solid ${t.rummyTableBorder}`, borderRadius: "12px", color: t.text, fontSize: "15px", fontFamily: "inherit", cursor: "pointer" }}>Cancel</button>
              <button onClick={handleRestart} style={{ flex: 1, padding: "12px", background: "#c0392b", border: "none", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>Restart</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── GAMES HUB ────────────────────────────────────────────────────────────────

function GamesHub({ t, onBack, onSelectGame }) {
  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif" }}>
      <div style={{ background: `linear-gradient(135deg, #3d2b1a, #6b4c2a)`, padding: "20px 24px 28px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: "36px", marginBottom: "8px" }}>🃏</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "26px", fontWeight: 900, color: "#fff", margin: "0 0 4px" }}>Games</h1>
        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px" }}>Pick a game to play</div>
      </div>
      <div style={{ padding: "24px 20px", maxWidth: "540px", margin: "0 auto" }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.textMuted, textTransform: "uppercase", marginBottom: 16 }}>Available</div>
        <div onClick={() => onSelectGame("rummy")} style={{ background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🂡</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Liverpool Rummy</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>2–8 players · Score tracker</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectGame("cabo")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🃟</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Cabo</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>2–8 players · Score tracker</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectGame("canasta")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🃏</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Canasta</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>4 players · Rules reference</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectGame("judgement")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🎴</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Judgement</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>11 players · Score tracker</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
      </div>
    </div>
  );
}

// ─── RECIPES HUB ─────────────────────────────────────────────────────────────

function RecipesHub({ t, onBack, onSelectRecipe }) {
  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif" }}>
      <div style={{ background: t.headerGrad, padding: "20px 24px 28px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: "36px", marginBottom: "8px" }}>🍳</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "26px", fontWeight: 900, color: "#fff", margin: "0 0 4px" }}>Recipes</h1>
        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px" }}>Pick something to cook</div>
      </div>
      <div style={{ padding: "24px 20px", maxWidth: "540px", margin: "0 auto" }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: t.textMuted, textTransform: "uppercase", marginBottom: 16 }}>Available</div>
        <div onClick={() => onSelectRecipe("gnocchi")} style={{ background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🥔</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Crispy Gnocchi</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>~30 min · 2 servings · ~35g protein</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectRecipe("tempeh-bowl")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🥗</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Tempeh Grain Bowl</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>~50 min · 2 servings · ~40g protein</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectRecipe("panini")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🥪</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Veggie Amul Panini</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>~20 min · 1 serving · ~15g protein</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
        <div onClick={() => onSelectRecipe("enchiladas")} style={{ marginTop: "12px", background: t.bgCard, border: `2px solid ${t.border}`, borderRadius: "16px", padding: "22px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", boxShadow: t.cardShadow }}>
          <div style={{ fontSize: "36px" }}>🌯</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", fontWeight: 700, color: t.text }}>Bean & Cheese Enchiladas</div>
            <div style={{ fontSize: "13px", color: t.textMuted, marginTop: "2px" }}>~35 min · 2–4 servings · ~20g protein</div>
          </div>
          <div style={{ fontSize: "22px", color: t.textMuted }}>›</div>
        </div>
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [screen, setScreen] = useState(LIVE_ID_FROM_URL ? "live" : REPLAY_CODE_FROM_URL ? "replay-link" : "home");
  const t = THEMES[darkMode ? "dark" : "light"];

  return (
    <div style={{ position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Lora:wght@400;600&display=swap');
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes toastIn { from { opacity: 0; transform: translateX(-50%) translateY(-20px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        * { box-sizing: border-box; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
      `}</style>
      <button onClick={() => setDarkMode(d => !d)} style={{
        position: "fixed", top: 16, right: 16, zIndex: 1000,
        background: t.bgCard, border: `1px solid ${t.border}`,
        borderRadius: "50%", width: 40, height: 40,
        fontSize: "18px", cursor: "pointer", display: "flex",
        alignItems: "center", justifyContent: "center",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
      }}>{t.toggleIcon}</button>

      {screen === "home" && <HomeScreen t={t} onNavigate={setScreen} />}
      {screen === "recipes" && <RecipesHub t={t} onBack={() => setScreen("home")} onSelectRecipe={id => setScreen(`recipe-${id}`)} />}
      {screen === "recipe-gnocchi" && <RecipeView t={t} onBack={() => setScreen("recipes")} recipe={RECIPES["gnocchi"]} />}
      {screen === "recipe-tempeh-bowl" && <RecipeView t={t} onBack={() => setScreen("recipes")} recipe={RECIPES["tempeh-bowl"]} />}
      {screen === "recipe-panini" && <RecipeView t={t} onBack={() => setScreen("recipes")} recipe={RECIPES["panini"]} />}
      {screen === "recipe-enchiladas" && <RecipeView t={t} onBack={() => setScreen("recipes")} recipe={RECIPES["enchiladas"]} />}
      {screen === "games" && <GamesHub t={t} onBack={() => setScreen("home")} onSelectGame={id => setScreen(`game-${id}`)} />}
      {screen === "game-rummy" && <LiverpoolRummy t={t} onBack={() => setScreen("games")} />}
      {screen === "game-cabo" && <Cabo t={t} onBack={() => setScreen("games")} />}
      {screen === "game-canasta" && <CanastaRules t={t} onBack={() => setScreen("games")} />}
      {screen === "game-judgement" && <Judgement t={t} onBack={() => setScreen("games")} />}
      {screen === "live" && <JudgementLive t={t} id={LIVE_ID_FROM_URL} />}
      {screen === "replay-link" && (
        <JudgementReplayLink t={t} code={REPLAY_CODE_FROM_URL}
          onExit={() => { window.history.replaceState(null, "", "/"); document.title = "Aadesh's App"; setScreen("home"); }} />
      )}
    </div>
  );
}
