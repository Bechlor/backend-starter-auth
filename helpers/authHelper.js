import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import { ObjectId } from "mongodb";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { ThrowError } from "../errors/errorHandler.js";

const SECRET_JWT = process.env.SECRET_JWT;

//--hash password--//
export const hashPassword = async (password) => {
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  return hashedPassword;
};

//--generate otp--//
export const generateOtp = async () => {
  // const otp = Math.floor(10000 + Math.random() * 90000); // Generates a random number between 10000 and 99999
  const otp = 123456; // static otp
  const saltRounds = 12;
  const hashedOtp = await bcrypt.hash(otp.toString(), saltRounds);
  return { otp, hashedOtp };
};

//--compare hashed data--//
export const compareHashedData = async (data, hashData) => {
  return await bcrypt.compare(data?.toString(), hashData);
};

//--generate jwt token--//
export const generate_jwt_token = async(userId, role) => {
  return  jwt.sign(
    {
      _id: userId,
      role,
      id: uuidv4(),
    },
    SECRET_JWT,
    {
      expiresIn: "30d",
    }
  );
};

//--extract jwt token data--//
export const extractJwtTokenData = (req) => {
  const authorizationHeader = req.headers?.["authtoken"];
  if (!authorizationHeader) {
    return false;
  }
  const token = authorizationHeader?.split?.(" ")?.[1] || req.headers.authtoken;
  const decoded = jwt.verify(token, SECRET_JWT);
  return { ...decoded, token };
};

export const convertToObjectId = async (id) => {
  if (!id) {
    ThrowError(`_id is required`);
  }
  if (id instanceof mongoose.Types.ObjectId) {
    return id;
  } else {
    return ObjectId.createFromHexString(id);
  }
};
