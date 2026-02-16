const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// In-memory database
let registrations = [];
let nextId = 1;

// Root route - serve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// CREATE - Register new racer
app.post("/api/register", (req, res) => {
  try {
    const newRegistration = {
      id: nextId++,
      ...req.body,
      registeredAt: new Date().toISOString()
    };
    registrations.push(newRegistration);
    res.status(201).json({
      success: true,
      message: "Registration successful!",
      data: newRegistration
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message
    });
  }
});

// READ - Get all registrations
app.get("/api/registrations", (req, res) => {
  res.json({
    success: true,
    count: registrations.length,
    data: registrations
  });
});

// READ - Get single registration by ID
app.get("/api/registrations/:id", (req, res) => {
  const registration = registrations.find(r => r.id === parseInt(req.params.id));
  
  if (!registration) {
    return res.status(404).json({
      success: false,
      message: "Registration not found"
    });
  }
  
  res.json({
    success: true,
    data: registration
  });
});

// UPDATE - Update registration
app.put("/api/registrations/:id", (req, res) => {
  const index = registrations.findIndex(r => r.id === parseInt(req.params.id));
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Registration not found"
    });
  }
  
  registrations[index] = {
    ...registrations[index],
    ...req.body,
    id: registrations[index].id,
    updatedAt: new Date().toISOString()
  };
  
  res.json({
    success: true,
    message: "Registration updated successfully",
    data: registrations[index]
  });
});

// DELETE - Delete registration
app.delete("/api/registrations/:id", (req, res) => {
  const index = registrations.findIndex(r => r.id === parseInt(req.params.id));
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Registration not found"
    });
  }
  
  const deleted = registrations.splice(index, 1);
  
  res.json({
    success: true,
    message: "Registration deleted successfully",
    data: deleted[0]
  });
});

// SEARCH - Search registrations
app.get("/api/search", (req, res) => {
  const { query } = req.query;
  
  if (!query) {
    return res.json({
      success: true,
      data: registrations
    });
  }
  
  const results = registrations.filter(r => 
    r.firstName.toLowerCase().includes(query.toLowerCase()) ||
    r.lastName.toLowerCase().includes(query.toLowerCase()) ||
    r.email.toLowerCase().includes(query.toLowerCase())
  );
  
  res.json({
    success: true,
    count: results.length,
    data: results
  });
});

// Handle 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.listen(PORT, () => {
  console.log(`🏍️  Server running at http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api/`);
  console.log(`💡 Open http://localhost:${PORT} in your browser`);
});