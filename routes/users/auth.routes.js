import express from "express";

const router = express.Router();

import { tryCatchHandler } from "../../middlewares/tryCatchWrapper.js";
import { send_Response } from "../../middlewares/httpResponse.js";
import { authenticateMiddleware } from "../../middlewares/authenticateToken.js";

// Here Import all User Auth Controllers
import * as userAuthController from "../../controllers/users/auth.controller.js";

router.post(
  "/signup",
  tryCatchHandler(userAuthController.registerController),
  send_Response
);

router.post(
  "/login",
  tryCatchHandler(userAuthController.loginController),
  send_Response
);

router.post(
  "/forgot-password",
  tryCatchHandler(userAuthController.forgotPasswordController),
  send_Response
);

router.post(
  "/verify-otp",
  authenticateMiddleware,
  tryCatchHandler(userAuthController.verifyOtpController),
  send_Response
);

router.put(
  "/resend-otp",
  authenticateMiddleware,
  tryCatchHandler(userAuthController.resendOtpController),
  send_Response
);

router.put(
  "/reset-password",
  authenticateMiddleware,
  tryCatchHandler(userAuthController.resetPasswordController),
  send_Response
);

router.put(
  "/change-password",
  authenticateMiddleware,
  tryCatchHandler(userAuthController.changePasswordController),
  send_Response
);

router.post(
  "/logout",
  authenticateMiddleware,
  tryCatchHandler(userAuthController.logoutController),
  send_Response
);

router.get(
  "/profile",
  authenticateMiddleware,
  tryCatchHandler(userAuthController.getProfileController),
  send_Response
);

router.put(
  "/update-device-details",
  authenticateMiddleware,
  tryCatchHandler(userAuthController.updateDeviceDetailsController),
  send_Response
);

router.delete(
  "/account-delete",
  authenticateMiddleware,
  tryCatchHandler(userAuthController.accountDeleteController),
  send_Response
);

export default router;
