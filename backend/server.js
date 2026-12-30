const app = require("./src/app");

const PORT = process.env.PORT || 8082;

app.listen(PORT, () => {
  console.log(`Backend is running on port ${PORT}`);
});
