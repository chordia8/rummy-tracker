// ─── RECIPE DATA ──────────────────────────────────────────────────────────────

export const RECIPES = {
  "tempeh-bowl": {
    title: "Tempeh Grain Bowl",
    emoji: "🥗",
    subtitle: "with Roasted Veggies & Tahini Dressing",
    stats: [["⏱", "~50 min"], ["🍽", "2 servings"], ["💪", "~40g protein"]],
  prep: [
    "Preheat the oven to 400°F",
    "Cube the sweet potato; chop the bell pepper, zucchini and onion; cut the broccoli into florets",
    "Mince the garlic (3 cloves total)",
    "Mix the tempeh marinade: soy sauce, olive oil, maple syrup, garlic, smoked paprika",
    "Rinse the quinoa in a sieve",
  ],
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

export const recipeData = {
  title: "Crispy Gnocchi with Cottage Cheese Sauce",
  emoji: "🥔",
  subtitle: "with Cottage Cheese Sauce, Chickpeas & Feta",
  stats: [["⏱", "~30 min"], ["🍽", "2 servings"], ["💪", "~35g protein"]],
  prep: [
    "Drain the chickpeas and pat them very dry",
    "Mince the garlic",
    "Halve the lemon",
    "Measure the cottage cheese, peas and spinach",
    "Crumble the feta",
  ],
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
  prep: [
    "Slice the bell pepper, zucchini or mushrooms, and red onion",
    "Mix the garlic butter: softened butter and a pinch of garlic powder",
    "Set out the bread and cheese slices",
    "Pick your spread (chutney, mustard or pesto)",
  ],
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
  prep: [
    "Open the pinto beans and the frozen beans",
    "Measure out the taco seasoning",
    "Chop the tomato for the guacamole",
    "Set out the tortillas and shredded cheese",
    "Open the enchilada sauce jar",
  ],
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

RECIPES["tofu-scramble"] = {
  title: "Tofu Scramble",
  emoji: "🍳",
  subtitle: "with Bell Peppers. Fast and savory, no pressing needed",
  stats: [["⏱", "~10 min"], ["🍽", "2 servings"], ["💪", "~30g protein"]],
  prep: [
    "Drain the tofu and pat it dry with a towel",
    "Dice the bell pepper and mince the garlic",
    "Mix the seasoning: nutritional yeast, turmeric, garlic powder, salt and pepper, stirred into the milk",
    "Measure out the spinach",
  ],
  overview: [
    { step: "Gather", summary: "Get the tofu, pepper, spices, milk and spinach out." },
    { step: "Seasoning", summary: "Stir nutritional yeast, turmeric, garlic powder, salt and pepper into the milk." },
    { step: "Peppers", summary: "Sear the diced pepper until charred at the edges, then garlic for 30 seconds." },
    { step: "Tofu", summary: "Crumble the drained tofu into the pan by hand and cook off the moisture." },
    { step: "Sauce & greens", summary: "Pour in the sauce, toss, and wilt the spinach." },
  ],
  steps: [
    {
      id: 0, title: "Gather everything", duration: null,
      instruction: "Before you start, get all of this ready:",
      gather: {
        ingredients: [
          "400 g firm or extra-firm tofu (1 block)",
          "1 tbsp olive oil or butter",
          "1 bell pepper, diced",
          "1 garlic clove, minced (optional)",
          "2 tbsp nutritional yeast",
          "¼ tsp turmeric",
          "¼ tsp garlic powder",
          "½ tsp salt",
          "¼ tsp black pepper",
          "2 tbsp milk",
          "1 cup spinach",
        ],
        equipment: ["Nonstick pan", "Spatula", "Small bowl (for the sauce)", "Towel (to pat the tofu dry)"],
      },
    },
    {
      id: 1, title: "Mix the seasoning", duration: null,
      instruction: "Stir 2 tbsp nutritional yeast, ¼ tsp turmeric, ¼ tsp garlic powder, ½ tsp salt, and ¼ tsp black pepper into 2 tbsp milk to make a quick sauce.",
    },
    {
      id: 2, title: "Sear the peppers", duration: 3 * 60,
      instruction: "Heat 1 tbsp olive oil or butter in a nonstick pan over medium-high. Add the diced bell pepper and cook until slightly charred at the edges, then add the minced garlic (if using) for 30 seconds.",
    },
    {
      id: 3, title: "Crumble in the tofu", duration: 4 * 60,
      instruction: "Drain the tofu, pat it dry with a towel, and crumble it straight into the pan by hand into uneven chunks. Let it sit a minute, then stir so the moisture cooks off.",
    },
    {
      id: 4, title: "Sauce and greens", duration: 60,
      instruction: "Pour in the seasoning sauce, toss to coat, and add 1 cup spinach. Cook until the spinach wilts.",
      tip: "Without black salt, nutritional yeast does most of the flavor work, so don't skimp on it. A pinch of cumin or chili flakes adds depth, and shredded cheese at the end makes it richer.",
    },
  ],
};

RECIPES["chana-pulao"] = {
  title: "Instant Pot Chana Pulao",
  emoji: "🍚",
  subtitle: "No onion. One-pot spiced basmati and chickpeas, chickpea-forward",
  stats: [["⏱", "~45 min"], ["🍽", "4 servings"], ["💪", "~14g protein"]],
  cookedIn: 23,
  prep: [
    "Rinse and soak the basmati (it needs 15 min)",
    "Chop the tomato",
    "Drain and rinse the garbanzo beans",
    "Pre-mix the spice blend in one small bowl: dhana jeeru, garam masala, turmeric and red chili powder",
    "Measure out the jeera, hing, garlic and salt",
    "Halve the lemon",
  ],
  overview: [
    { step: "Gather", summary: "Get the rice, chickpeas, spices, tomato and lemon out." },
    { step: "Rice", summary: "Rinse the basmati and soak it for 15 minutes, then drain." },
    { step: "Tadka", summary: "Sauté jeera and hing in oil or ghee, then garlic, then the powdered spices." },
    { step: "Tomato", summary: "Cook the chopped tomato down until jammy." },
    { step: "Pressure cook", summary: "Add chickpeas, rice, water and salt, deglaze, then 6 minutes on High Pressure and a 10 minute natural release." },
    { step: "Finish", summary: "Fluff with a fork, squeeze over lemon, and adjust salt." },
  ],
  steps: [
    {
      id: 0, title: "Gather everything", duration: null,
      instruction: "Before you start, get all of this ready:",
      gather: {
        ingredients: [
          "1 cup basmati rice",
          "2 cans garbanzo beans, drained and rinsed",
          "1 cup water",
          "2 tablespoons oil or ghee",
          "1 teaspoon jeera (cumin seeds)",
          "0.25 teaspoons hing (asafoetida)",
          "1.5 teaspoons jarred minced garlic",
          "1 teaspoon dhana jeeru",
          "1.5 teaspoons garam masala",
          "0.5 teaspoons turmeric",
          "0.5 teaspoons red chili powder",
          "1 tomato, chopped",
          "1.5 teaspoons salt",
          "0.5 lemon, juiced",
        ],
        equipment: ["Instant Pot", "Fine strainer or bowl (for the rice)", "Fork"],
      },
    },
    {
      id: 1, title: "Rinse and soak rice", duration: 15 * 60,
      instruction: "Rinse 1 cup basmati rice until the water runs mostly clear, then soak in fresh water while you prep. Drain well before cooking.",
    },
    {
      id: 2, title: "Tadka", duration: 45,
      instruction: "Set the Instant Pot to Sauté (high). Heat 2 tablespoons oil or ghee, add 1 teaspoon jeera (cumin seeds) and let them sizzle and darken slightly. Add 0.25 teaspoons hing (asafoetida) for a few seconds.",
    },
    {
      id: 3, title: "Garlic", duration: 30,
      instruction: "Add 1.5 teaspoons jarred minced garlic and stir until fragrant and lightly golden.",
    },
    {
      id: 4, title: "Masala", duration: 15,
      instruction: "Add 1 teaspoon dhana jeeru, 1.5 teaspoons garam masala, 0.5 teaspoons turmeric and 0.5 teaspoons red chili powder. Stir about 15 seconds; powders burn fast.",
    },
    {
      id: 5, title: "Cook down tomato", duration: 4 * 60,
      instruction: "Immediately add 1 tomato, chopped and cook until it breaks down and turns jammy.",
    },
    {
      id: 6, title: "Add everything and deglaze", duration: null,
      instruction: "Add 2 cans garbanzo beans, drained and rinsed, the drained rice, 1 cup water and 1.5 teaspoons salt. Scrape the bottom well so nothing is stuck (prevents the burn warning). Smooth the rice under the liquid; don't stir after this.",
    },
    {
      id: 7, title: "Pressure cook", duration: 6 * 60,
      instruction: "Seal and cook on High Pressure.",
    },
    {
      id: 8, title: "Natural release", duration: 10 * 60,
      instruction: "Let pressure release naturally, then vent any remaining steam.",
    },
    {
      id: 9, title: "Finish", duration: null,
      instruction: "Fluff gently with a fork and squeeze over 0.5 lemon, juiced. Taste and adjust salt.",
      tip: "Macros per serving (1/4 of pot): ~420 kcal | 14 g protein | 70 g carbs | 10 g fat | ~11 g fiber. Add 1 cup plain Greek yogurt on the side for +~22 g protein.",
    },
  ],
};
