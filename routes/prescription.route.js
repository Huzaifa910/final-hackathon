import express from "express";
import { verifyToken } from "../middleware/verifyToken.middleware.js";
import { authorizeRole } from "../middleware/authorizeRole.middleware.js";

import {
    createPrescription,
    getPrescriptions,
    getPrescriptionById,
    deletePrescription,
    downloadPrescriptionPdf,
    previewPrescriptionHtml,
} from "../controllers/prescription.controller.js";

const router = express.Router();

router.post(
    "/",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("doctor"),
    createPrescription
);

router.get(
    "/",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist", "doctor"),
    getPrescriptions
);

router.get(
    "/:id",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist", "doctor"),
    getPrescriptionById
);

router.delete(
    "/:id",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "doctor"),
    deletePrescription
);

router.get(
    "/:id/preview",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist", "doctor", "patient"),
    previewPrescriptionHtml
);

router.get(
    "/:id/pdf",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist", "doctor", "patient"),
    downloadPrescriptionPdf
);

export default router;