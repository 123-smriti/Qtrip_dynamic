const express = require("express");
const { customAlphabet } = require("nanoid");
const dayjs = require("dayjs");
const utc = require("dayjs/plugin/utc");
const timezone = require("dayjs/plugin/timezone");
const db = require("../db");

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault("Asia/Kolkata");

const router = express.Router();

/*
[GET] API used in module 3 to make a new reservation
Expects serialized form data in the format name=Roy&date=2020-10-08&person=2&adventure=8318638903
If the reservation is successful, it flips the "available" key to "false" and "reserved" key to "true" for the given adventure
*/
router.post("/reservations/new", (req, res) => {
  const reservation = req.body;
  if (!reservation || typeof reservation !== "object" || Array.isArray(reservation)) {
    return res.status(400).send({
      message: `Invalid data received`,
    });
  }

  const name = typeof reservation.name === "string" ? reservation.name.trim() : "";
  const personCount = Number(reservation.person);
  if (!name || name.length > 80 ||
    typeof reservation.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(reservation.date) ||
    !Number.isInteger(personCount) || personCount < 1 || personCount > 10 ||
    !reservation.adventure) {
    return res.status(400).send({
      message: "Enter a name, a valid future date, and between 1 and 10 travellers.",
    });
  }

  const instance = db.get("detail").value();
  const adventure = instance.find((item) => String(item.id) === String(reservation.adventure));
  if (!adventure) {
    return res.status(404).send({
      message: "This experience could not be found.",
    });
  }
  if (adventure.available !== true || adventure.reserved === true) {
    return res.status(409).send({
      message: "This experience is no longer available.",
    });
  }

  const nanoid = customAlphabet("1234567890abcdef", 16);
  const reqDate = dayjs.tz(reservation.date, "Asia/Kolkata");
  const currentDate = dayjs().tz("Asia/Kolkata").startOf("day");
  if (!reqDate.isValid() || reqDate.format("YYYY-MM-DD") !== reservation.date ||
    !reqDate.isAfter(currentDate)) {
    return res.status(400).send({
      message: "Choose a booking date from tomorrow onwards.",
    });
  }

  db.get("detail")
    .find((item) => String(item.id) === String(reservation.adventure))
    .assign({ reserved: true, available: false })
    .write();

  const normalizedName = name
      .trim()
      .toLowerCase()
      .split(" ")
      .map((i, j) => i.charAt(0).toUpperCase() + i.slice(1))
      .join(" ");
  db.get("reservations")
    .push({
      name: normalizedName,
      date: reservation.date,
      person: String(personCount),
      adventure: adventure.id,
      adventureName: adventure.name,
      price: personCount * adventure.costPerHead,
      id: nanoid(),
      time: new Date().toString(),
    })
    .write();
  return res.json({ success: true });
});

/*
[POST] API used in reservations.html page to fetch all reservations
The response is an [array] of reservations with each having the following structure :
{
    "name": "Rahul",
    "date": "2020-10-26",
    "person": "02",
    "adventure": "2447910730",
    "adventureName": "Niaboytown",
    "price": 8006,
    "id": "34b2076696d4e51a",
    "time": "Sun Oct 25 2020 19:32:12 GMT+0530 (India Standard Time)"
}
Data is sourced from "reservations" array in db.json file
*/
router.get("/reservations", (req, res) => {
  const data = db.get("reservations").value();
  if (data) return res.json(data);
});


module.exports = router;
