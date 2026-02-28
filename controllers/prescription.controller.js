import Prescription from "../models/prescription.model.js";
import Patient from "../models/patients.model.js";
import ApiUser from "../models/apiusers.model.js";
import { SuccessResponse, ErrorResponse } from "../utils/sendingResponse.js";
import { buildMedicineRows, escapeHtml, renderHtmlTemplate } from "../utils/templateRenderer.js";
import { htmlToPdfBuffer } from "../utils/pdfGenerator.js";

export const createPrescription = async (req, res, next) => {
    try {
        const { patientId, medicines, instructions } = req.body;

        if (!patientId || !Array.isArray(medicines) || medicines.length === 0) {
            return next(
                new ErrorResponse("patientId and medicines[] are required", 400)
            );
        }

        const patient = await Patient.findById(patientId);
        if (!patient) return next(new ErrorResponse("Patient not found", 404));

        const doctor = await ApiUser.findById(req.user._id).select("role");
        if (!doctor || doctor.role !== "doctor") {
            return next(new ErrorResponse("Only doctor can create prescription", 403));
        }

        const prescription = await Prescription.create({
            patientId,
            doctorId: req.user._id,
            medicines: medicines.map((m) => String(m).trim()).filter(Boolean),
            instructions: instructions ? String(instructions).trim() : "",
        });

        return new SuccessResponse(
            "Prescription created successfully",
            prescription,
            201
        ).send(res);
    } catch (error) {
        next(error);
    }
};

export const getPrescriptions = async (req, res, next) => {
    try {
        const { patientId, doctorId } = req.query;

        const query = {};

        if (req.user.role === "doctor") {
            query.doctorId = req.user._id;
        } else {
            if (doctorId) query.doctorId = doctorId;
        }

        if (patientId) query.patientId = patientId;

        const prescriptions = await Prescription.find(query)
            .populate("patientId", "name age gender contact")
            .populate("doctorId", "name email role")
            .sort({ createdAt: -1 });

        const message =
            prescriptions.length > 0
                ? "Prescriptions fetched successfully"
                : "No prescriptions found";

        return new SuccessResponse(message, prescriptions, 200).send(res);
    } catch (error) {
        next(error);
    }
};

export const getPrescriptionById = async (req, res, next) => {
    try {
        const prescription = await Prescription.findById(req.params.id)
            .populate("patientId", "name age gender contact")
            .populate("doctorId", "name email role");

        if (!prescription) return next(new ErrorResponse("Prescription not found", 404));

        if (req.user.role === "doctor" && String(prescription.doctorId?._id) !== String(req.user._id)) {
            return next(new ErrorResponse("Forbidden - Access denied", 403));
        }

        return new SuccessResponse("Prescription fetched successfully", prescription, 200).send(res);
    } catch (error) {
        next(error);
    }
};

export const deletePrescription = async (req, res, next) => {
    try {
        const prescription = await Prescription.findById(req.params.id);

        if (!prescription) return next(new ErrorResponse("Prescription not found", 404));

        if (req.user.role === "doctor" && String(prescription.doctorId) !== String(req.user._id)) {
            return next(new ErrorResponse("Forbidden - Access denied", 403));
        }

        await Prescription.findByIdAndDelete(req.params.id);

        return new SuccessResponse("Prescription deleted successfully", prescription, 200).send(res);
    } catch (error) {
        next(error);
    }
};

export const previewPrescriptionHtml = async (req, res, next) => {
    try {
        const prescription = await Prescription.findById(req.params.id)
            .populate("patientId", "name age gender contact")
            .populate("doctorId", "name email role");

        if (!prescription) return next(new ErrorResponse("Prescription not found", 404));

        if (req.user.role === "doctor" && String(prescription.doctorId?._id) !== String(req.user._id)) {
            return next(new ErrorResponse("Forbidden - Access denied", 403));
        }

        const html = renderHtmlTemplate("prescription.html", {
            CLINIC_NAME: "CarePlus Medical Center",
            CLINIC_ADDRESS: "Shahrah-e-Faisal, Karachi",
            CLINIC_PHONE: "+92 300 1234567",

            PRESCRIPTION_ID: prescription._id,
            DATE: new Date(prescription.createdAt).toLocaleString(),

            PATIENT_NAME: escapeHtml(prescription.patientId?.name || "-"),
            PATIENT_AGE: prescription.patientId?.age ?? "-",
            PATIENT_GENDER: escapeHtml(prescription.patientId?.gender || "-"),
            PATIENT_CONTACT: escapeHtml(prescription.patientId?.contact || "-"),

            DOCTOR_NAME: escapeHtml(prescription.doctorId?.name || "-"),
            DOCTOR_EMAIL: escapeHtml(prescription.doctorId?.email || "-"),
            DOCTOR_ROLE: escapeHtml(prescription.doctorId?.role || "doctor"),

            MEDICINES_ROWS: buildMedicineRows(prescription.medicines || []),
            INSTRUCTIONS: escapeHtml(prescription.instructions || "-"),
        });

        res.setHeader("Content-Type", "text/html");
        return res.status(200).send(html);
    } catch (error) {
        next(error);
    }
};

export const downloadPrescriptionPdf = async (req, res, next) => {
    try {
        const prescription = await Prescription.findById(req.params.id)
            .populate("patientId", "name age gender contact")
            .populate("doctorId", "name email role");

        if (!prescription) return next(new ErrorResponse("Prescription not found", 404));

        if (req.user.role === "doctor" && String(prescription.doctorId?._id) !== String(req.user._id)) {
            return next(new ErrorResponse("Forbidden - Access denied", 403));
        }

        const html = renderHtmlTemplate("prescription.html", {
            CLINIC_NAME: "CarePlus Medical Center",
            CLINIC_ADDRESS: "Shahrah-e-Faisal, Karachi",
            CLINIC_PHONE: "+92 300 1234567",

            PRESCRIPTION_ID: prescription._id,
            DATE: new Date(prescription.createdAt).toLocaleString(),

            PATIENT_NAME: escapeHtml(prescription.patientId?.name || "-"),
            PATIENT_AGE: prescription.patientId?.age ?? "-",
            PATIENT_GENDER: escapeHtml(prescription.patientId?.gender || "-"),
            PATIENT_CONTACT: escapeHtml(prescription.patientId?.contact || "-"),

            DOCTOR_NAME: escapeHtml(prescription.doctorId?.name || "-"),
            DOCTOR_EMAIL: escapeHtml(prescription.doctorId?.email || "-"),
            DOCTOR_ROLE: escapeHtml(prescription.doctorId?.role || "doctor"),

            MEDICINES_ROWS: buildMedicineRows(prescription.medicines || []),
            INSTRUCTIONS: escapeHtml(prescription.instructions || "-"),
        });

        const pdfBuffer = await htmlToPdfBuffer(html);

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename=prescription-${prescription._id}.pdf`
        );

        return res.status(200).send(pdfBuffer);
    } catch (error) {
        next(error);
    }
};