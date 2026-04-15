import { encrypt } from "../../utils/crypto.util.js";

const awsCredentials = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  bucketName: process.env.AWS_BUCKET_NAME,
  awsRegion: process.env.AWS_REGION,
};

export const getAwsCredentials = async (req, res, next) => {
  if (!awsCredentials.accessKeyId || !awsCredentials.secretAccessKey) {
    req.statusCode = 400;
    req.message = "Missing AWS credentials.";
    next();
  }
  const credentialsString = JSON.stringify(awsCredentials);
  const encryptedData = encrypt(credentialsString); // Encrypt the full JSON string
  req.data = { encryptedData };
  req.httpStatus = 200;
  req.statusCode = 1;
  req.message = "success";
  req.count = 0;
  next();
};
