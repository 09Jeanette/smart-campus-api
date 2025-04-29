const User = require("../models/User");
const generateToken = require("../utils/generateToken");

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
      } else {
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
