import config from "../config/index.js";
import { initSiteShell } from "../components/site_shell.js";
import { localImage } from "../utils/local_images.js";

const icons = {
  Cycling: "↗",
  Hillside: "⌁",
  Beaches: "≈",
  Party: "✦",
};
const singaporeImageUrl =
  "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80";
const unavailableSingaporeImage = "https://i.ibb.co/WVL7n8K/singapore.jpg";

function setTomorrowAsMinimum(input) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  input.min = [
    tomorrow.getFullYear(),
    String(tomorrow.getMonth() + 1).padStart(2, "0"),
    String(tomorrow.getDate()).padStart(2, "0"),
  ].join("-");
}

async function fetchJSON(path) {
  const response = await fetch(`${config.backendEndpoint}${path}`);
  if (!response.ok) {
    throw new Error(`QTrip API request failed (${response.status})`);
  }
  return response.json();
}

function makeDestinationCard(city, adventureCount) {
  const link = document.createElement("a");
  link.className = "destination-card";
  link.href = `pages/adventures/?city=${encodeURIComponent(city.id)}`;
  link.setAttribute("aria-label", `Explore ${city.city}`);

  const image = document.createElement("img");
  image.src = localImage(city.id === "singapore" && city.image === unavailableSingaporeImage
    ? singaporeImageUrl
    : city.image);
  image.alt = "";
  image.loading = "lazy";
  image.onerror = () => image.remove();

  const info = document.createElement("div");
  info.className = "destination-info";
  const name = document.createElement("h3");
  name.textContent = city.city;
  const count = document.createElement("p");
  count.textContent = `${adventureCount} ${adventureCount === 1 ? "experience" : "experiences"}`;
  info.append(name, count);
  link.append(image, info);
  return link;
}

function showStatus(element, title, message) {
  element.hidden = false;
  element.innerHTML = "";
  const heading = document.createElement("h2");
  heading.textContent = title;
  const text = document.createElement("p");
  text.textContent = message;
  element.append(heading, text);
}

function connectSearch(cities, adventures) {
  const form = document.getElementById("trip-search");
  const input = document.getElementById("destination-search");
  const date = document.getElementById("travel-date");
  const travelers = document.getElementById("travelers");
  const message = document.getElementById("search-message");
  const suggestions = document.getElementById("search-suggestions");
  if (date) setTomorrowAsMinimum(date);

  function navigate(selection) {
    const params = new URLSearchParams();
    if (selection && selection.type === "destination") {
      params.set("city", selection.city.id);
    } else if (selection && selection.type === "category") {
      params.set("category", selection.category);
    } else if (selection && selection.type === "adventure") {
      params.set("city", selection.city.id);
      params.set("q", selection.adventure.name);
    } else if (input.value.trim()) {
      params.set("q", input.value.trim());
    }
    if (date?.value) params.set("date", date.value);
    if (travelers?.value) params.set("person", travelers.value);
    const queryString = params.toString();
    window.location.href = `pages/adventures/${queryString ? `?${queryString}` : ""}`;
  }

  function closeSuggestions() {
    suggestions.hidden = true;
    input.setAttribute("aria-expanded", "false");
  }

  function renderSuggestions() {
    const query = input.value.trim().toLocaleLowerCase();
    message.classList.remove("is-visible");
    if (!query) {
      closeSuggestions();
      return;
    }

    const matches = [];
    cities
      .filter((city) => city.city.toLocaleLowerCase().includes(query))
      .slice(0, 4)
      .forEach((city) => matches.push({ type: "destination", city, label: city.city, detail: "Destination" }));

    adventures
      .filter(({ adventure, city }) =>
        `${adventure.name} ${adventure.category} ${city.city}`.toLocaleLowerCase().includes(query)
      )
      .slice(0, 6)
      .forEach(({ adventure, city }) =>
        matches.push({
          type: "adventure",
          adventure,
          city,
          label: adventure.name,
          detail: `${adventure.category} · ${city.city}`,
        })
      );

    const categories = [...new Set(adventures.map(({ adventure }) => adventure.category))]
      .filter((category) => category.toLocaleLowerCase().includes(query))
      .slice(0, 3);
    categories.forEach((category) =>
      matches.push({ type: "category", category, label: category, detail: "Activity category" })
    );

    suggestions.replaceChildren();
    if (matches.length === 0) {
      const empty = document.createElement("p");
      empty.className = "suggestion-empty";
      empty.textContent = "No matching places or experiences. Press Enter to search the full catalog.";
      suggestions.append(empty);
    } else {
      matches.slice(0, 8).forEach((match) => {
        const option = document.createElement("button");
        option.className = "suggestion-option";
        option.type = "button";
        option.setAttribute("role", "option");
        const label = document.createElement("strong");
        label.textContent = match.label;
        const detail = document.createElement("span");
        detail.textContent = match.detail;
        option.append(label, detail);
        option.addEventListener("click", () => navigate(match));
        suggestions.append(option);
      });
    }

    suggestions.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  input.addEventListener("input", renderSuggestions);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSuggestions();
    if (event.key === "ArrowDown" && !suggestions.hidden) {
      event.preventDefault();
      suggestions.querySelector("button")?.focus();
    }
  });
  suggestions.addEventListener("keydown", (event) => {
    const options = [...suggestions.querySelectorAll("button")];
    const index = options.indexOf(document.activeElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      options[Math.min(index + 1, options.length - 1)]?.focus();
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (index <= 0) input.focus();
      else options[index - 1]?.focus();
    }
    if (event.key === "Escape") {
      closeSuggestions();
      input.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".search-input-wrap")) closeSuggestions();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = input.value.trim().toLocaleLowerCase();
    const city = cities.find((item) =>
      item.city.toLocaleLowerCase() === query || item.id.toLocaleLowerCase() === query
    );
    const category = [...new Set(adventures.map(({ adventure }) => adventure.category))]
      .find((item) => item.toLocaleLowerCase() === query);
    closeSuggestions();
    navigate(city
      ? { type: "destination", city }
      : category
        ? { type: "category", category }
        : null);
  });
}

async function init() {
  initSiteShell();
  const citiesGrid = document.getElementById("destination-grid");
  const categoryGrid = document.getElementById("category-grid");
  const destinationStatus = document.getElementById("destination-status");

  try {
    const cities = await fetchJSON("/cities");
    const adventureResults = await Promise.allSettled(
      cities.map(async (city) => ({
        city,
        adventures: await fetchJSON(`/adventures?city=${encodeURIComponent(city.id)}`),
      }))
    );

    const cityGroups = adventureResults
      .filter((result) => result.status === "fulfilled")
      .map((result) => result.value);
    citiesGrid.replaceChildren(
      ...cityGroups.map(({ city, adventures }) => makeDestinationCard(city, adventures.length))
    );
    if (cityGroups.length === 0) {
      showStatus(destinationStatus, "Destinations are unavailable", "Please try again in a moment.");
    }
    const failedCities = adventureResults.filter((result) => result.status === "rejected").length;
    if (failedCities) {
      console.error(`${failedCities} destination adventure list(s) could not be loaded.`);
    }

    const categoryCities = new Map();
    const allAdventures = [];
    cityGroups.forEach(({ city, adventures }) => {
      adventures.forEach((adventure) => {
        if (!categoryCities.has(adventure.category)) categoryCities.set(adventure.category, city);
        allAdventures.push({ adventure, city });
      });
    });
    connectSearch(cities, allAdventures);

    const categoryImageFiles = [
      "pexels-photo-572897.webp",
      "antelope-canyon-lower-canyon-arizona.webp",
      "pexels-photo-2583852.webp",
      "pexels-photo-2922672.webp",
    ];
    categoryGrid.replaceChildren(...[...categoryCities.keys()].map((category, index) => {
      const link = document.createElement("a");
      link.className = "category-card";
      link.href = `pages/adventures/?category=${encodeURIComponent(category)}`;
      const imageFile = categoryImageFiles[index];
      if (imageFile) {
        link.classList.add("category-card--image");
        const image = document.createElement("img");
        image.src = `${document.body.dataset.root || "./"}assets/images/${imageFile}`;
        image.alt = "";
        image.setAttribute("aria-hidden", "true");
        image.loading = "lazy";
        link.append(image);
      }
      const icon = document.createElement("span");
      icon.className = "category-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = icons[category] || "✦";
      const label = document.createElement("span");
      const title = document.createElement("strong");
      title.textContent = category;
      const description = document.createElement("span");
      description.textContent = "Explore experiences";
      label.append(title, description);
      link.append(icon, label);
      return link;
    }));

  } catch (error) {
    console.error("Unable to load QTrip discovery data:", error);
    showStatus(destinationStatus, "We couldn’t load destinations", "Check your connection and try again.");
  }
}

init();

export { init };
