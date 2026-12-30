import config from "../config/index.js";
import { initSiteShell } from "../components/site_shell.js";
import { localImage } from "../utils/local_images.js";

const DURATION_LABELS = {
  "under-3": "Less than 3 hours",
  "3-5": "3 to under 5 hours",
  "5-8": "5 to under 8 hours",
  "full-day": "Full day (8–24 hours)",
  "multi-day": "Multi-day (24+ hours)",
};

async function fetchJSON(path) {
  const response = await fetch(`${config.backendEndpoint}${path}`);
  if (!response.ok) throw new Error(`QTrip API request failed (${response.status})`);
  return response.json();
}

function formatPrice(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function makeCard(adventure, city, context) {
  const link = document.createElement("a");
  const query = new URLSearchParams({ adventure: adventure.id, city: city.id });
  if (context.date) query.set("date", context.date);
  if (context.person) query.set("person", context.person);
  link.className = "adventure-card";
  link.href = `detail/?${query.toString()}`;
  link.setAttribute("aria-label", `View details for ${adventure.name} in ${city.city}`);

  const imageWrap = document.createElement("div");
  imageWrap.className = "adventure-card-image";
  if (adventure.image) {
    const image = document.createElement("img");
    image.src = localImage(adventure.image, document.body.dataset.root || "../../");
    image.alt = adventure.name || "Adventure";
    image.loading = "lazy";
    image.decoding = "async";
    image.onerror = () => {
      image.remove();
      imageWrap.classList.add("image-missing");
      const fallback = document.createElement("span");
      fallback.className = "missing-image-label";
      fallback.textContent = "Image unavailable";
      imageWrap.append(fallback);
    };
    imageWrap.append(image);
  } else {
    imageWrap.classList.add("image-missing");
    const fallback = document.createElement("span");
    fallback.className = "missing-image-label";
    fallback.textContent = "Image unavailable";
    imageWrap.append(fallback);
  }
  const category = document.createElement("span");
  category.className = "category-tag";
  category.textContent = adventure.category || "Experience";
  imageWrap.append(category);

  const body = document.createElement("div");
  body.className = "adventure-card-body";
  const name = document.createElement("h3");
  name.textContent = adventure.name || "Adventure";
  const location = document.createElement("p");
  location.className = "adventure-location";
  location.textContent = city.city;
  const hasVerifiedRating = adventure.ratingVerified === true &&
    typeof adventure.rating === "number" && Number.isFinite(adventure.rating) &&
    adventure.rating > 0 && Number(adventure.reviewCount) > 0;
  if (hasVerifiedRating) {
    const rating = document.createElement("p");
    rating.className = "verified-rating";
    rating.textContent = `★ ${adventure.rating.toFixed(1)} · ${adventure.reviewCount} verified reviews`;
    body.append(name, location, rating);
  } else {
    body.append(name, location);
  }
  const description = document.createElement("p");
  description.className = "adventure-description";
  description.textContent = adventure.shortDescription || adventure.subtitle ||
    `Explore ${adventure.category || "this"} experiences in ${city.city}.`;

  const meta = document.createElement("div");
  meta.className = "adventure-card-meta";
  const duration = document.createElement("div");
  const durationLabel = document.createElement("span");
  durationLabel.className = "meta-label";
  durationLabel.textContent = "Duration";
  const durationValue = document.createElement("span");
  durationValue.className = "meta-value";
  durationValue.textContent = Number.isFinite(Number(adventure.duration))
    ? `${adventure.duration} hours`
    : "Not listed";
  duration.append(durationLabel, durationValue);

  const price = document.createElement("div");
  price.className = "adventure-price";
  const priceLabel = document.createElement("span");
  priceLabel.className = "meta-label";
  priceLabel.textContent = "From / person";
  const priceValue = document.createElement("span");
  priceValue.className = "meta-value";
  priceValue.textContent = Number.isFinite(Number(adventure.costPerHead))
    ? formatPrice(Number(adventure.costPerHead), adventure.currency)
    : "Price unavailable";
  price.append(priceLabel, priceValue);
  meta.append(duration, price);

  const details = document.createElement("span");
  details.className = "card-details-link";
  details.textContent = "View details";
  body.append(description, meta, details);
  link.append(imageWrap, body);
  return link;
}

function durationMatches(hours, duration) {
  const value = Number(hours);
  if (!Number.isFinite(value)) return false;
  if (duration === "under-3") return value < 3;
  if (duration === "3-5") return value >= 3 && value < 5;
  if (duration === "5-8") return value >= 5 && value < 8;
  if (duration === "full-day") return value >= 8 && value < 24;
  if (duration === "multi-day") return value >= 24;
  return true;
}

function filterFunction(list, filters = {}) {
  const search = (filters.search || "").trim().toLocaleLowerCase();
  return list.filter(({ adventure, city }) => {
    if (filters.city && city.id !== filters.city) return false;
    if (filters.category && adventure.category !== filters.category) return false;
    if (filters.duration && !durationMatches(adventure.duration, filters.duration)) return false;
    if (Number.isFinite(filters.minPrice) && Number(adventure.costPerHead) < filters.minPrice) return false;
    if (Number.isFinite(filters.maxPrice) && Number(adventure.costPerHead) > filters.maxPrice) return false;
    if (search && !`${adventure.name} ${adventure.category} ${city.city}`
      .toLocaleLowerCase().includes(search)) return false;
    return true;
  });
}

function setStatus(title, message) {
  const status = document.getElementById("page-status");
  status.replaceChildren();
  const heading = document.createElement("h2");
  heading.textContent = title;
  const text = document.createElement("p");
  text.textContent = message;
  status.append(heading, text);
  status.hidden = false;
}

function initFilters(cities, listings, searchParams) {
  document.getElementById("filter-panel").open = window.matchMedia("(min-width: 721px)").matches;
  const searchInput = document.getElementById("adventure-search");
  const cityInput = document.getElementById("destination-filter");
  const categoryInput = document.getElementById("category-filter");
  const durationInput = document.getElementById("duration-filter");
  const minInput = document.getElementById("price-min");
  const maxInput = document.getElementById("price-max");
  const sortInput = document.getElementById("sort-filter");
  cities.forEach((city) => {
    const option = document.createElement("option");
    option.value = city.id;
    option.textContent = city.city;
    cityInput.append(option);
  });
  const categories = [...new Set(listings.map(({ adventure }) => adventure.category).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryInput.append(option);
  });
  const hasVerifiedRatings = listings.some(({ adventure }) =>
    adventure.ratingVerified === true && typeof adventure.rating === "number" &&
    Number.isFinite(adventure.rating) && adventure.rating > 0 && Number(adventure.reviewCount) > 0
  );
  if (hasVerifiedRatings) {
    const option = document.createElement("option");
    option.value = "highest-rated";
    option.textContent = "Highest rated";
    sortInput.append(option);
  }

  const filters = {
    search: searchParams.get("q") || "",
    city: searchParams.get("city") || "",
    category: searchParams.get("category") || "",
    duration: searchParams.get("duration") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sort: searchParams.get("sort") || "recommended",
  };
  if (!cities.some((city) => city.id === filters.city)) filters.city = "";
  if (!categories.includes(filters.category)) filters.category = "";
  if (!Object.hasOwn(DURATION_LABELS, filters.duration)) filters.duration = "";
  if (!["recommended", "price-low", "price-high"].includes(filters.sort) &&
    !(filters.sort === "highest-rated" && hasVerifiedRatings)) filters.sort = "recommended";

  searchInput.value = filters.search;
  cityInput.value = filters.city;
  categoryInput.value = filters.category;
  durationInput.value = filters.duration;
  minInput.value = filters.minPrice;
  maxInput.value = filters.maxPrice;
  sortInput.value = filters.sort;

  const context = {
    date: searchParams.get("date") || "",
    person: searchParams.get("person") || "",
  };

  function saveAndSync() {
    const params = new URLSearchParams(window.location.search);
    ["q", "city", "category", "duration", "minPrice", "maxPrice", "sort"].forEach((key) => params.delete(key));
    if (filters.search) params.set("q", filters.search);
    if (filters.city) params.set("city", filters.city);
    if (filters.category) params.set("category", filters.category);
    if (filters.duration) params.set("duration", filters.duration);
    if (filters.minPrice !== "") params.set("minPrice", filters.minPrice);
    if (filters.maxPrice !== "") params.set("maxPrice", filters.maxPrice);
    if (filters.sort !== "recommended") params.set("sort", filters.sort);
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }

  function renderChips() {
    const container = document.getElementById("active-filters");
    const active = [
      ["search", filters.search, `Search: ${filters.search}`],
      ["city", filters.city, `Destination: ${cities.find((city) => city.id === filters.city)?.city || ""}`],
      ["category", filters.category, `Category: ${filters.category}`],
      ["duration", filters.duration, DURATION_LABELS[filters.duration]],
      ["minPrice", filters.minPrice, `From ${formatPrice(Number(filters.minPrice))}`],
      ["maxPrice", filters.maxPrice, `Up to ${formatPrice(Number(filters.maxPrice))}`],
    ].filter(([, value]) => value !== "");
    document.getElementById("active-filter-count").textContent = active.length ? `(${active.length})` : "";
    container.replaceChildren(...active.map(([key, , label]) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "active-filter-chip";
      chip.setAttribute("aria-label", `Remove ${label} filter`);
      chip.textContent = `${label} ×`;
      chip.addEventListener("click", () => {
        const controls = {
          search: searchInput,
          city: cityInput,
          category: categoryInput,
          duration: durationInput,
          minPrice: minInput,
          maxPrice: maxInput,
        };
        controls[key].value = "";
        render();
      });
      return chip;
    }));
  }

  function render() {
    filters.search = searchInput.value.trim();
    filters.city = cityInput.value;
    filters.category = categoryInput.value;
    filters.duration = durationInput.value;
    filters.minPrice = minInput.value === "" ? "" : Number(minInput.value);
    filters.maxPrice = maxInput.value === "" ? "" : Number(maxInput.value);
    filters.sort = sortInput.value;

    const priceError = document.getElementById("price-filter-error");
    const invalidPriceRange =
      (filters.minPrice !== "" && (!Number.isFinite(filters.minPrice) || filters.minPrice < 0)) ||
      (filters.maxPrice !== "" && (!Number.isFinite(filters.maxPrice) || filters.maxPrice < 0)) ||
      (filters.minPrice !== "" && filters.maxPrice !== "" && filters.minPrice > filters.maxPrice);
    priceError.hidden = !invalidPriceRange;
    const result = invalidPriceRange ? [] : filterFunction(listings, {
      ...filters,
      minPrice: filters.minPrice === "" ? undefined : filters.minPrice,
      maxPrice: filters.maxPrice === "" ? undefined : filters.maxPrice,
    });
    if (filters.sort === "price-low") result.sort((a, b) => a.adventure.costPerHead - b.adventure.costPerHead);
    if (filters.sort === "price-high") result.sort((a, b) => b.adventure.costPerHead - a.adventure.costPerHead);
    if (filters.sort === "highest-rated") {
      result.sort((a, b) => (b.adventure.rating || 0) - (a.adventure.rating || 0));
    }

    const selectedCity = cities.find((city) => city.id === filters.city);
    const pageTitle = selectedCity
      ? `Adventures in ${selectedCity.city}`
      : filters.search
        ? `Results for “${filters.search}”`
        : "Explore adventures";
    document.getElementById("page-title").textContent = pageTitle;
    document.title = `${pageTitle} — QTrip`;
    document.getElementById("page-description").textContent = selectedCity
      ? `Explore experiences listed in ${selectedCity.city}. Compare duration and price before choosing your next outing.`
      : filters.category
        ? `Explore ${filters.category} experiences across the QTrip catalog.`
        : "Explore the QTrip catalog and find an experience for your next trip.";

    document.getElementById("adventure-grid").replaceChildren(
      ...result.map(({ adventure, city }) => makeCard(adventure, city, context))
    );
    document.getElementById("result-count").textContent =
      `${result.length} ${result.length === 1 ? "experience" : "experiences"} found`;
    document.getElementById("empty-state").hidden = result.length > 0;
    renderChips();
    saveAndSync();
  }

  [searchInput, cityInput, categoryInput, durationInput, minInput, maxInput, sortInput]
    .forEach((input) => input.addEventListener(input === searchInput || input.type === "number" ? "input" : "change", render));

  const clear = () => {
    searchInput.value = "";
    cityInput.value = "";
    categoryInput.value = "";
    durationInput.value = "";
    minInput.value = "";
    maxInput.value = "";
    sortInput.value = "recommended";
    render();
  };
  document.getElementById("clear-filters").addEventListener("click", clear);
  document.getElementById("empty-clear").addEventListener("click", clear);
  render();
}

async function init() {
  initSiteShell();
  const params = new URLSearchParams(window.location.search);
  const grid = document.getElementById("adventure-grid");

  try {
    const cities = await fetchJSON("/cities");
    const results = await Promise.allSettled(cities.map(async (city) => ({
      city,
      adventures: await fetchJSON(`/adventures?city=${encodeURIComponent(city.id)}`),
    })));
    const listings = results
      .filter((result) => result.status === "fulfilled")
      .flatMap((result) => result.value.adventures.map((adventure) => ({
        adventure,
        city: result.value.city,
      })));
    if (listings.length === 0) throw new Error("No destination adventure lists could be loaded.");
    const failed = results.filter((result) => result.status === "rejected").length;
    if (failed) console.error(`${failed} destination adventure list(s) could not be loaded.`);
    document.getElementById("page-status").hidden = true;
    initFilters(cities, listings, params);
  } catch (error) {
    console.error("Unable to load destination adventures:", error);
    grid.replaceChildren();
    setStatus("We couldn’t load these adventures", "Please check your connection and try again.");
  }
}

init();

export { durationMatches, filterFunction };
