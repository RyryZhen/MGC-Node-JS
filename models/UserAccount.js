const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const UserAccountSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required."],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters."],
      maxlength: [40, "Username cannot exceed 40 characters."],
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: [6, "Password must be at least 6 characters."],
    },
    role: {
      type: String,
      enum: {
        values: ["staff", "admin"],
        message: "Role must be either staff or admin.",
      },
      default: "staff",
    },
  },
  {
    timestamps: true,
  },
);

UserAccountSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model("UserAccount", UserAccountSchema);
