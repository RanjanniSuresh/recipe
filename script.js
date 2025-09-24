(() => {
  const form = document.getElementById('recipe-form');
  const output = document.getElementById('output');
  const generateBtn = document.getElementById('generate-btn');
  const clearBtn = document.getElementById('clear-btn');

  function parseIngredients(raw) {
    if (!raw) return [];
    return raw
      .split(',')
      .map(s => s.trim().toLowerCase())
      .filter(Boolean);
  }

  function intersects(a, b) {
    const setB = new Set(b);
    return a.some(x => setB.has(x));
  }

  function generateRecipe({ diet, cuisine, ingredients, time, servings }) {
    const pantryBasics = ['salt', 'pepper', 'olive oil'];
    const allIngredients = Array.from(new Set([...ingredients, ...pantryBasics]));

    const templates = [
      {
        id: 'veggie_pasta',
        title: 'Garden Veggie Pasta',
        diets: ['any', 'vegetarian'],
        tags: ['30 min', 'comfort'],
        cuisine: ['italian', 'any'],
        needs: ['tomato'],
        avoids: ['meat', 'bacon'],
        steps: [
          'Boil pasta until al dente.',
          'Sauté garlic in olive oil, add tomatoes and veggies.',
          'Toss with pasta, season with salt and pepper.'
        ]
      },
      {
        id: 'tofu_stirfry',
        title: 'Quick Tofu Stir-fry',
        diets: ['any', 'vegan', 'vegetarian', 'dairy_free'],
        tags: ['15 min', 'one-pan'],
        cuisine: ['thai', 'japanese', 'any'],
        needs: ['tofu'],
        avoids: ['meat', 'egg'],
        steps: [
          'Crisp tofu in a hot pan with oil.',
          'Add vegetables, garlic, and a splash of soy sauce.',
          'Serve over rice or noodles.'
        ]
      },
      {
        id: 'chicken_bowl',
        title: 'Zesty Chicken Bowl',
        diets: ['any', 'dairy_free', 'gluten_free', 'paleo'],
        tags: ['30 min', 'high-protein'],
        cuisine: ['mexican', 'mediterranean', 'any'],
        needs: ['chicken'],
        avoids: ['tofu'],
        steps: [
          'Sear chicken with spices until cooked through.',
          'Assemble bowl with grains or greens and veggies.',
          'Top with a bright citrus dressing.'
        ]
      },
      {
        id: 'cauli_rice',
        title: 'Herbed Cauliflower Rice',
        diets: ['any', 'vegan', 'vegetarian', 'keto', 'paleo', 'gluten_free'],
        tags: ['15 min', 'low-carb'],
        cuisine: ['any'],
        needs: ['cauliflower'],
        avoids: [],
        steps: [
          'Pulse cauliflower into rice-sized bits or use pre-riced.',
          'Sauté with olive oil, garlic, and herbs.',
          'Season to taste and serve as a base or side.'
        ]
      }
    ];

    const timeLimit = time === 'any' ? Infinity : parseInt(time, 10);

    const filtered = templates.filter(t => {
      const dietOk = t.diets.includes(diet) || diet === 'any';
      const cuisineOk = t.cuisine.includes(cuisine) || cuisine === 'any';
      const timeOk = t.tags.some(tag => tag.includes('min'))
        ? parseInt(t.tags.find(tag => tag.includes('min')).split(' ')[0], 10) <= timeLimit
        : true;
      const needsOk = t.needs.length === 0 || intersects(allIngredients, t.needs);

      // Apply strict exclusions for certain diets
      const dietExclusions = {
        vegan: ['meat', 'chicken', 'egg', 'cheese', 'milk', 'yogurt', 'butter', 'bacon'],
        vegetarian: ['meat', 'chicken', 'bacon', 'fish'],
        keto: ['sugar', 'rice', 'pasta', 'bread', 'potato'],
        gluten_free: ['wheat', 'pasta', 'bread'],
        paleo: ['tofu', 'soy'],
        dairy_free: ['milk', 'cheese', 'butter', 'yogurt'],
        nut_free: ['peanut', 'almond', 'cashew', 'walnut']
      };

      const avoid = new Set([...(t.avoids || []), ...((dietExclusions[diet]) || [])]);
      const avoidsOk = !intersects(allIngredients, Array.from(avoid));

      return dietOk && cuisineOk && timeOk && needsOk && avoidsOk;
    });

    const picked = filtered[0] || {
      id: 'freestyle',
      title: 'Freestyle Bowl',
      diets: ['any'],
      tags: ['quick'],
      cuisine: ['any'],
      needs: [],
      steps: [
        'Pick a base: rice, greens, or cauli rice.',
        'Add a protein that fits your diet.',
        'Top with 2–3 veggies and a simple dressing.'
      ]
    };

    const servingNote = servings && Number(servings) > 0 ? `Serves ${servings}.` : '';

    const suggestedIngredients = new Set();
    if (picked.id === 'veggie_pasta') {
      suggestedIngredients.add('pasta');
      suggestedIngredients.add('zucchini');
      suggestedIngredients.add('basil');
    }
    if (picked.id === 'tofu_stirfry') {
      suggestedIngredients.add('soy sauce');
      suggestedIngredients.add('broccoli');
      suggestedIngredients.add('scallions');
    }
    if (picked.id === 'chicken_bowl') {
      suggestedIngredients.add('quinoa');
      suggestedIngredients.add('avocado');
      suggestedIngredients.add('lime');
    }
    if (picked.id === 'cauli_rice') {
      suggestedIngredients.add('parsley');
      suggestedIngredients.add('lemon');
      suggestedIngredients.add('garlic');
    }

    return {
      title: picked.title,
      tags: [diet !== 'any' ? diet.replace('_', ' ') : 'flexible', ...(picked.tags || [])],
      ingredients: Array.from(new Set([...pantryBasics, ...Array.from(suggestedIngredients)])),
      steps: picked.steps,
      note: servingNote
    };
  }

  function renderRecipe(recipe) {
    const { title, tags, ingredients, steps, note } = recipe;
    output.setAttribute('aria-busy', 'false');
    output.innerHTML = `
      <article class="recipe">
        <h3>${title}</h3>
        <div class="chips">${tags.map(t => `<span class="chip">${t}</span>`).join('')}</div>
        ${note ? `<p>${note}</p>` : ''}
        <div>
          <h4>Ingredients</h4>
          <ul>${ingredients.map(i => `<li>${i}</li>`).join('')}</ul>
        </div>
        <div>
          <h4>Method</h4>
          <ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>
        </div>
      </article>
    `;
  }

  function renderLoading() {
    output.setAttribute('aria-busy', 'true');
    output.innerHTML = '<div class="placeholder"><p>Generating your recipe…</p></div>';
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    generateBtn.disabled = true;
    renderLoading();

    const diet = document.getElementById('diet').value;
    const cuisine = document.getElementById('cuisine').value;
    const ingredients = parseIngredients(document.getElementById('ingredients').value);
    const time = document.getElementById('time').value;
    const servings = document.getElementById('servings').value;

    // Simulate a short delay to mimic AI thinking
    setTimeout(() => {
      const recipe = generateRecipe({ diet, cuisine, ingredients, time, servings });
      renderRecipe(recipe);
      generateBtn.disabled = false;
    }, 400);
  });

  clearBtn?.addEventListener('click', () => {
    form.reset();
    output.innerHTML = '<div class="placeholder"><p>Your recipe will appear here.</p></div>';
  });
})();


