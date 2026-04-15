import express from "express";
import { tryCatchHandler } from "../../middlewares/tryCatchWrapper.js";
import { send_Response } from "../../middlewares/httpResponse.js";
import * as commomController from "../../controllers/users/common.controller.js";

const router = express.Router();

router.get(
  "/aws-credentials",
  tryCatchHandler(commomController.getAwsCredentials),
  send_Response
);

export default router;