import * as userAuthService from "../../services/userAuth.service.js";
import { DEFAULT_FILTER_PARAMS } from "../../globalVariables/variables.js";
import { ThrowError } from "../../errors/errorHandler.js";
import {
  compareHashedData,
  generate_jwt_token,
  generateOtp,
  hashPassword,
} from "../../helpers/authHelper.js";

export const registerController = async (req, res, next) => {
  const email = req.body.email?.toLowerCase().trim();
  const phone = req.body.phone?.trim();

  req.body.email = email;
  req.body.phone = phone;
  // Check if user already exists (by email or phone)
  const userDetails = await userAuthService.checkUserExists({
    ...DEFAULT_FILTER_PARAMS,
    $or: [{ email: email }, { phone: phone }],
  });
  if (userDetails) {
    // Optional: More specific error
    if (userDetails.email === email) {
      ThrowError("User already exists with this email.");
    } else if (userDetails.phone === phone) {
      ThrowError("User already exists with this phone number.");
    } else {
      ThrowError("User already exists.");
    }
  }
  // Hash the password
  req.body.password = await hashPassword(req.body.password);
  // // generate otp
  const { otp, hashedOtp } = await generateOtp();
  req.body.otp = hashedOtp;
  req.body.otpExpiresIn = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

  //insert user in db
  const newUser = await userAuthService.insertUser(req.body);
  const { _id, role, firstName, lastName } = newUser;

  const token = await generate_jwt_token(_id, role);
  req.data = { token, firstName, lastName };
  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "OTP sent successfully";
  req.count = 0;
  next();
};

export const loginController = async (req, res, next) => {
  try {
    let { email, password, countryCode, phone } = req.body;

    // EMAIL LOGIN
    if (email && password) {
      const normalizedEmail = email.trim().toLowerCase();

      const userDetails = await userAuthService.findUser(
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

      return next();
    }

    // MOBILE LOGIN
    if (countryCode && phone) {
      const userDetails = await userAuthService.findUser(
        {
          countryCode,
          phone,
          ...DEFAULT_FILTER_PARAMS,
        },
        "_id role firstName lastName",
      );

      if (!userDetails) {
        ThrowError("Phone number not found.");
      }

      const { otp, hashedOtp } = await generateOtp();
      await userAuthService.updateUser(
        { _id: userDetails._id },
        {
          otp: hashedOtp,
          otpExpiresIn: new Date(Date.now() + 2 * 60 * 1000), // 2 min
        },
      );

      const loginToken = await generate_jwt_token(userDetails._id, userDetails.role);

      req.httpStatus = 200;
      req.statusCode = 1;
      req.message = "OTP sent successfully";
      req.data = { userId: userDetails._id,token:loginToken };
      req.count = 0;

      return next();
    }

    ThrowError("Provide Email+Password OR CountryCode+Phone");
  } catch (error) {
    next(error);
  }
};

export const forgotPasswordController = async (req, res, next) => {
  const { email } = req.body;

  const normalizedEmail = email.trim().toLowerCase();
  const userDetails = await userAuthService.findUser(
    {
      email: normalizedEmail,
      ...DEFAULT_FILTER_PARAMS,
    },
    "_id role",
  );
  if (!userDetails) {
    return ThrowError("Invalid credentials.");
  }

  const { otp, hashedOtp } = await generateOtp();
  const otpExpiresIn = new Date(Date.now() + 10 * 60 * 1000); // 2 minutes
  // Update user with OTP and token
  const updateUserDetails = await userAuthService.updateUser(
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
  console.log("yes", userId);
  if (!otp) {
    ThrowError(`please fill the otp`);
  }

  const userDetails = await userAuthService.findById(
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

  await userAuthService.findByIdAndUpdate(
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

  const updateUserDetails = await userAuthService.findByIdAndUpdate(userId, {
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

  const userDetails = await userAuthService.findById(userId);
  if (!userDetails) {
    ThrowError(`user not found`);
  }

  const hashedPassword = await hashPassword(newPassword);
  await userAuthService.findByIdAndUpdate(userId, {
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

  const userDetails = await userAuthService.findById(userId, "password");
  const isValidpassword = await compareHashedData(
    oldPassword,
    userDetails.password,
  );
  if (!isValidpassword) {
    ThrowError(`old password is incorrect. Please try with correct password`);
  }

  const hashedPassword = await hashPassword(newPassword);
  await userAuthService.findByIdAndUpdate(userId, {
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

  const userDetails = await userAuthService.findByIdAndUpdate(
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

  const userData = await userAuthService.findById(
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

  const update = await userAuthService.findByIdAndUpdate(userId, {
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

  const userDetails = await userAuthService.updateUser(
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
