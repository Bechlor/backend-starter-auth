import express from "express";

const router = express.Router();

import { tryCatchHandler } from "../../middlewares/tryCatchWrapper.js";
import { send_Response } from "../../middlewares/httpResponse.js";
import { authenticateAdminMiddleware } from "../../middlewares/authenticateToken.js";

// Here Import all User Auth Controllers
import * as adminAuthController from "../../controllers/admin/auth.controller.js";

router.post(
  "/login",
  tryCatchHandler(adminAuthController.loginController),
  send_Response
);

router.post(
  "/forgot-password",
  tryCatchHandler(adminAuthController.forgotPasswordController),
  send_Response
);

router.post(
  "/verify-otp",
  authenticateAdminMiddleware,
  tryCatchHandler(adminAuthController.verifyOtpController),
  send_Response
);

router.put(
  "/resend-otp",
  authenticateAdminMiddleware,
  tryCatchHandler(adminAuthController.resendOtpController),
  send_Response
);

router.put(
  "/reset-password",
  authenticateAdminMiddleware,
  tryCatchHandler(adminAuthController.resetPasswordController),
  send_Response
);

router.put(
  "/change-password",
  authenticateAdminMiddleware,
  tryCatchHandler(adminAuthController.changePasswordController),
  send_Response
);

router.post(
  "/logout",
  authenticateAdminMiddleware,
  tryCatchHandler(adminAuthController.logoutController),
  send_Response
);

router.get(
  "/profile",
  authenticateAdminMiddleware,
  tryCatchHandler(adminAuthController.getProfileController),
  send_Response
);

router.put(
  "/update-device-details",
  authenticateAdminMiddleware,
  tryCatchHandler(adminAuthController.updateDeviceDetailsController),
  send_Response
);

router.delete(
  "/account-delete",
  authenticateAdminMiddleware,
  tryCatchHandler(adminAuthController.accountDeleteController),
  send_Response
);

export default router;
