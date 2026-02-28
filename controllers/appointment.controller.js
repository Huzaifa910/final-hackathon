import Appointment from "../models/appointment.model.js";
import Patient from "../models/patients.model.js";
import ApiUser from "../models/apiusers.model.js";
import { SuccessResponse, ErrorResponse } from "../utils/sendingResponse.js";

export const createAppointment = async (req, res, next) => {
    try {
        const { patientId, doctorId, date } = req.body;
        console.log(patientId, doctorId)
        if (!patientId || !doctorId || !date) {
            return next(new ErrorResponse("Required fields are missing", 400));
        }

        const patient = await Patient.findById(patientId);
        if (!patient) return next(new ErrorResponse("Patient not found", 404));

        const doctor = await ApiUser.findById(doctorId);
        if (!doctor || doctor.role !== "doctor") {
            return next(new ErrorResponse("Doctor not found", 404));
        }

        const appointment = await Appointment.create({
            patientId,
            doctorId,
            date,
            status: "pending"
        });

        return new SuccessResponse(
            "Appointment created successfully",
            appointment,
            201
        ).send(res);

    } catch (error) {
        next(error);
    }
};

export const getAppointments = async (req, res, next) => {
    try {
        const { date, doctorId, status } = req.query;

        const query = {};

        if (req.user.role === "doctor") {
            query.doctorId = req.user._id;
        } else {
            if (doctorId) query.doctorId = doctorId;
        }

        if (status) query.status = status;

        if (date) {
            const start = new Date(date);
            const end = new Date(date);
            end.setHours(23, 59, 59, 999);
            query.date = { $gte: start, $lte: end };
        }

        const appointments = await Appointment.find(query)
            .populate("patientId", "name contact age gender")
            .populate("doctorId", "name email role")
            .sort({ date: 1 });

        const message =
            appointments.length > 0
                ? "Appointments fetched successfully"
                : "No appointments found";

        return new SuccessResponse(message, appointments, 200).send(res);
    } catch (error) {
        next(error);
    }
};

export const getAppointmentsByDate = async (req, res, next) => {
    try {
        const { date } = req.query;
        if (!date) {
            return next(new ErrorResponse("Date is required", 400));
        }

        const start = new Date(date);
        const end = new Date(date);

        end.setHours(23, 59, 59, 999);

        const appointments = await Appointment.find({
            date: { $gte: start, $lte: end }
        })
            .populate("patientId", "name contact")
            .populate("doctorId", "name");

        return new SuccessResponse(
            "Appointments fetched",
            appointments
        ).send(res);

    } catch (error) {
        next(error);
    }
};

export const updateAppointmentStatus = async (req, res, next) => {
    try {

        const { status } = req.body;

        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!appointment) {
            return next(new ErrorResponse("Appointment not found", 404));
        }

        return new SuccessResponse(
            "Appointment status updated",
            appointment
        ).send(res);

    } catch (error) {
        next(error);
    }
};

export const deleteAppointment = async (req, res, next) => {
    try {

        const appointment = await Appointment.findByIdAndDelete(req.params.id);

        if (!appointment) {
            return next(new ErrorResponse("Appointment not found", 404));
        }

        return new SuccessResponse(
            "Appointment deleted successfully",
            appointment
        ).send(res);

    } catch (error) {
        next(error);
    }
};