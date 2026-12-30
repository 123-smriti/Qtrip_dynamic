import config from "../config/index.js";
import { initSiteShell } from "../components/site_shell.js";
import { localImage } from "../utils/local_images.js";

function getAdventureIdFromURL(search) {
  return new URLSearchParams(search).get("adventure");
}

async function fetchJSON(path) {
  const response = await fetch(`${config.backendEndpoint}${path}`);
  if (!response.ok) throw new Error(`QTrip API request failed (${response.status})`);
  return response.json();
}

async function fetchAdventureDetails(adventureId) {
  if (!adventureId) throw new Error("An adventure ID is required.");
  return fetchJSON(`/adventures/detail?adventure=${encodeURIComponent(adventureId)}`);
}

function formatPrice(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function addAdventureDetailsToDOM(adventure) {
  document.getElementById("adventure-name").textContent = adventure.name || "Adventure";
  document.title = `${adventure.name || "Adventure"} — QTrip`;
  document.getElementById("adventure-subtitle").textContent = adventure.subtitle || "";
  document.getElementById("breadcrumb-adventure").textContent = adventure.name || "Adventure";
  document.getElementById("adventure-content").textContent =
    adventure.content || "No further description is available.";
  document.getElementById("reservation-person-cost").textContent =
    formatPrice(adventure.costPerHead, adventure.currency);

  renderList("adventure-highlights", "highlights-empty", adventure.highlights);
  renderList("included-info", "included-empty", adventure.included || adventure.includes);
  renderList("excluded-info", "excluded-empty", adventure.excluded || adventure.excludes);
  renderList("important-info", "important-empty", adventure.importantInformation || adventure.importantInfo);

  const meetingPoint = document.getElementById("meeting-point");
  if (adventure.meetingPoint) {
    meetingPoint.textContent = adventure.meetingPoint;
    meetingPoint.classList.remove("detail-empty");
  }
  if (adventure.cancellationPolicy) {
    const policy = document.getElementById("cancellation-policy");
    policy.hidden = false;
    policy.textContent = `Cancellation policy: ${adventure.cancellationPolicy}`;
  }
  renderReviews(adventure);
}

function renderList(listId, emptyId, values) {
  const list = document.getElementById(listId);
  const items = Array.isArray(values) ? values.filter(Boolean) : values ? [values] : [];
  list.replaceChildren(...items.map((value) => {
    const item = document.createElement("li");
    item.textContent = typeof value === "string" ? value : value.name || value.text || "";
    return item;
  }));
  list.hidden = items.length === 0;
  document.getElementById(emptyId).hidden = items.length > 0;
}

function renderReviews(adventure) {
  const container = document.getElementById("review-content");
  const empty = document.getElementById("reviews-empty");
  const reviews = Array.isArray(adventure.reviews)
    ? adventure.reviews.filter((review) => review && (review.verified === true || review.isVerified === true))
    : [];
  const hasRating = adventure.ratingVerified === true && typeof adventure.rating === "number" &&
    Number.isFinite(adventure.rating) && adventure.rating > 0;
  if (reviews.length === 0 && !hasRating) {
    container.replaceChildren();
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  const summary = document.createElement("p");
  summary.textContent = hasRating
    ? `${adventure.rating.toFixed(1)} out of 5${reviews.length ? ` · ${reviews.length} verified ${reviews.length === 1 ? "review" : "reviews"}` : ""}`
    : `${reviews.length} verified ${reviews.length === 1 ? "review" : "reviews"}`;
  container.replaceChildren(summary);
  if (hasRating && adventure.ratingBreakdown && typeof adventure.ratingBreakdown === "object") {
    const breakdown = document.createElement("dl");
    breakdown.className = "rating-breakdown";
    Object.entries(adventure.ratingBreakdown).forEach(([label, count]) => {
      if (!Number.isFinite(Number(count))) return;
      const row = document.createElement("div");
      const term = document.createElement("dt");
      term.textContent = label;
      const value = document.createElement("dd");
      value.textContent = String(count);
      row.append(term, value);
      breakdown.append(row);
    });
    if (breakdown.childElementCount) container.append(breakdown);
  }
  reviews.forEach((review) => {
    const article = document.createElement("article");
    article.className = "review-card";
    const title = document.createElement("strong");
    const reviewer = typeof review === "object" ? review.name || review.author : "";
    const text = document.createElement("p");
    text.textContent = typeof review === "string"
      ? review
      : review.text || review.comment || "";
    if (reviewer) {
      title.textContent = reviewer;
      article.append(title);
    }
    if (text.textContent) article.append(text);
    container.append(article);
  });
}

function addBootstrapPhotoGallery(images) {
  const gallery = document.getElementById("photo-gallery");
  const validImages = Array.isArray(images) ? images.filter((src) => typeof src === "string" && src) : [];
  gallery.replaceChildren();
  function updateGalleryLayout() {
    const count = gallery.querySelectorAll(".gallery-image-button").length;
    gallery.classList.toggle("gallery--single", count < 2);
    gallery.classList.toggle("gallery--two", count === 2);
  }

  function showMissingPhotos() {
    const placeholder = document.createElement("p");
    placeholder.className = "gallery-empty";
    placeholder.setAttribute("role", "status");
    placeholder.textContent = "Experience photos are unavailable.";
    gallery.replaceChildren(placeholder);
    updateGalleryLayout();
  }

  if (validImages.length === 0) {
    showMissingPhotos();
    return;
  }

  validImages.forEach((src, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gallery-image-button";
    button.setAttribute("aria-label", `Expand experience photo ${index + 1}`);
    const image = document.createElement("img");
    image.src = localImage(src, document.body.dataset.root || "../../../");
    image.alt = `Experience photo ${index + 1}`;
    image.loading = index === 0 ? "eager" : "lazy";
    image.decoding = "async";
    image.onerror = () => {
      button.remove();
      updateGalleryLayout();
      if (gallery.querySelectorAll(".gallery-image-button").length === 0) showMissingPhotos();
    };
    button.append(image);
    gallery.append(button);
  });
  updateGalleryLayout();
  connectPhotoGallery();
}

function connectPhotoGallery() {
  const gallery = document.getElementById("photo-gallery");
  const dialog = document.getElementById("gallery-dialog");
  const dialogImage = document.getElementById("gallery-dialog-image");
  gallery.addEventListener("click", (event) => {
    const button = event.target.closest(".gallery-image-button");
    if (!button) return;
    dialogImage.src = button.querySelector("img").src;
    dialogImage.alt = button.querySelector("img").alt;
    dialog.showModal();
  });
  document.getElementById("gallery-dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function conditionalRenderingOfReservationPanel(adventure) {
  const available = adventure.available === true && adventure.reserved !== true;
  document.getElementById("reservation-panel-available").hidden = !available;
  document.getElementById("reservation-panel-sold-out").hidden = available;
  document.getElementById("adventure-availability").textContent = available
    ? "Available to reserve"
    : "Unavailable";
}

function calculateReservationCostAndUpdateDOM(adventure, persons) {
  const personCount = Number(persons);
  const validCount = Number.isInteger(personCount) && personCount >= 1 && personCount <= 10;
  document.getElementById("reservation-cost").textContent = formatPrice(
    validCount ? adventure.costPerHead * personCount : 0,
    adventure.currency
  );
  document.getElementById("traveller-count").textContent = validCount ? String(personCount) : "0";
}

function captureFormSubmit(adventure, cityId) {
  const form = document.getElementById("myForm");
  const message = document.getElementById("booking-message");
  form.addEventListener("input", () => {
    calculateReservationCostAndUpdateDOM(adventure, form.elements.person.value);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    message.className = "form-message";
    message.textContent = "";
    if (!form.reportValidity()) return;
    if (!Number.isInteger(Number(form.elements.person.value)) ||
      Number(form.elements.person.value) < 1 || Number(form.elements.person.value) > 10) {
      message.textContent = "Choose between 1 and 10 travellers.";
      message.classList.add("is-visible", "error");
      form.elements.person.focus();
      return;
    }

    const query = new URLSearchParams({
      adventure: adventure.id,
      date: form.elements.date.value,
      person: form.elements.person.value,
    });
    if (cityId) query.set("city", cityId);
    window.location.href = `../booking/?${query.toString()}`;
  });
}

function setTomorrowAsMinimum(input) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  input.min = [
    tomorrow.getFullYear(),
    String(tomorrow.getMonth() + 1).padStart(2, "0"),
    String(tomorrow.getDate()).padStart(2, "0"),
  ].join("-");
}

async function findAdventureListing(adventureId, cityId) {
  const cities = await fetchJSON("/cities");
  if (cityId) {
    const city = cities.find((item) => item.id === cityId);
    if (!city) return { city: null, listing: null };
    const adventures = await fetchJSON(`/adventures?city=${encodeURIComponent(cityId)}`);
    return { city, listing: adventures.find((item) => item.id === adventureId) || null };
  }

  const results = await Promise.allSettled(cities.map(async (city) => ({
    city,
    adventures: await fetchJSON(`/adventures?city=${encodeURIComponent(city.id)}`),
  })));
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    const listing = result.value.adventures.find((item) => item.id === adventureId);
    if (listing) return { city: result.value.city, listing };
  }
  return { city: null, listing: null };
}

function setDetailStatus() {
  document.getElementById("detail-loading").hidden = true;
  document.getElementById("detail-status").hidden = false;
  document.querySelector(".detail-title-row").hidden = true;
  document.getElementById("photo-gallery").hidden = true;
  document.querySelector(".detail-layout").hidden = true;
}

async function init() {
  initSiteShell();
  const params = new URLSearchParams(window.location.search);
  const adventureId = getAdventureIdFromURL(window.location.search);
  const cityId = params.get("city");

  try {
    const [adventure, listingResult] = await Promise.all([
      fetchAdventureDetails(adventureId),
      findAdventureListing(adventureId, cityId),
    ]);

    document.getElementById("detail-loading").hidden = true;
    document.querySelector(".detail-title-row").hidden = false;
    document.getElementById("photo-gallery").hidden = false;
    document.querySelector(".detail-layout").hidden = false;
    addAdventureDetailsToDOM(adventure);
    addBootstrapPhotoGallery(adventure.images);
    const listing = listingResult.listing;
    const city = listingResult.city;
    document.getElementById("adventure-location").textContent = city ? city.city : "Location not listed";
    document.getElementById("destination-breadcrumb").textContent = city ? city.city : "Destinations";
    document.getElementById("destination-breadcrumb").href = city
      ? `../../../pages/adventures/?city=${encodeURIComponent(city.id)}`
      : "../../../#destinations";
    document.getElementById("more-adventures-link").href = city
      ? `../../../pages/adventures/?city=${encodeURIComponent(city.id)}`
      : "../../../pages/adventures/";
    document.getElementById("adventure-duration").textContent =
      listing && Number.isFinite(Number(listing.duration)) ? `${listing.duration} hours` : "Not listed";
    document.getElementById("adventure-category").textContent =
      listing && listing.category ? listing.category : "Not listed";

    conditionalRenderingOfReservationPanel(adventure);
    const dateInput = document.getElementById("booking-date");
    setTomorrowAsMinimum(dateInput);
    if (params.get("date") && params.get("date") >= dateInput.min) dateInput.value = params.get("date");
    const personInput = document.getElementById("booking-person");
    const requestedPersons = Number(params.get("person"));
    if (Number.isInteger(requestedPersons) && requestedPersons >= 1 && requestedPersons <= 10) {
      personInput.value = String(requestedPersons);
    }
    calculateReservationCostAndUpdateDOM(adventure, personInput.value);
    captureFormSubmit(adventure, city ? city.id : cityId);
  } catch (error) {
    console.error("Unable to load adventure details:", error);
    setDetailStatus();
  }
}

init();

export {
  getAdventureIdFromURL,
  fetchAdventureDetails,
  addAdventureDetailsToDOM,
  addBootstrapPhotoGallery,
  conditionalRenderingOfReservationPanel,
  calculateReservationCostAndUpdateDOM,
};
