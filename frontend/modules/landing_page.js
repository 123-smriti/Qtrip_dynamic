import config from "../conf/index.js";

// Initialize Landing Page
async function init() {
  // Fetch cities list
  let cities = await fetchCities();
  console.log(">>", cities);

  // If no cities, safely exit
  if (!cities || cities.length === 0) {
    console.warn("No cities found to display");
    return;
  }

  // Add cities to DOM
  cities.forEach((city) => {
    addCityToDOM(city.id, city.city, city.description, city.image);
  });
}

// Fetch cities from backend
async function fetchCities() {
  try {
    const res = await fetch(`${config.backendEndpoint}/cities`);
    if (!res.ok) {
      throw new Error(`Failed to fetch cities: ${res.status}`);
    }
    let data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching cities:", error);
    return null; // Returning null so init() can handle it
  }
}

// Add city card to DOM
function addCityToDOM(id, city, description, image) {
  const container = document.getElementById("data");

  const card = document.createElement("div");
  card.className = "col-6 col-lg-3 mb-4";

  card.innerHTML = `
    <a href="pages/adventures/?city=${id}" id="${id}">
      <div class="tile">
        <img src="${image}" alt="${city}" />
        <div class="tile-text text-center">
          <h5>${city}</h5>
          <p>${description}</p>
        </div>
      </div>
    </a>
  `;

  container.appendChild(card);
}

export { init, fetchCities, addCityToDOM };



