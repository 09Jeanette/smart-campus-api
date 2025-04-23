
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    validate: [validator.isEmail, 'Please provide a valid email'],
  },
  password: {
    type: String,
    required: true,
    validate: {
      validator: function (value) {
        return strongPasswordRegex.test(value);
      },
      message:
        'Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character.',
    },
  },
  role: {
    type: String,
    enum: ['student', 'lecturer', 'admin'],
    default: 'student',
  },
});


// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function(password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);
