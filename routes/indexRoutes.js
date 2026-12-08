const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.render("landing", {
    title: "Manaoag Garden Center",
  });
});

router.get("/login", (req, res) => {
  res.send('<h2>Login page coming soon!</h2><a href="/">Back to Home</a>');
});

module.exports = router;
