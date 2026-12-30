const express = require("express");
const { customAlphabet } = require("nanoid");
const db = require("../db");
const random_data = require("../data/random_data");
const randomInteger = require("../utils/random_integer");

const router = express.Router();

/*
[GET API] used in module 2 to fetch all adventures for a given city
The response is an [array] of adventures with each having the following structure :
{
    "id": "2447910730",
    "name": "Niaboytown",
    "costPerHead": 4003,
    "currency": "INR",
    "image": "https://images.pexels.com/photos/837745/pexels-photo-837745.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
    "duration": 6,
    "category": "Party"
 }
Data is sourced from "adventures" array in db.json file
*/
router.get("/adventures", (req, res) => {
  const data = db.get("adventures").value();
  let response = (data.find((item) => item.id == req.query.city) || [])
    .adventures;
  if (response) return res.json(response);
  else
    return res.status(400).send({
      message: `Adventure not found for ${req.query.city}!`,
    });
});

/*
[GET API] used in module 3 to fetch details for a given adventure
The response is an [array] of adventures with each having the following structure :
 {
    "id": "2447910730",
    "name": "Niaboytown",
    "subtitle": "This is a mind-blowing adventure!",
    "images": [
    "https://images.pexels.com/photos/66997/pexels-photo-66997.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
    "https://images.pexels.com/photos/837745/pexels-photo-837745.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
    "https://images.pexels.com/photos/1624438/pexels-photo-1624438.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
    ],
    "content": "Random content",
    "available": false,
    "reserved": true,
    "costPerHead": 4003
 }
Data is sourced from "adventures" array in db.json file
*/
router.get("/adventures/detail", (req, res) => {
  const data = db.get("detail").value();
  let response = data.find((item) => item.id == req.query.adventure);
  if (response) return res.json(response);
  else
    return res.status(400).send({
      message: `Adventure details not found for ${req.query.adventure}!`,
    });
});

/*
[POST] API used to insert a randomly generated adventure to a city
The input is of the format
{
    "city": "bangkok"
}
The response is a randomly generated adventure inserted to given city
{
    "success": true,
    "id": "3409781073",
    "name": "Mereceville",
    "costPerHead": 823,
    "currency": "INR",
    "image": "https://images.pexels.com/photos/837745/pexels-photo-837745.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
    "duration": 18,
    "category": "Cycling"
}
*/
router.post("/adventures/new", (req, res) => {
  let categories = ["Beaches", "Cycling", "Hillside", "Party"];
  let places = random_data.places;

  let images_collection = random_data.images;
  let images = [];
  for (var i = 0; i < 3; i++) {
    let index = randomInteger(0, 100);
    images.push(images_collection[index]);
  }

  const city = req.body.city;
  if (!db.get("adventures").find((item) => item.id == city).value()) {
    return res.status(400).send({ message: `City not found: ${city}` });
  }
  const nanoid = customAlphabet("1234567890", 10);
  const id = nanoid();
  const name = places[Math.floor(Math.random() * places.length)];
  const price = randomInteger(500, 5000);
  const adventureDetail = {
    id: id,
    name: name,
    subtitle: "This is a mind-blowing randomly generated adventure!",
    images: images,
    content:
      "A random paragraph can also be an excellent way for a writer to tackle writers' block. Writing block can often happen due to being stuck with a current project that the writer is trying to complete. By inserting a completely random paragraph from which to begin, it can take down some of the issues that may have been causing the writers' block in the first place. A random paragraph can also be an excellent way for a writer to tackle writers' block. Writing block can often happen due to being stuck with a current project that the writer is trying to complete. By inserting a completely random paragraph from which to begin, it can take down some of the issues that may have been causing the writers' block in the first place. A random paragraph can also be an excellent way for a writer to tackle writers' block. Writing block can often happen due to being stuck with a current project that the writer is trying to complete. By inserting a completely random paragraph from which to begin, it can take down some of the issues that may have been causing the writers' block in the first place. A random paragraph can also be an excellent way for a writer to tackle writers' block. Writing block can often happen due to being stuck with a current project that the writer is trying to complete.",
    available: true,
    reserved: false,
    costPerHead: price,
  };
  const adventuresData = {
    id: id,
    name: name,
    costPerHead: price,
    currency: "INR",
    image: images[Math.floor(Math.random() * images.length)],
    duration: randomInteger(1, 20),
    category: categories[Math.floor(Math.random() * categories.length)],
  };

  let detail = db.get("detail");
  detail.push(adventureDetail).write();

  let adventures = db
    .get("adventures")
    .find((item) => item.id == city)
    .get("adventures")
    .value();

  adventures.push(adventuresData);
  db.get("adventures")
    .find((item) => item.id == city)
    .assign({ adventures })
    .write();

  res.json({ success: true, ...adventuresData });
});


module.exports = router;
