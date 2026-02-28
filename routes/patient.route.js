import express from "express";
import { verifyToken } from "../middleware/verifyToken.middleware.js";
import { authorizeRole } from "../middleware/authorizeRole.middleware.js";
import { createPatient, deletePatient, getPatientById, getPatients, updatePatient } from "../controllers/patient.controller.js";

const router = express.Router();

router.post(
    "/",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist"),
    createPatient
);

router.get(
    "/",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist", "doctor"),
    getPatients
);

router.get(
    "/:id",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist", "doctor"),
    getPatientById
);

router.put(
    "/:id",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist"),
    updatePatient
);

// DELETE
router.delete(
    "/:id",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist"),
    deletePatient
);

export default router;