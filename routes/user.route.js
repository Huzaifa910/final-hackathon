import express from "express";
import { getUserDetail } from "../controllers/user.controller.js";
import { verifyToken } from "../middleware/verifyToken.middleware.js";
import { authorizeRole } from "../middleware/authorizeRole.middleware.js";

const router = express.Router();

router.get("/userDetail", verifyToken(process.env.AUTH_JWT_SECRET), getUserDetail);
router.get(
    "/admin-only",
    verifyToken(process.env.JWT_SECRET),
    authorizeRole("admin"),
    (req, res) => {
        res.json({ success: true, message: "Welcome Admin!" });
    }
);

router.post(
    "/create-patient",
    verifyToken(process.env.JWT_SECRET),
    authorizeRole("admin", "receptionist"),
    (req, res) => {
        res.json({ success: true, message: "Allowed: Admin/Receptionist" });
    }
);

export default router;