import config from "../conf/index.js";

// Implementation to extract city from query params
function getCityFromURL(search) {
  return new URLSearchParams(search).get("city");
}

// Implementation of fetch call with a parameterized input based on city
async function fetchAdventures(city) {
  try {
    const res = await fetch(config.backendEndpoint + `/adventures?city=${city}`);
    const data = await res.json();
    return data;
  } catch (e) {
    return null;
  }
}

// Implementation of DOM manipulation to add adventures for the given city
function addAdventureToDOM(adventures) {
  const container = document.getElementById("data");

  adventures.forEach((adventure) => {
    const card = document.createElement("div");
    card.className = "col-6 col-lg-3 mb-4";
    card.innerHTML = `
      <a href="detail/?adventure=${adventure.id}" id="${adventure.id}">
        <div class="activity-card">
          <div class="category-banner">${adventure.category}</div>
          <img class="img-responsive" src=${adventure.image} />
          <div class="activity-card-text text-md-center w-100 mt-3">
            <div class="d-block d-md-flex justify-content-between flex-wrap pl-3 pr-3">
              <h5 class="text-left">${adventure.name}</h5>
              <p>${adventure.costPerHead}</p>
            </div>
            <div class="d-block d-md-flex justify-content-between flex-wrap pl-3 pr-3">
              <h5 class="text-left">Duration</h5>
              <p>${adventure.duration} Hours</p>
            </div>
          </div>
        </div>
      </a>
    `;
    container.appendChild(card);
  });
}

// Filter by duration
function filterByDuration(list, low, high) {
  return list.filter(
    (adventure) => adventure.duration > low && adventure.duration <= high
  );
}

// Filter by category
function filterByCategory(list, categoryList) {
  return list.filter((adventure) =>
    categoryList.includes(adventure.category)
  );
}

// Combined filter function
function filterFunction(list, filters) {
  let filteredList = list;

  // Duration filter
  if (filters.duration && filters.duration.length > 0) {
    const [low, high] = filters.duration.split("-").map(Number);
    filteredList = filterByDuration(filteredList, low, high);
  }

  // Category filter
  if (filters.category && filters.category.length > 0) {
    filteredList = filterByCategory(filteredList, filters.category);
  }

  return filteredList;
}

// Save filters to localStorage
function saveFiltersToLocalStorage(filters) {
  localStorage.setItem("filters", JSON.stringify(filters));
  return true;
}

// Get filters from localStorage
function getFiltersFromLocalStorage() {
  const saved = localStorage.getItem("filters");
  return saved ? JSON.parse(saved) : null;
}

// Update DOM with filter pills + duration
function generateFilterPillsAndUpdateDOM(filters) {
  // Update duration dropdown
  if (filters.duration) {
    document.getElementById("duration-select").value = filters.duration;
  }

  // Update category pills
  const categoryList = document.getElementById("category-list");
  categoryList.innerHTML = "";

  if (filters.category) {
    filters.category.forEach((cat) => {
      const pill = document.createElement("div");
      pill.className = "category-filter";
      pill.innerText = cat;
      categoryList.appendChild(pill);
    });
  }
}

export {
  getCityFromURL,
  fetchAdventures,
  addAdventureToDOM,
  filterByDuration,
  filterByCategory,
  filterFunction,
  saveFiltersToLocalStorage,
  getFiltersFromLocalStorage,
  generateFilterPillsAndUpdateDOM,
};

