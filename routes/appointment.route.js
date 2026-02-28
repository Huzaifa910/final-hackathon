import express from "express";
import { verifyToken } from "../middleware/verifyToken.middleware.js";
import { authorizeRole } from "../middleware/authorizeRole.middleware.js";

import {
    createAppointment,
    getAppointmentsByDate,
    updateAppointmentStatus
} from "../controllers/appointment.controller.js";
import { getAppointments } from "../controllers/appointment.controller.js";
import { deleteAppointment } from "../controllers/appointment.controller.js";

const router = express.Router();

router.post(
    "/",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist"),
    createAppointment
);

router.get(
    "/",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist", "doctor"),
    getAppointments
);

router.get(
    "/schedule",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist"),
    getAppointmentsByDate
);

router.put(
    "/:id/status",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist", "doctor"),
    updateAppointmentStatus
);

router.delete(
    "/:id",
    verifyToken(process.env.AUTH_JWT_SECRET),
    authorizeRole("admin", "receptionist"),
    deleteAppointment
);

export default router;