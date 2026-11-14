/*import config from "../conf/index.js";

//Implementation of fetch call to fetch all reservations
async function fetchReservations() {
  // TODO: MODULE_RESERVATIONS
  // 1. Fetch Reservations by invoking the REST API and return them


  // Place holder for functionality to work in the Stubs
  return null;
}

//Function to add reservations to the table. Also; in case of no reservations, display the no-reservation-banner, else hide it.
function addReservationToTable(reservations) {
  // TODO: MODULE_RESERVATIONS
  // 1. Add the Reservations to the HTML DOM so that they show up in the table

  //Conditionally render the no-reservation-banner and reservation-table-parent

  /*
    Iterating over reservations, adding it to table (into div with class "reservation-table") and link it correctly to respective adventure
    The last column of the table should have a "Visit Adventure" button with id=<reservation-id>, class=reservation-visit-button and should link to respective adventure page

    Note:
    1. The date of adventure booking should appear in the format D/MM/YYYY (en-IN format) Example:  4/11/2020 denotes 4th November, 2020
    2. The booking time should appear in a format like 4 November 2020, 9:32:31 pm
  */



//export { import config from "../conf/index.js";

// Fetch reservations from backend

 //fetchReservations, addReservationToTable };
 
/* import config from "../conf/index.js";

async function fetchReservations() {
  try {
    const res = await fetch(`${config.backendEndpoint}/reservations/`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Failed to fetch reservations:", err);
    return null;
  }
}

function addReservationToTable(reservations) {
  const tableParent = document.getElementById("reservation-table-parent");
  const noReservationBanner = document.getElementById("no-reservation-banner");
  const table = document.getElementById("reservation-table");

  if (!reservations || reservations.length === 0) {
    tableParent.style.display = "none";
    noReservationBanner.style.display = "block";
    return;
  }

  tableParent.style.display = "block";
  noReservationBanner.style.display = "none";

  table.innerHTML = "";

  reservations.forEach((ele) => {
    const row = document.createElement("tr");
    row.id = ele.id;

    // 1. Booking ID with link
    const idCell = document.createElement("td");
    const link = document.createElement("a");
    link.href = `../detail/?adventure=${ele.adventure}`;
    link.className = "reservation-visit-button";
    link.textContent = ele.id;
    idCell.appendChild(link);
    row.appendChild(idCell);

    // 2. Name
    const nameCell = document.createElement("td");
    nameCell.textContent = ele.name;
    row.appendChild(nameCell);

    // 3. Adventure Name
    const advCell = document.createElement("td");
    advCell.textContent = ele.adventureName;
    row.appendChild(advCell);

    // 4. Person
    const personCell = document.createElement("td");
    personCell.textContent = ele.person;
    row.appendChild(personCell);

    // 5. Date (dd/mm/yyyy)
    const dateCell = document.createElement("td");
    dateCell.textContent = new Date(ele.date).toLocaleDateString("en-IN");
    row.appendChild(dateCell);

    // 6. Price
    const priceCell = document.createElement("td");
    priceCell.textContent = String(ele.price);
    row.appendChild(priceCell);

    // 7. Booking Time
    const timeCell = document.createElement("td");
    timeCell.textContent = new Date(ele.time).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: true,
    });
    row.appendChild(timeCell);

    table.appendChild(row);
  });
}

export { fetchReservations, addReservationToTable };*/
import config from "../conf/index.js";

// Fetch reservations API call
async function fetchReservations() {
  try {
    const res = await fetch(`${config.backendEndpoint}/reservations/`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Failed to fetch reservations:", err);
    return null;
  }
}

// Add reservations to table
function formatDate(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString("en-IN");
  } catch {
    return "";
  }
}

function formatDateTime(timeStr) {
  try {
    return new Date(timeStr).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: true,
    });
  } catch {
    return "";
  }
}



  

export { fetchReservations, addReservationToTable };
