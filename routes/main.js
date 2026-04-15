import { Router } from "express";
import userRoutes from "./users/user.routes.js"
import adminRoutes from "./admins/admin.routes.js"

const router = Router();


router.use("/user",userRoutes);
router.use("/admin",adminRoutes);


export default router;


