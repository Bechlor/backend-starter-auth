import express from "express";
import commonRoutes from "./common.routes.js";
import userAuth from "./auth.routes.js";

const router = express.Router();

router.use("/auth",userAuth);
router.use("/", commonRoutes);

export default router;
