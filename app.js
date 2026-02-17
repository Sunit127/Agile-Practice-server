const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Registration endpoint
app.post("/api/register", (req, res) => {
  const data = req.body;
  console.log("🏍️  New Race Registration:");
  console.log(`   Name    : ${data.firstName} ${data.lastName}`);
  console.log(`   Email   : ${data.email}`);
  console.log(`   Category: ${data.category}`);
  console.log(`   Bike    : ${data.bikeModel} (${data.engineCC}cc)`);
  console.log(`   Race #  : ${data.raceNumber}`);
  res.json({ success: true, message: "Registration confirmed! 🏁" });
});

app.listen(PORT, () => {
  console.log(`🏁 MOTO RUSH Server → http://localhost:${PORT}`);
});