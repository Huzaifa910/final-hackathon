import mongoose from "mongoose";
const { Schema } = mongoose;

const PrescriptionSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: "ApiUser", // role = "doctor"
      required: true,
      index: true,
    },
    medicines: { type: [String], default: [] },
    instructions: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { timestamps: true }
);

PrescriptionSchema.index({ patientId: 1, createdAt: -1 });
PrescriptionSchema.index({ doctorId: 1, createdAt: -1 });

const Prescription = mongoose.model("Prescription", PrescriptionSchema);
export default Prescription ;