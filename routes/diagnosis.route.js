import express from "express";
import { verifyToken } from "../middleware/verifyToken.middleware.js";
import { authorizeRole } from "../middleware/authorizeRole.middleware.js";
import { createAIDiagnosis, createDiagnosis, getDiagnosisLogs } from "../controllers/diagnosis.controller.js";

const router = express.Router();

// doctor creates
router.post(
    "/",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("doctor"),
    createDiagnosis
);

// admin + doctor view
router.get(
    "/",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "doctor"),
    getDiagnosisLogs
);

router.post(
  "/ai",
  verifyToken(process.env.AUTH_JWT_SECRET),
  authorizeRole("doctor", "patient"),
  createAIDiagnosis
);
export default router;