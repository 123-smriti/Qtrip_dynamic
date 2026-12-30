/*
Helper function to generate a random integer between two limits
*/
function randomInteger(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

module.exports = randomInteger;
