import mongoose from "mongoose";
const { Schema } = mongoose;

const PatientSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    age: { type: Number, required: true, min: 0, max: 130 },
    gender: { type: String, required: true, enum: ["male", "female", "other"] },
    contact: { type: String, required: true, trim: true, maxlength: 30 },

    // createdBy = jis ApiUser ne patient create kiya
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "ApiUser",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

const Patient = mongoose.model("Patient", PatientSchema)
export default Patient;