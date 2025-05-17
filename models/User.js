const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  surname: {
    type: String,
    required: true,
    trim: true,
  },
  studentNumber: {
    type: String,
    unique: true,
    sparse: true,
  },
  staffNumber: {
    type: String,
    unique: true,
    sparse: true,
  },
  email: {
    type: String,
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
  modulesTeaching: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    }
  ],
  modulesRegistered: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    }
  ],
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
  }  
});

// Hash password & generate email before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  this.password = await bcrypt.hash(this.password, 10);

  // Generate email only if it's not already set
  if (!this.email) {
    if (this.role === 'student' && this.studentNumber) {
      this.email = `${this.studentNumber.toLowerCase()}@tut4life.ac.za`;
    } else if (this.role === 'lecturer' && this.name && this.surname) {
      const initial = this.name[0].toLowerCase();
      const surname = this.surname.toLowerCase();
      this.email = `${initial}.${surname}@tut.ac.za`;
    }
  }

  next();
});

userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);
