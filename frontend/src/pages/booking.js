import config from "../config/index.js";
import { initSiteShell } from "../components/site_shell.js";
import { localImage } from "../utils/local_images.js";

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

function formatDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return [
    tomorrow.getFullYear(),
    String(tomorrow.getMonth() + 1).padStart(2, "0"),
    String(tomorrow.getDate()).padStart(2, "0"),
  ].join("-");
}

function isValidFutureDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const selected = new Date(year, month - 1, day);
  const matchesCalendarDate = selected.getFullYear() === year &&
    selected.getMonth() === month - 1 && selected.getDate() === day;
  return matchesCalendarDate && value >= getTomorrowDate();
}

function setStatus(title, message, linkHref, linkText) {
  const status = document.getElementById("booking-status");
  status.replaceChildren();
  const heading = document.createElement("h2");
  heading.textContent = title;
  const text = document.createElement("p");
  text.textContent = message;
  status.append(heading, text);
  if (linkHref) {
    const link = document.createElement("a");
    link.className = "button button-orange";
    link.href = linkHref;
    link.textContent = linkText;
    status.append(link);
  }
  status.hidden = false;
}

async function findListing(adventureId, cityId, cities) {
  const candidates = cityId
    ? cities.filter((city) => city.id === cityId)
    : cities;
  const results = await Promise.allSettled(candidates.map(async (city) => ({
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

function showConfirmedBooking() {
  document.getElementById("booking-review-layout").hidden = true;
  document.getElementById("booking-confirmation").hidden = false;
  document.getElementById("booking-status").hidden = true;
}

async function init() {
  initSiteShell();
  const params = new URLSearchParams(window.location.search);
  const adventureId = params.get("adventure");
  const cityId = params.get("city");
  const date = params.get("date") || "";
  const persons = Number(params.get("person"));
  const editLink = document.getElementById("edit-booking-link");

  if (adventureId) {
    const editParams = new URLSearchParams({ adventure: adventureId });
    if (cityId) editParams.set("city", cityId);
    if (date) editParams.set("date", date);
    if (Number.isInteger(persons) && persons >= 1 && persons <= 10) editParams.set("person", String(persons));
    editLink.href = `../detail/?${editParams.toString()}`;
  }

  try {
    if (!adventureId) {
      document.getElementById("booking-loading").hidden = true;
      setStatus("No booking to review", "Choose an experience and booking date before continuing.", "../../../pages/adventures/", "Explore adventures");
      return;
    }

    const [adventure, cities] = await Promise.all([
      fetchJSON(`/adventures/detail?adventure=${encodeURIComponent(adventureId)}`),
      fetchJSON("/cities"),
    ]);
    const { city, listing } = await findListing(adventureId, cityId, cities);
    document.getElementById("booking-loading").hidden = true;

    if (!listing) {
      setStatus("This experience is no longer listed", "Return to the catalog to choose an available experience.", "../../../pages/adventures/", "Explore adventures");
      return;
    }
    if (adventure.available !== true || adventure.reserved === true) {
      setStatus("This experience is no longer available", "Choose another listed experience to continue planning.", `../?city=${encodeURIComponent(city.id)}`, "Explore this destination");
      return;
    }
    if (!isValidFutureDate(date)) {
      setStatus("Choose a valid future date", "Reservations require a date from tomorrow onwards.", editLink.href, "Edit booking details");
      return;
    }
    if (!Number.isInteger(persons) || persons < 1 || persons > 10) {
      setStatus("Choose a valid group size", "Select between 1 and 10 travellers.", editLink.href, "Edit booking details");
      return;
    }

    const currency = adventure.currency || listing.currency || "INR";
    const unitPrice = Number(adventure.costPerHead);
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new Error("The experience price is unavailable.");
    }
    document.getElementById("review-activity-name").textContent = adventure.name || listing.name;
    document.getElementById("review-activity-location").textContent = city.city;
    document.getElementById("review-activity-duration").textContent =
      Number.isFinite(Number(listing.duration)) ? `${listing.duration} hours` : "Duration not listed";
    document.getElementById("review-date").textContent = formatDate(date);
    document.getElementById("review-persons").textContent =
      `${persons} ${persons === 1 ? "traveller" : "travellers"}`;
    document.getElementById("review-unit-price").textContent = `${formatPrice(unitPrice, currency)} per person`;
    document.getElementById("review-total").textContent = formatPrice(unitPrice * persons, currency);

    const image = document.getElementById("review-activity-image");
    const imageUrl = listing.image || (Array.isArray(adventure.images) && adventure.images[0]);
    if (imageUrl) {
      image.src = localImage(imageUrl, document.body.dataset.root || "../../../");
      image.hidden = false;
      image.onerror = () => image.hidden = true;
    }

    document.getElementById("booking-review-layout").hidden = false;
    const form = document.getElementById("booking-confirm-form");
    const button = document.getElementById("confirm-booking");
    const message = document.getElementById("booking-submit-message");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      message.className = "form-message";
      message.textContent = "";
      const name = form.elements.name.value.trim();
      if (!name) {
        form.elements.name.setCustomValidity("Enter your full name.");
        form.elements.name.reportValidity();
        form.elements.name.setCustomValidity("");
        return;
      }
      if (!form.reportValidity()) return;

      button.disabled = true;
      button.textContent = "Confirming…";
      try {
        const response = await fetch(`${config.backendEndpoint}/reservations/new`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            date,
            person: String(persons),
            adventure: adventureId,
          }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "The reservation could not be confirmed.");
        }
        showConfirmedBooking();
      } catch (error) {
        console.error("Reservation confirmation failed:", error);
        message.textContent = error.message || "We couldn’t confirm this reservation. Please try again.";
        message.classList.add("is-visible", "error");
        button.disabled = false;
        button.textContent = "Confirm reservation";
      }
    });
  } catch (error) {
    console.error("Unable to load booking details:", error);
    document.getElementById("booking-loading").hidden = true;
    setStatus("We couldn’t load this booking", "Please return to the experience and try again.", "../../../pages/adventures/", "Explore adventures");
  }
}

init();
