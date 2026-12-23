import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { CURRENCIES, THEMES } from '../constants/enums.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    currency: {
      type: String,
      enum: CURRENCIES,
      default: 'INR',
    },
    monthlyBudget: {
      type: Number,
      min: 0,
      default: 0,
    },
    theme: {
      type: String,
      enum: THEMES,
      default: 'light',
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    currency: this.currency,
    monthlyBudget: this.monthlyBudget,
    theme: this.theme,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
