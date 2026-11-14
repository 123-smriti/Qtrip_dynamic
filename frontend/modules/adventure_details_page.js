/*import config from "../conf/index.js";

//Implementation to extract adventure ID from query params
function getAdventureIdFromURL(search) {
  // TODO: MODULE_ADVENTURE_DETAILS
  // 1. Get the Adventure Id from the URL


  // Place holder for functionality to work in the Stubs
  return null;
}
//Implementation of fetch call with a paramterized input based on adventure ID
async function fetchAdventureDetails(adventureId) {
  // TODO: MODULE_ADVENTURE_DETAILS
  // 1. Fetch the details of the adventure by making an API call


  // Place holder for functionality to work in the Stubs
  return null;
}

//Implementation of DOM manipulation to add adventure details to DOM
function addAdventureDetailsToDOM(adventure) {
  // TODO: MODULE_ADVENTURE_DETAILS
  // 1. Add the details of the adventure to the HTML DOM

}

//Implementation of bootstrap gallery component
function addBootstrapPhotoGallery(images) {
  // TODO: MODULE_ADVENTURE_DETAILS
  // 1. Add the bootstrap carousel to show the Adventure images

}

//Implementation of conditional rendering of DOM based on availability
function conditionalRenderingOfReservationPanel(adventure) {
  // TODO: MODULE_RESERVATIONS
  // 1. If the adventure is already reserved, display the sold-out message.

}

//Implementation of reservation cost calculation based on persons
function calculateReservationCostAndUpdateDOM(adventure, persons) {
  // TODO: MODULE_RESERVATIONS
  // 1. Calculate the cost based on number of persons and update the reservation-cost field

}

//Implementation of reservation form submission
function captureFormSubmit(adventure) {
  // TODO: MODULE_RESERVATIONS
  // 1. Capture the query details and make a POST API call using fetch() to make the reservation
  // 2. If the reservation is successful, show an alert with "Success!" and refresh the page. If the reservation fails, just show an alert with "Failed!".
}

//Implementation of success banner after reservation
function showBannerIfAlreadyReserved(adventure) {
  // TODO: MODULE_RESERVATIONS
  // 1. If user has already reserved this adventure, show the reserved-banner, else don't

}

export {
  getAdventureIdFromURL,
  fetchAdventureDetails,
  addAdventureDetailsToDOM,
  addBootstrapPhotoGallery,
  conditionalRenderingOfReservationPanel,
  captureFormSubmit,
  calculateReservationCostAndUpdateDOM,
  showBannerIfAlreadyReserved,
};*/
 
/*import config from "../conf/index.js";

// Extract Adventure Id from query params
function getAdventureIdFromURL(search) {
  const params = new URLSearchParams(search);
  return params.get("adventure");
}

// Fetch adventure details
async function fetchAdventureDetails(adventureId) {
  try {
    const response = await fetch(
      `${config.backendEndpoint}/adventures/detail?adventure=${adventureId}`
    );
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch (err) {
    console.error("Error fetching adventure details:", err);
    return null;
  }
}

// Insert adventure details into the DOM
function addAdventureDetailsToDOM(adventure) {
  // Name
  document.getElementById("adventure-name").textContent = adventure.name;

  // Subtitle
  document.getElementById("adventure-subtitle").textContent =
    adventure.subtitle;

  // Content
  document.getElementById("adventure-content").textContent = adventure.content;

  // Use Bootstrap carousel for images
  addBootstrapPhotoGallery(adventure.images);
}

// Bootstrap photo gallery
function addBootstrapPhotoGallery(images) {
  const gallery = document.getElementById("photo-gallery");
  gallery.innerHTML = ""; // Clear previous content

  // Outer carousel
  const carousel = document.createElement("div");
  carousel.id = "adventureCarousel";
  carousel.className = "carousel slide";
  carousel.setAttribute("data-bs-ride", "carousel");

  // Inner wrapper
  const inner = document.createElement("div");
  inner.className = "carousel-inner";

  // Add items
  images.forEach((src, idx) => {
    const item = document.createElement("div");
    item.className = `carousel-item ${idx === 0 ? "active" : ""}`;

    const img = document.createElement("img");
    img.src = src;
    img.className = "d-block w-100 activity-card-image";
    img.alt = `Adventure Image ${idx + 1}`;

    item.appendChild(img);
    inner.appendChild(item);
  });

  // Controls
  const prev = document.createElement("button");
  prev.className = "carousel-control-prev";
  prev.type = "button";
  prev.setAttribute("data-bs-target", "#adventureCarousel");
  prev.setAttribute("data-bs-slide", "prev");
  prev.innerHTML = `
    <span class="carousel-control-prev-icon" aria-hidden="true"></span>
    <span class="visually-hidden">Previous</span>
  `;

  const next = document.createElement("button");
  next.className = "carousel-control-next";
  next.type = "button";
  next.setAttribute("data-bs-target", "#adventureCarousel");
  next.setAttribute("data-bs-slide", "next");
  next.innerHTML = `
    <span class="carousel-control-next-icon" aria-hidden="true"></span>
    <span class="visually-hidden">Next</span>
  `;

  // Assemble
  carousel.appendChild(inner);
  carousel.appendChild(prev);
  carousel.appendChild(next);
  gallery.appendChild(carousel);
}

// Placeholder for next module tasks
function conditionalRenderingOfReservationPanel(adventure) {
  // TODO: MODULE_RESERVATIONS
}

function calculateReservationCostAndUpdateDOM(adventure, persons) {
  // TODO: MODULE_RESERVATIONS
}

function captureFormSubmit(adventure) {
  // TODO: MODULE_RESERVATIONS
}

function showBannerIfAlreadyReserved(adventure) {
  // TODO: MODULE_RESERVATIONS
}

export {
  getAdventureIdFromURL,
  fetchAdventureDetails,
  addAdventureDetailsToDOM,
  addBootstrapPhotoGallery,
  conditionalRenderingOfReservationPanel,
  captureFormSubmit,
  calculateReservationCostAndUpdateDOM,
  showBannerIfAlreadyReserved,
};*/

import config from "../conf/index.js";

/**
 * Extract Adventure ID from URL Query Params
 */
function getAdventureIdFromURL(search) {
  const params = new URLSearchParams(search);
  return params.get("adventure");
}

/**
 * Fetch Adventure Details
 */
async function fetchAdventureDetails(adventureId) {
  try {
    const res = await fetch(`${config.backendEndpoint}/adventures/detail?adventure=${adventureId}`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Failed to fetch adventure details:", err);
    return null;
  }
}

/**
 * Add Adventure Details to DOM
 */
function addAdventureDetailsToDOM(adventure) {
  document.getElementById("adventure-name").innerHTML = adventure.name;
  document.getElementById("adventure-subtitle").innerHTML = adventure.subtitle;

  // Images
  const photoGallery = document.getElementById("photo-gallery");
  adventure.images.forEach((img) => {
    const el = document.createElement("img");
    el.setAttribute("src", img);
    el.setAttribute("class", "activity-card-image");
    photoGallery.appendChild(el);
  });

  // Content
  document.getElementById("adventure-content").innerHTML = adventure.content;
}

/**
 * Add Bootstrap Carousel for Adventure Images
 */
function addBootstrapPhotoGallery(images) {
  const photoGallery = document.getElementById("photo-gallery");
  photoGallery.innerHTML = `
    <div id="carouselExampleIndicators" class="carousel slide" data-bs-ride="carousel">
      <div class="carousel-inner">
        ${images
          .map(
            (img, idx) => `
            <div class="carousel-item ${idx === 0 ? "active" : ""}">
              <img src="${img}" class="d-block w-100 activity-card-image" alt="...">
            </div>`
          )
          .join("")}
      </div>
      <button class="carousel-control-prev" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="prev">
        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
      </button>
      <button class="carousel-control-next" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="next">
        <span class="carousel-control-next-icon" aria-hidden="true"></span>
      </button>
    </div>
  `;
}

/**
 * Conditional Rendering of Reservation Panel
 */
function conditionalRenderingOfReservationPanel(adventure) {
  if (adventure.available) {
    document.getElementById("reservation-panel-available").style.display = "block";
    document.getElementById("reservation-panel-sold-out").style.display = "none";
    document.getElementById("reservation-person-cost").innerHTML = adventure.costPerHead;
  } else {
    document.getElementById("reservation-panel-available").style.display = "none";
    document.getElementById("reservation-panel-sold-out").style.display = "block";
  }
}

/**
 * Calculate Reservation Cost and Update DOM
 */
function calculateReservationCostAndUpdateDOM(adventure, persons) {
  const total = adventure.costPerHead * persons;
  document.getElementById("reservation-cost").innerHTML = total;
}

/**
 * Show Banner if Already Reserved
 */
function showBannerIfAlreadyReserved(adventure) {
  if (adventure.reserved) {
    document.getElementById("reserved-banner").style.display = "block";
  } else {
    document.getElementById("reserved-banner").style.display = "none";
  }
}

/**
 * Capture Form Submit and make POST API call
 */
function captureFormSubmit(adventure) {
  const form = document.getElementById("myForm");

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = {
      name: form.elements["name"].value,
      date: form.elements["date"].value,
      person: form.elements["person"].value,
      adventure: adventure.id,
    };

    try {
      const res = await fetch(`${config.backendEndpoint}/reservations/new`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (data.success) {
        alert("Success!");
        window.location.reload();
      } else {
        alert("Failed!");
      }
    } catch (err) {
      alert("Failed!");
      console.error(err);
    }
  });
}

export {
  getAdventureIdFromURL,
  fetchAdventureDetails,
  addAdventureDetailsToDOM,
  addBootstrapPhotoGallery,
  conditionalRenderingOfReservationPanel,
  calculateReservationCostAndUpdateDOM,
  showBannerIfAlreadyReserved,
  captureFormSubmit,
};
