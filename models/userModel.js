import mongoose from "mongoose";
import {
  USER_ROLE_TYPE,
  VALID_GENDER,
  VALID_STATUS,
} from "../globalVariables/variables.js";

const UserSchema = new mongoose.Schema(
  {
    profilePic: {
      type: String,
      default: null,
    },
    firstName: {
      type: String,
      default: "",
    },
    lastName: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      lowerCase: true,
    },
    password: {
      type: String,
    },
    phone: {
      type: String,
    },
    countryCode: {
      type: String,
    },
    role: {
      type: Number,
      enum: USER_ROLE_TYPE,
    },
    gender: {
      type: Number,
      enum: VALID_GENDER,
    },
    address: {
      type: String,
    },
    postalCode: {
      type: String,
    },
    otp: {
      type: String,
      default: null,
    },
    otpExpiresIn: {
      type: Date,
      default: null,
    },
    isEmailVerified: {
      type: Number,
      enum: VALID_STATUS,
      default: 0,
    },
    isDeleted: {
      type: Number,
      default: 0,
      enum: VALID_STATUS,
    },
    notifyMe: { type: Boolean, default: true }, // to avoid the pushNotification or handle
    deviceId: { type: String, default: null },
    deviceType: { type: String, default: null },
    firebaseToken: { type: String, default: null },
    appVersion: { type: String, default: null },
    isActive: {
      type: Number,
      default: 1,
      enum: VALID_STATUS,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("user", UserSchema);
export default User;
