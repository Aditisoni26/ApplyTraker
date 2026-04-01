import mongoose, { Schema, models, model } from "mongoose";

const ResumeSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    name: String,
    skills: [String],
    originalFileName: String,
  },
  { timestamps: true }
);

export default models.Resume || model("Resume", ResumeSchema);