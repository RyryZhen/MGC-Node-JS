const express = require("express");
const authController = require("../controllers/authController");
const salesController = require("../controllers/salesController");
const { requireLogin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", (req, res) => {
  res.render("landing", {
    title: "Manaoag Garden Center",
  });
});

// AUTH
router.get("/login", authController.showLogin);
router.post("/login", authController.login);
router.get("/register", authController.showRegister);
router.post("/register", authController.register);
router.post("/logout", authController.logout);

// DASHBOARD
router.get("/dashboard", requireLogin, salesController.showDashboard);

// SALES
router.post("/sales", requireLogin, salesController.storeSale);

module.exports = router;
