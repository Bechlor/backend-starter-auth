import * as adminAuthService from "../../services/adminAuth.service.js";
import { DEFAULT_FILTER_PARAMS } from "../../globalVariables/variables.js";
import { ThrowError } from "../../errors/errorHandler.js";
import {
  compareHashedData,
  generate_jwt_token,
  generateOtp,
  hashPassword,
} from "../../helpers/authHelper.js";

export const loginController = async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    req.message = "Email and password required";
    req.httpStatus = 400;
    return next();
  }

  const normalizedEmail = email.trim().toLowerCase();
  const userDetails = await adminAuthService.findUser(
    {
      email: normalizedEmail,
      ...DEFAULT_FILTER_PARAMS,
    },
    "password _id role firstName lastName",
  );
  if (!userDetails) {
    ThrowError("Email address not found.");
  }

  const isValidPassword = await compareHashedData(
    password,
    userDetails.password,
  );
  if (!isValidPassword) {
    ThrowError("Invalid login credentials.");
  }

  const { _id, role, firstName, lastName } = userDetails;
  const loginToken = await generate_jwt_token(_id, role);

  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.data = { token: loginToken, firstName, lastName };
  req.count = 0;
  next();
};

export const forgotPasswordController = async (req, res, next) => {
  const { email } = req.body;

  const normalizedEmail = email.trim().toLowerCase();
  console.log(normalizedEmail,"asd")
  const userDetails = await adminAuthService.findUser(
    {
      email: normalizedEmail,
    },
    "_id role",
  );
  if (!userDetails) {
    return ThrowError("Invalid credentials.");
  }

  const { otp, hashedOtp } = await generateOtp();
  const otpExpiresIn = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  // Update user with OTP and token
  const updateUserDetails = await adminAuthService.updateUser(
    {
      email: normalizedEmail,
      ...DEFAULT_FILTER_PARAMS,
    },
    {
      otp: hashedOtp,
      otpExpiresIn,
    },
  );
  if (updateUserDetails.matchedCount === 0) {
    ThrowError(`Otp_Not_Send_Something_Went_Wrong`);
  }
  const { _id, role } = userDetails;

  const otpVerificationToken = await generate_jwt_token(_id, role);
  req.httpStatus = 200;
  req.statusCode = 1;
  req.data = { token: otpVerificationToken };
  req.message = "success";
  req.count = 0;
  next();
};

export const verifyOtpController = async (req, res, next) => {
  const { userId } = req.loggedInUser;
  const { otp } = req.body;
  if (!otp) {
    ThrowError(`please fill the otp`);
  }

  const userDetails = await adminAuthService.findById(
    userId,
    "otp otpExpiresIn role",
  );
  if (!userDetails) {
    ThrowError(`Something went wrong, Please try again`);
  }
  //compare otp
  const isValidOtp = await compareHashedData(otp, userDetails.otp);
  if (!isValidOtp) ThrowError(`invalid_Otp`);

  const currentTime = Date.now();
  if (currentTime > userDetails.otpExpiresIn) {
    ThrowError(`otp expired`);
  }

  await adminAuthService.findByIdAndUpdate(
    {
      _id: userId,
    },
    { isEmailVerified: 1, otpExpiresIn: null, otp: null },
  );

  const token = await generate_jwt_token(userId, userDetails.role);
  req.data = { token };
  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.count = 0;
  next();
};

export const resendOtpController = async (req, res, next) => {
  const { userId, role } = req.loggedInUser;

  const { otp, hashedOtp } = await generateOtp();
  const otpExpiresIn = new Date(Date.now() + 10 * 60 * 1000);

  const updateUserDetails = await adminAuthService.findByIdAndUpdate(userId, {
    otp: hashedOtp,
    otpExpiresIn,
  });
  if (updateUserDetails.matchedCount === 0) {
    ThrowError(`OTP resend failed`);
  }
  const token = await generate_jwt_token(userId, role);
  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.data = { token };
  req.count = 0;
  next();
};

export const resetPasswordController = async (req, res, next) => {
  const { userId, role } = req.loggedInUser;
  const { newPassword } = req.body;
  if (!newPassword) {
    ThrowError(`password is required`);
  }

  const userDetails = await adminAuthService.findById(userId);
  if (!userDetails) {
    ThrowError(`user not found`);
  }

  const hashedPassword = await hashPassword(newPassword);
  await adminAuthService.findByIdAndUpdate(userId, {
    password: hashedPassword,
  });

  const token = await generate_jwt_token(userId, role);
  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.data = { token };
  req.count = 0;
  next();
};

export const changePasswordController = async (req, res, next) => {
  const { userId } = req.loggedInUser;
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    ThrowError(`please Enter old or new password`);
  }

  const userDetails = await adminAuthService.findById(userId, "password");

  const isValidpassword = await compareHashedData(
    oldPassword,
    userDetails.password,
  );
  if (!isValidpassword) {
    ThrowError(`old password is incorrect. Please try with correct password`);
  }

  const hashedPassword = await hashPassword(newPassword);
  await adminAuthService.findByIdAndUpdate(userId, {
    password: hashedPassword,
  });

  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.count = 0;
  next();
};

export const logoutController = async (req, res, next) => {
  const { userId } = req.loggedInUser;

  const userDetails = await adminAuthService.findByIdAndUpdate(
    { _id: userId },
    { firebaseToken: "" },
  );

  if (userDetails.matchedCount === 0) {
    ThrowError(" User not found.");
  }
  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.count = 0;
  next();
};

export const getProfileController = async (req, res, next) => {
  const { userId } = req.loggedInUser;

  const userData = await adminAuthService.findById(
    userId,
    "firstName lastName email",
  );
  if (!userData) {
    ThrowError(`user not found`);
  }
  req.data = { userData };
  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.count = 0;
  next();
};

export const updateDeviceDetailsController = async (req, res, next) => {
  const { userId } = req.loggedInUser;
  const { deviceId, deviceType, firebaseToken, appVersion } = req.body;

  const update = await adminAuthService.findByIdAndUpdate(userId, {
    deviceId,
    deviceType,
    firebaseToken,
    appVersion,
  });

  if (update.matchedCount === 0) {
    ThrowError(`something went wrong-- update device details`);
  }

  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.count = 0;
  next();
};

export const accountDeleteController = async function (req, res, next) {
  const { userId } = req.loggedInUser;

  const userDetails = await adminAuthService.updateUser(
    { _id: userId, ...DEFAULT_FILTER_PARAMS },
    { isDeleted: 1 },
  );

  if (userDetails.matchedCount === 0) {
    ThrowError(`User not found`);
  }

  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.count = 0;
  next();
};
