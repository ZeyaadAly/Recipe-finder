const API_URL = "https://www.themealdb.com/api/json/v1/1/";

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("detailTitle")) {
        loadRecipeDetailsPage();
    } else if (document.getElementById("recipeGrid")) {
        loadLandingPage();
    }
});

function loadLandingPage() {
    getTrendingRecipes();
    document.querySelectorAll(".category-card").forEach(card => {
        card.addEventListener("click", () => {
            const categoryName = card.getAttribute("data-category");
            if (categoryName) getRecipesByCategory(categoryName);
        });
    });
}

function getTrendingRecipes() {
    fetch(API_URL + "search.php?s=a")
        .then(res => res.json())
        .then(data => {
            if (data.meals) displayRecipeCards(data.meals.slice(0, 6));
        });
}

function getRecipesByCategory(category) {
    const grid = document.getElementById("recipeGrid");
    const title = document.getElementById("recipesTitle");
    if (title) title.textContent = category + " Recipes";
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #8c7e75;">Loading ${category} recipes...</div>`;

    fetch(API_URL + "filter.php?c=" + encodeURIComponent(category))
        .then(res => res.json())
        .then(data => {
            if (data.meals) displayRecipeCards(data.meals.slice(0, 9), category);
        });
}

function displayRecipeCards(meals, fallbackCategory = "Healthy") {
    const grid = document.getElementById("recipeGrid");
    grid.innerHTML = meals.map(meal => `
        <div class="recipe-card" onclick="location.href='recipe.html?id=${meal.idMeal}'">
            <div class="recipe-img-container">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}" loading="lazy">
            </div>
            <div class="recipe-content">
                <div class="recipe-tags">
                    <span class="badge badge-green">${meal.strCategory || fallbackCategory}</span>
                    <span class="badge">${meal.strArea || "Delicious"}</span>
                </div>
                <h3 class="recipe-card-title">${meal.strMeal}</h3>
                <div class="recipe-meta">
                    <div class="rating">★ 4.8 (120)</div>
                    <div class="prep-time">⏱ 20 min</div>
                </div>
            </div>
        </div>
    `).join("");
}

function loadRecipeDetailsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const mealId = urlParams.get("id") || "52771";
    fetch(API_URL + "lookup.php?i=" + mealId)
        .then(res => res.json())
        .then(data => {
            if (data.meals?.[0]) displayRecipeDetails(data.meals[0]);
        });
}

function displayRecipeDetails(meal) {
    document.getElementById("detailTitle").textContent = meal.strMeal;
    document.getElementById("detailImg").src = meal.strMealThumb;
    document.getElementById("detailTags").innerHTML = `
        <span class="banner-tag">${meal.strCategory || "Recipe"}</span>
        <span class="banner-tag">${meal.strArea || "Traditional"}</span>
    `;
    document.getElementById("detailDesc").textContent = meal.strInstructions 
        ? meal.strInstructions.substring(0, 150) + "..." 
        : "A delicious recipe prepared with fresh ingredients.";

    const ingredientsContainer = document.getElementById("ingredientsContainer");
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim()) {
            ingredients.push(`
                <li class="ingredient-item">
                    <span><strong>${measure ? measure.trim() : ""}</strong> ${ingredient.trim()}</span>
                </li>
            `);
        }
    }
    ingredientsContainer.innerHTML = `<ul class="ingredient-list">${ingredients.join("")}</ul>`;

    const instList = document.getElementById("instList");
    if (meal.strInstructions) {
        const steps = meal.strInstructions
            .split(/\r\n|\n|\./)
            .map(step => step.trim())
            .filter(step => step.length > 10);

        instList.innerHTML = steps.map((stepText, index) => `
            <div class="step-item">
                <div class="step-num">${index + 1}</div>
                <div class="step-content">
                    <h4 class="step-heading">Step ${index + 1}</h4>
                    <p class="step-desc">${stepText}.</p>
                </div>
            </div>
        `).join("");
    }
}
