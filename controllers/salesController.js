const Plant = require("../models/Plant");
const Sale = require("../models/Sale");

const LOW_STOCK_THRESHOLD = 5;

exports.showDashboard = async (req, res) => {
  try {
    const [plants, lowStock] = await Promise.all([
      Plant.find().sort({ name: 1 }),
      Plant.find({ stock: { $lte: LOW_STOCK_THRESHOLD } }).sort({ stock: 1 }),
    ]);

    return res.render("staff/dashboard", {
      title: "Staff Dashboard - LeafSync",
      user: req.session.user,
      plants,
      lowStock,
      errors: {},
      formData: {},
      successMessage: null,
    });
  } catch (err) {
    console.error("Dashboard load error:", err);
    return res.status(500).render("staff/dashboard", {
      title: "Staff Dashboard - LeafSync",
      user: req.session.user || null,
      plants: [],
      lowStock: [],
      errors: { general: { message: "Failed to load dashboard data." } },
      formData: {},
      successMessage: null,
    });
  }
};

exports.storeSale = async (req, res) => {
  const { plant_id, quantity } = req.body || {};
  const parsedQty = Number(quantity);
  const errors = {};

  if (!plant_id) {
    errors.plant_id = { message: "Please select a plant." };
  }
  if (!Number.isInteger(parsedQty) || parsedQty < 1) {
    errors.quantity = { message: "Quantity must be at least 1." };
  }

  const renderWithState = async (
    statusCode,
    extraErrors,
    successMessage = null,
  ) => {
    const [plants, lowStock] = await Promise.all([
      Plant.find().sort({ name: 1 }),
      Plant.find({ stock: { $lte: LOW_STOCK_THRESHOLD } }).sort({ stock: 1 }),
    ]);

    return res.status(statusCode).render("staff/dashboard", {
      title: "Staff Dashboard - LeafSync",
      user: req.session.user || null,
      plants,
      lowStock,
      errors: { ...errors, ...extraErrors },
      formData: { plant_id, quantity },
      successMessage,
    });
  };

  if (Object.keys(errors).length > 0) {
    return renderWithState(400, {});
  }

  try {
    const plant = await Plant.findById(plant_id);
    if (!plant) {
      return renderWithState(404, {
        plant_id: { message: "Selected plant was not found." },
      });
    }

    if (plant.stock < parsedQty) {
      return renderWithState(400, {
        quantity: { message: `Insufficient stock. Only ${plant.stock} left.` },
      });
    }

    plant.stock -= parsedQty;
    await plant.save();

    const sale = new Sale({
      plant: plant._id,
      quantity: parsedQty,
      unitPrice: plant.price,
      totalAmount: Number((plant.price * parsedQty).toFixed(2)),
      soldBy: req.session.user?.id || undefined,
    });
    await sale.save();

    return renderWithState(201, {}, "Transaction completed and stock updated.");
  } catch (err) {
    console.error("Sales store error:", err);
    return renderWithState(400, {
      general: { message: err.message || "Could not complete transaction." },
    });
  }
};
