import config from "../config/index.js";
import { initSiteShell } from "../components/site_shell.js";

async function fetchReservations() {
  const response = await fetch(`${config.backendEndpoint}/reservations/`);
  if (!response.ok) {
    throw new Error(`Reservations request failed (${response.status})`);
  }
  return response.json();
}

function formatDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-IN");
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Time unavailable";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });
}

function textCell(value) {
  const cell = document.createElement("td");
  cell.textContent = value == null ? "—" : String(value);
  return cell;
}

function addReservationToTable(reservations) {
  const parent = document.getElementById("reservation-table-parent");
  const empty = document.getElementById("no-reservation-banner");
  const table = document.getElementById("reservation-table");
  const items = Array.isArray(reservations) ? reservations : [];

  table.replaceChildren();
  if (items.length === 0) {
    parent.hidden = true;
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  parent.hidden = false;
  items.forEach((reservation) => {
    const row = document.createElement("tr");
    row.append(
      textCell(reservation.id),
      textCell(reservation.name),
      textCell(reservation.adventureName),
      textCell(reservation.person),
      textCell(formatDate(reservation.date)),
      textCell(new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(Number(reservation.price) || 0)),
      textCell(formatDateTime(reservation.time))
    );

    const actionCell = document.createElement("td");
    const link = document.createElement("a");
    link.className = "button button-outline";
    link.href = `../detail/?adventure=${encodeURIComponent(reservation.adventure)}`;
    link.textContent = "View adventure";
    actionCell.append(link);
    row.append(actionCell);
    table.append(row);
  });
}

async function init() {
  initSiteShell();
  try {
    const reservations = await fetchReservations();
    addReservationToTable(reservations);
  } catch (error) {
    console.error("Unable to load reservations:", error);
    document.getElementById("reservation-status").hidden = false;
  }
}

init();

export { fetchReservations, addReservationToTable };
