import mongoose from "mongoose";
const { Schema } = mongoose;

const DiagnosisLogSchema = new Schema(
  {
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "ApiUser", index: true },

    symptoms: { type: String, required: true, trim: true, maxlength: 2000 },
    aiResponse: { type: String, required: true, trim: true, maxlength: 8000 },
    riskLevel: { type: String, required: true, enum: ["low", "medium", "high"], default: "low", index: true },
  },
  { timestamps: true }
);

DiagnosisLogSchema.index({ riskLevel: 1, createdAt: -1 });

const DiagnosisLog = mongoose.model("DiagnosisLog", DiagnosisLogSchema);
export default DiagnosisLog;