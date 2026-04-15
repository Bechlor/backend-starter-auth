import crypto from "crypto";
import { ThrowError } from "../errors/errorHandler.js";
const algorithm = "aes-256-cbc";
const secretKey = process.env.SECRET_KEY_ENCRYPT;

// Validate the secret key
if (!secretKey) {
  ThrowError(`SECRET_KEY_ENCRYPT environment variable is not set.`, 400);
}

const keyBuffer = Buffer.from(secretKey.trim(), "hex");

if (keyBuffer.length !== 32) {
  ThrowError(
    `SECRET_KEY_ENCRYPT must be a 64-character hex string (32 bytes).`,
    400
  );
}

// Encryption Function
export const encrypt = (text) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, keyBuffer, iv);
  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final(),
  ]);
  return `${iv.toString("hex")}.${encrypted.toString("hex")}`;
};
