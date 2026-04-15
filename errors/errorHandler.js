import mongoose from "mongoose";
import axios from "axios";
import Joi from "joi";

import ValidationError from "../errors/validationError.js";
import { globalErrorHandler } from "../middlewares/globalErrorHandler.js";

//--global error handler function--//
const errorHandler = async function (error, req, res, next) {
  //error object for global error handler
  let errorObject = {
    httpStatus: 400,
    data: {},
    status: 0,
    count: 0,
    message: error.message,
  };

  if (error instanceof mongoose.Error.ValidationError) {
    next(new ValidationError(error.message));
    return;
  } else if (error.code == 11000) {
    if (error.keyPattern.email === 1) {
      errorObject.message = "Email already exists";
    } else if (
      error?.keyPattern?.userId === 1 &&
      error?.keyPattern?.locationName === 1
    ) {
      errorObject.message = "location_name_already_exists";
    } else if (
      error?.keyPattern?.shiftId === 1 &&
      error?.keyPattern?.attendanceId === 1
    ) {
      errorObject.message = "feedback_already_given";
    } else if (error?.keyPattern?.shiftId === 1) {
      errorObject.message = "shift_already_applied";
    } else if (error?.keyPattern?.shiftPreference === 1) {
      errorObject.message = "duplicate_shift_pref";
    } else {
      next(new ValidationError(error.message));
      return;
    }
  } else if (error instanceof axios.AxiosError) {
    errorObject.httpStatus = error.status;
    errorObject.message = "axios_error";
    errorObject.data = error.response.data;
  } else if (error instanceof Joi.ValidationError) {
    const errorMessage = error.details[0].message
      .replace(/^"|"$/g, "")
      .replace(/\"/g, "");
    errorObject.message = errorMessage;
  } else if (error.message.includes("wrong final block length")) {
    errorObject.message = "Invalid_final_block_length";
  } else if (error.message === "jwt expired") {
    const requestPath = req.path;
    if (requestPath === "/verify/otp") {
      errorObject.message = "otp_expired";
    } else {
      errorObject.message = errorObject.message;
    }
  } else {
    next(error);
    return;
  }
  await globalErrorHandler(errorObject, req, res, next);
};

//--throw error function--//
const ThrowError = function (error, httpStatus, errorData, count, status) {
  throw new ValidationError(error, httpStatus, errorData, count, status);
};

export { errorHandler, ThrowError };
