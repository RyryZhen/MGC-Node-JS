const bcrypt = require("bcrypt");
const UserAccount = require("../models/UserAccount");

const showLogin = (req, res) => {
  if (req.session?.user) {
    return res.redirect("/dashboard");
  }

  return res.render("login", {
    title: "Staff Login",
    errors: {},
    formData: {},
  });
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    const trimmedUsername = typeof username === "string" ? username.trim() : "";

    if (!trimmedUsername || !password) {
      return res.status(400).render("login", {
        title: "Staff Login",
        errors: { general: { message: "Username and password are required." } },
        formData: { username: trimmedUsername },
      });
    }

    const user = await UserAccount.findOne({ username: trimmedUsername });

    if (!user) {
      return res.status(401).render("login", {
        title: "Staff Login",
        errors: { general: { message: "Invalid username or password." } },
        formData: { username: trimmedUsername },
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).render("login", {
        title: "Staff Login",
        errors: { general: { message: "Invalid username or password." } },
        formData: { username: trimmedUsername },
      });
    }

    req.session.user = {
      id: user._id,
      username: user.username,
      role: user.role,
    };

    return res.redirect("/dashboard");
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).render("login", {
      title: "Staff Login",
      errors: { general: { message: "Login error. Please try again." } },
      formData: { username: req.body?.username || "" },
    });
  }
};

const showRegister = (req, res) => {
  return res.render("register", {
    title: "Create Account - Manaoag Garden Center",
    errors: {},
    formData: {},
  });
};

const register = async (req, res) => {
  const { username, password, role } = req.body || {};
  const trimmedUsername = typeof username === "string" ? username.trim() : "";
  const selectedRole = role === "admin" ? "admin" : "staff";
  const errors = {};

  if (!trimmedUsername) {
    errors.username = { message: "Username is required." };
  } else if (trimmedUsername.length < 3) {
    errors.username = { message: "Username must be at least 3 characters." };
  }

  if (!password || password.length < 6) {
    errors.password = { message: "Password must be at least 6 characters." };
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).render("register", {
      title: "Create Account - Manaoag Garden Center",
      errors,
      formData: { username: trimmedUsername, role: selectedRole },
    });
  }

  try {
    const existingUser = await UserAccount.findOne({
      username: trimmedUsername,
    });
    if (existingUser) {
      return res.status(400).render("register", {
        title: "Create Account - Manaoag Garden Center",
        errors: { username: { message: "Username is already taken." } },
        formData: { username: trimmedUsername, role: selectedRole },
      });
    }

    const newUser = new UserAccount({
      username: trimmedUsername,
      password,
      role: selectedRole,
    });

    await newUser.save();

    req.session.user = {
      id: newUser._id,
      username: newUser.username,
      role: newUser.role,
    };

    return res.redirect("/dashboard");
  } catch (error) {
    console.error("Register error:", error);

    if (error.code === 11000) {
      errors.username = { message: "Username is already taken." };
    } else if (error.errors && typeof error.errors === "object") {
      Object.assign(errors, error.errors);
    } else {
      errors.general = { message: "Registration failed. Please try again." };
    }

    return res.status(400).render("register", {
      title: "Create Account - Manaoag Garden Center",
      errors,
      formData: { username: trimmedUsername, role: selectedRole },
    });
  }
};

const logout = (req, res) => {
  if (!req.session) {
    return res.redirect("/login");
  }

  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.redirect("/dashboard");
    }
    res.clearCookie("connect.sid");
    return res.redirect("/login");
  });
};

module.exports = {
  showLogin,
  login,
  showRegister,
  register,
  logout,
};
