import { extractJwtTokenData } from "../helpers/authHelper.js";
import userModel from "../models/userModel.js";
import adminModel from "../models/adminAuth.js";
import { tryCatchHandler } from "./tryCatchWrapper.js";
import {convertToObjectId} from "../helpers/authHelper.js"
import { ThrowError } from "../errors/errorHandler.js";

//--verify the incoming jwt token--//  USER
export const authenticateMiddleware = tryCatchHandler(async function (req, res, next) {
  const tokenData = extractJwtTokenData(req);

  const userId = tokenData?._id;
  if (!tokenData) ThrowError(`Access denied, token not found headers`);

  //fetch incoming user details
  const userDetails = await userModel.findById(userId, "isDeleted");
  if (!userDetails) ThrowError(`Invalid jwt token`);

  //if user is deleted
  if (userDetails.isDeleted === 1) ThrowError(`Account deleted`, 403);
  req.loggedInUser = {
    userId: await convertToObjectId(tokenData?._id),
    role: tokenData?.role,
  };
  next();
});

//--verify the incoming jwt token--//  ADMIN
export const authenticateAdminMiddleware = tryCatchHandler(async function (req, res, next) {
  const tokenData = extractJwtTokenData(req);
  const userId = tokenData?._id;
  if (!tokenData) ThrowError(`Access denied, token not found headers`);

  
  //fetch incoming user details
  const userDetails = await adminModel.findById(userId, "isDeleted");
  if (!userDetails) ThrowError(`Invalid jwt token`);

  //if user is deleted
  if (userDetails.isDeleted === 1) ThrowError(`Account deleted`, 403);
  req.loggedInUser = {
    userId: await convertToObjectId(tokenData?._id),
    role: tokenData?.role,
  };
  next();
});

// Verify JWT token if present; otherwise, treat as null. --//  USER
export const optionalAuthenticateMiddleware = tryCatchHandler(
  async function (req, res, next) {
    try {
      const tokenData = extractJwtTokenData(req);

      if (!tokenData) {
        req.loggedInUser = { userId: null, role: null };
        return next();
      }

      // Fetch user details
      const userDetails = await userModel.findById(tokenData._id, "isDeleted");
      if (!userDetails || userDetails.isDeleted === 1) {
        // Invalid or deleted user → null
        req.loggedInUser = { userId: null, role: null };
        return next();
      }

      // Valid user → attach to request
      req.loggedInUser = {
        userId: await convertToObjectId(tokenData._id),
        role: tokenData?.role || null,
      };
    } catch (error) {
      // Any error (invalid token, DB error) → null user
      req.loggedInUser = { userId: null, role: null };
    }

    next();
  },
);
