// models/Plant.js
const mongoose = require("mongoose");

const PlantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Plant name is required."],
      trim: true,
      minlength: [2, "Plant name must be at least 2 characters."],
      maxlength: [100, "Plant name cannot exceed 100 characters."],
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required."],
      min: [0, "Price cannot be negative."],
    },
    stock: {
      type: Number,
      required: [true, "Stock quantity is required."],
      min: [0, "Stock cannot be negative."],
      default: 0,
    },
    image: {
      type: String,
      default: "default-plant.jpg",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Plant", PlantSchema);
