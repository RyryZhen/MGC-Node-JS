const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.render("landing", {
    title: "StockFlow | Inventory Management System",
  });
});

// Temporary placeholder route for the login button
router.get("/login", (req, res) => {
  res.send('<h2>Login page coming in Step 2!</h2><a href="/">Back to Home</a>');
});

module.exports = router;
