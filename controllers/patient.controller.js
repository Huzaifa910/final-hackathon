import Patient from "../models/patients.model.js";
import { ErrorResponse, SuccessResponse } from "../utils/sendingResponse.js";

export const createPatient = async (req, res, next) => {
    try {
        const { name, age, gender, contact } = req.body;

        if (!name || age === undefined || !gender || !contact) {
            return next(new ErrorResponse("Required fields are missing", 400));
        }

        const patient = await Patient.create({
            name: String(name).trim(),
            age: Number(age),
            gender,
            contact: String(contact).trim(),
            createdBy: req.user._id,
        });

        return new SuccessResponse("Patient created successfully", patient, 201).send(res);
    } catch (error) {
        next(error);
    }
};

export const getPatients = async (req, res, next) => {
    try {
        const search = (req.query.search || "").trim();

        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { contact: { $regex: search, $options: "i" } },
            ];
        }

        const patients = await Patient.find(query)
            .populate("createdBy", "name email role")
            .sort({ createdAt: -1 });

        return new SuccessResponse(
            "Patients fetched successfully",
            patients,
            200
        ).send(res);

    } catch (error) {
        next(error);
    }
};

export const getPatientById = async (req, res, next) => {
    try {
        const patient = await Patient.findById(req.params.id).populate(
            "createdBy",
            "name email role"
        );

        if (!patient) return next(new ErrorResponse("Patient not found", 404));

        return new SuccessResponse("Patient fetched successfully", patient, 200).send(res);
    } catch (error) {
        next(error);
    }
};

export const updatePatient = async (req, res, next) => {
    try {
        const { name, age, gender, contact } = req.body;

        const update = {};
        if (name !== undefined) update.name = String(name).trim();
        if (age !== undefined) update.age = Number(age);
        if (gender !== undefined) update.gender = gender;
        if (contact !== undefined) update.contact = String(contact).trim();

        const patient = await Patient.findByIdAndUpdate(req.params.id, update, {
            new: true,
            runValidators: true,
        }).populate("createdBy", "name email role");

        if (!patient) return next(new ErrorResponse("Patient not found", 404));

        return new SuccessResponse("Patient updated successfully", patient, 200).send(res);
    } catch (error) {
        next(error);
    }
};

export const deletePatient = async (req, res, next) => {
    try {
        const patient = await Patient.findByIdAndDelete(req.params.id);

        if (!patient) return next(new ErrorResponse("Patient not found", 404));

        return new SuccessResponse("Patient deleted successfully", patient, 200).send(res);
    } catch (error) {
        next(error);
    }
};