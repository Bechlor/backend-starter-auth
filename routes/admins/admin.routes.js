import express from "express";
import commonRoutes from "../users/common.routes.js";
import adminAuth from "./auth.routes.js";


const router = express.Router();

router.use("/auth",adminAuth);
router.use("/",commonRoutes);



export default router;
