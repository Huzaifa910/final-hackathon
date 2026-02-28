import express from "express";
import { verifyToken } from "../middleware/verifyToken.middleware.js";
import { authorizeRole } from "../middleware/authorizeRole.middleware.js";

import {
    getAdminAnalytics,
    getDoctorAnalytics,
} from "../controllers/analytics.controller.js";
import { getTotalDoctors } from "../controllers/analytics.controller.js";

const router = express.Router();

router.get(
    "/admin",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin"),
    getAdminAnalytics
);

router.get(
    "/doctor",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("doctor"),
    getDoctorAnalytics
);
router.get(
  "/total-doctors",
  verifyToken(process.env.AUTH_JWT_SECRET),
  authorizeRole("admin"),
  getTotalDoctors
);

export default router;