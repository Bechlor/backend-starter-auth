import mongoose from "mongoose";
import { VALID_STATUS } from "../globalVariables/variables.js";

const adminSchema = new mongoose.Schema(
  {
    role: {
      type: Number,
      default: 3,
    },
    firstName: {
      type: String,
      default: null,
    },
    lastName: {
      type: String,
      default: null,
    },
    email: {
      type: String,
      lowerCase: true,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
    },
    countryCode: {
      type: String,
    },
    permissions: [
      {
        module: {
          type: String,
          default: "",
        },
        path: {
          type: String,
          default: "",
        },
        access: {
          type: Boolean,
          default: false,
        },
        add: {
          type: Boolean,
          default: false,
        },
        edit: {
          type: Boolean,
          default: false,
        },
        delete: {
          type: Boolean,
          default: false,
        },
      },
    ],
    profilePic: {
      type: String,
      default: null,
    },
    isActive: {
      type: Number,
      enum: VALID_STATUS,
      default: 1,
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
      enum: VALID_STATUS,
      default: 0,
    },
    deviceId: { type: String, default: null },
    deviceType: { type: String, default: null },
    firebaseToken: { type: String, default: null },
    appVersion: { type: String, default: null },
  },
  {
    timestamps: true,
  },
);

const admin = mongoose.model("admin", adminSchema);
export default admin;
