import mongoose, { Schema, model, models } from "mongoose";

const JobSchema = new Schema(
  {
    userId: { type: String, required: true },
    title: { type: String, required: true },
    company: { type: String, required: true },
    status: {
      type: String,
      enum: ["applied", "interview", "offer", "rejected"],
      default: "applied",
    },
    // ✅ Synchronized Contact Fields
    contactEmail: { type: String, default: "" },
    contactPhone: { type: String, default: "" },
    appliedDate: { type: Date, default: Date.now },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
    },
  },
  { timestamps: true }
);

export default models.Job || model("Job", JobSchema);