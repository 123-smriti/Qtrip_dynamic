const express = require("express");
const db = require("../db");

const router = express.Router();

/*
[GET API] used in module 1 to fetch data for all cities
The response is an [array] of cities with each having the following structure :
{
    "id": "<city-id>",
    "city": "<city-name>",
    "description": "<random-string>",
    "image": "<image-url>"
}
Data is sourced from "cities" array in db.json file
*/
router.get("/cities", (req, res) => {
  const data = db.get("cities").value();
  return res.json(data);
});


module.exports = router;
