const path = require("path");
const lowDb = require("lowdb");
const FileSync = require("lowdb/adapters/FileSync");

module.exports = lowDb(new FileSync(path.join(__dirname, "../data/db.json")));
