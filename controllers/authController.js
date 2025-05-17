const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  const {
    name,
    surname,
    password,
    role = 'student',
    studentNumber,
    staffNumber,
  } = req.body;

  try {
    let email;

    if (role === 'student' && studentNumber) {
      email = `${studentNumber.toLowerCase()}@tut4life.ac.za`;
    } else if (role === 'lecturer' && staffNumber) {
      email = `${name[0].toLowerCase()}.${surname.toLowerCase()}@tut.ac.za`;
      } else{
        // If no staffNumber, use a generic admin email format
        email = `${name[0].toLowerCase()}.${surname.toLowerCase()}@admin.tut.ac.za`;
      }
    

    // Check if a user with the same identifier already exists
    const queryConditions = [];

    if (studentNumber) queryConditions.push({ studentNumber });
    if (staffNumber) queryConditions.push({ staffNumber });
    if (email) queryConditions.push({ email });
    
    const existing = await User.findOne({ $or: queryConditions });

    if (existing) {
      return res.status(400).json({ status:"failed",message: "User already exists" });
    }

    const user = new User({
      name,
      surname,
      password,
      role,
      studentNumber: role === 'student' ? studentNumber : undefined,
      staffNumber: role === 'lecturer' || role === 'admin' ? staffNumber : undefined,
      email, // Use the generated email for the user
    });

    await user.save(); // Ensure pre-save middleware runs (sets email, hashes password)

    res.status(201).json({
      status: "succeeded",
      _id: user._id,
      name: user.name,
      surname: user.surname,
      email: user.email, // Email is now available for all users
      role: user.role,
      token: generateToken(user),
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ status: "failed", message: errors.join(", ") });
    }

    console.error(err);
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};


exports.login = async (req, res) => {
  const { username, password } = req.body; // username = studentNumber / staffNumber / email

  const user = await User.findOne({
    $or: [
      { studentNumber: username },
      { staffNumber: username },
      { email: username },
    ],
  });

  if (!user || !(await user.comparePassword(password))) {
    return res
      .status(400)
      .json({ status: "failed", message: "Invalid credentials" });
  }

  res.json({
    status: "succeeded",
    _id: user._id,
    name: user.name,
    surname: user.surname,
    email: user.email,
    role: user.role,
    token: generateToken(user),
  });
};


exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({ status: "failed", message: "User not found" });
    }

    res.json({ status: "succeeded", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};



exports.verifyToken = (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });

  const token = authHeader.split(' ')[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid or expired token' });

    return res.status(200).json({ success: true, user: decoded });
  });
};


exports.getAllAccounts = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({ status: "succeeded", users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};

exports.getOwnAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ status: "failed", message: "User not found" });
    res.json({ status: "succeeded", user });
  } catch (err) {
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};

exports.editAccount = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;



  try {
    const updatedUser = await User.findByIdAndUpdate(id, updates, { new: true }).select('-password');
    if (!updatedUser) return res.status(404).json({ status: "failed", message: "User not found" });
    res.json({ status: "succeeded", user: updatedUser });
  } catch (err) {
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};

exports.deleteAccount = async (req, res) => {
  const { id } = req.params;

  
  try {
    await User.findByIdAndDelete(id);
    res.json({ status: "succeeded", message: "Account deleted" });
  } catch (err) {
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};

// Activate or deactivate account (admin or user self)
exports.setAccountStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['active', 'inactive'].includes(status)) {
    return res.status(400).json({ status: "failed", message: "Invalid status value" });
  }



  try {
    const user = await User.findByIdAndUpdate(id, { status }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ status: "failed", message: "User not found" });

    res.json({ status: "succeeded", message: `Account ${status}`, user });
  } catch (err) {
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};

