const User = require("../models/User");
const generateToken = require("../utils/generateToken");

exports.register = async (req, res) => {
  const { username, password, role } = req.body;

  try {
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({ username, password, role });

    res.status(201).json({
      status: "succeeded",
      _id: user._id,
      username: user.username,
      role: user.role,
      token: generateToken(user),
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res
        .status(400)
        .json({ status: "failed", message: errors.join(", ") });
    }

    console.error(err);
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};

exports.login = async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user || !(await user.comparePassword(password))) {
    return res
      .status(400)
      .json({ status: "failed", message: "Invalid credentials" });
  }

  res.json({
    status: "succeeded",
    _id: user._id,
    username: user.username,
    role: user.role,
    token: generateToken(user),
  });
};
