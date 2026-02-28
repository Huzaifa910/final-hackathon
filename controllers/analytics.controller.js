import Patient from "../models/patients.model.js";
import ApiUser from "../models/apiusers.model.js";
import Appointment from "../models/appointment.model.js";
import Prescription from "../models/prescription.model.js";
import DiagnosisLog from "../models/diagnosisLog.model.js";
import { SuccessResponse } from "../utils/sendingResponse.js";

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
const endOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

const last12MonthsStart = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() - 11, 1); // 12 months window
};

export const getAdminAnalytics = async (req, res, next) => {
    try {
        const from = last12MonthsStart();

        const [totalPatients, totalDoctors] = await Promise.all([
            Patient.countDocuments(),
            ApiUser.countDocuments({ role: "doctor" }),
        ]);

        const monthlyAppointments = await Appointment.aggregate([
            { $match: { date: { $gte: from } } },
            {
                $group: {
                    _id: {
                        y: { $year: "$date" },
                        m: { $month: "$date" },
                    },
                    count: { $sum: 1 },
                },
            },
            { $sort: { "_id.y": 1, "_id.m": 1 } },
            {
                $project: {
                    _id: 0,
                    year: "$_id.y",
                    month: "$_id.m",
                    count: 1,
                },
            },
        ]);

        const planPrices = { free: 0, basic: 10, premium: 25 }; // you can change
        const planCounts = await ApiUser.aggregate([
            {
                $group: {
                    _id: "$subscriptionPlan",
                    count: { $sum: 1 },
                },
            },
        ]);

        const revenue = planCounts.reduce((sum, p) => {
            const plan = p._id || "free";
            const price = planPrices[plan] ?? 0;
            return sum + price * p.count;
        }, 0);

        const commonDiagnosis = await DiagnosisLog.aggregate([
            {
                $group: {
                    _id: "$riskLevel",
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
            { $limit: 3 },
            {
                $project: {
                    _id: 0,
                    riskLevel: "$_id",
                    count: 1,
                },
            },
        ]);

        return new SuccessResponse(
            "Admin analytics fetched",
            {
                totalPatients,
                totalDoctors,
                monthlyAppointments,
                revenueSimulated: revenue,
                mostCommonDiagnosis: commonDiagnosis, // by riskLevel
            },
            200
        ).send(res);
    } catch (error) {
        next(error);
    }
};

export const getDoctorAnalytics = async (req, res, next) => {
    try {
        const doctorId = req.user._id;
        const today = new Date();
        const from = last12MonthsStart();

        const dailyAppointments = await Appointment.countDocuments({
            doctorId,
            date: { $gte: startOfDay(today), $lte: endOfDay(today) },
        });

        const monthlyStats = await Appointment.aggregate([
            { $match: { doctorId, date: { $gte: from } } },
            {
                $group: {
                    _id: { y: { $year: "$date" }, m: { $month: "$date" } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { "_id.y": 1, "_id.m": 1 } },
            {
                $project: {
                    _id: 0,
                    year: "$_id.y",
                    month: "$_id.m",
                    count: 1,
                },
            },
        ]);

        const prescriptionCount = await Prescription.countDocuments({ doctorId });

        return new SuccessResponse(
            "Doctor analytics fetched",
            {
                dailyAppointments,
                monthlyStats,
                prescriptionCount,
            },
            200
        ).send(res);
    } catch (error) {
        next(error);
    }
};

export const getTotalDoctors = async (req, res, next) => {
    try {

        const totalDoctors = await ApiUser.countDocuments({
            role: "doctor"
        });

        return new SuccessResponse(
            "Total doctors fetched",
            { totalDoctors },
            200
        ).send(res);

    } catch (error) {
        next(error);
    }
};