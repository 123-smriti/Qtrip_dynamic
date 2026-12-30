const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(require("./routes/cities"));
app.use(require("./routes/adventures"));
app.use(require("./routes/reservations"));

module.exports = app;
