import "dotenv/config";
import express, { json, urlencoded } from "express";
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js"
import patientsRoutes from "./routes/patient.route.js"
import appointmentRoutes from "./routes/appointment.route.js";
import prescriptionRoutes from "./routes/prescription.route.js";
import diagnosisRoutes from "./routes/diagnosis.route.js";
import analyticsRoutes from "./routes/analytics.route.js";
import { connectDB } from "./config/db.config.js";
import cors from "cors";
import { originFilter } from "./config/origin.config.js";
import { SuccessResponse, ErrorResponse } from "./utils/sendingResponse.js";
import asyncHandler from "./utils/asyncHandler.js";
import { errorHandlerMiddleware } from "./middleware/errorHandler.middleware.js";


const app = express();
const PORT = process.env.PORT || 8080

app.use(cors({
  origin: originFilter,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

app.use(json());
app.use(urlencoded({ extended: true }))

connectDB();

app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)
app.use("/api/patients", patientsRoutes)
app.use("/api/appointments", appointmentRoutes);
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/diagnosis", diagnosisRoutes);
app.use("/api/analytics", analyticsRoutes);

app.get("/", asyncHandler(async (req, res, next) => {
  const connectionResponse = await connectDB();
  throw new SuccessResponse(`Express backend Vercel par successfully chal raha hai! ${connectionResponse}`)
}));

app.use(errorHandlerMiddleware);

app.listen(PORT, () => {
  console.log("App is running on port ", PORT)
})

export default app;
