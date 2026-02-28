import DiagnosisLog from "../models/diagnosisLog.model.js";
import Patient from "../models/patients.model.js";
import { SuccessResponse, ErrorResponse } from "../utils/sendingResponse.js";
import { generateDiagnosisAI } from "../utils/ai/diagnosisAI.js";

export const createDiagnosis = async (req, res, next) => {
    try {
        const { symptoms, patientId } = req.body;

        if (!symptoms) return next(new ErrorResponse("symptoms is required", 400));

        if (patientId) {
            const patient = await Patient.findById(patientId);
            if (!patient) return next(new ErrorResponse("Patient not found", 404));
        }

        const { riskLevel, aiResponse } = generateDiagnosis(symptoms);

        const log = await DiagnosisLog.create({
            symptoms: String(symptoms).trim(),
            aiResponse,
            riskLevel,
            patientId: patientId || undefined,
            doctorId: req.user._id,
        });

        return new SuccessResponse("Diagnosis created successfully", log, 201).send(res);
    } catch (error) {
        next(error);
    }
};

// ✅ View logs (admin all, doctor own)
export const getDiagnosisLogs = async (req, res, next) => {
    try {
        const { patientId, riskLevel } = req.query;

        const query = {};

        if (req.user.role === "doctor") query.doctorId = req.user._id; // doctor own only
        if (patientId) query.patientId = patientId;
        if (riskLevel) query.riskLevel = riskLevel;

        const logs = await DiagnosisLog.find(query)
            .populate("patientId", "name age gender contact")
            .populate("doctorId", "name email role")
            .sort({ createdAt: -1 });

        const message = logs.length ? "Diagnosis logs fetched" : "No diagnosis logs found";
        return new SuccessResponse(message, logs, 200).send(res);
    } catch (error) {
        next(error);
    }
};

export const createAIDiagnosis = async (req, res, next) => {
    try {

        const { symptoms, patientId } = req.body;

        if (!symptoms)
            return next(new ErrorResponse("symptoms is required", 400));

        const { riskLevel, aiResponse } = await generateDiagnosisAI(symptoms);

        const log = await DiagnosisLog.create({
            symptoms,
            aiResponse,
            riskLevel,
            patientId,
            doctorId: req.user._id
        });

        return new SuccessResponse(
            "Diagnosis created successfully",
            log,
            201
        ).send(res);

    } catch (error) {
        next(error);
    }
};