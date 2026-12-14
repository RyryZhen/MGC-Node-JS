const path = require("path");
const express = require("express");
const session = require("express-session");
const connectDB = require("./config/connection");

const app = express();
const PORT = process.env.PORT || 3000;
const indexRoutes = require("./routes/indexRoutes");

connectDB();
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Must be BEFORE routes
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: "mysupersecretkey",
    resave: false,
    saveUninitialized: true,
  }),
);

app.use("/", indexRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
