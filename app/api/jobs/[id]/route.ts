import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Job from "@/models/Job";

// 🔥 GET SINGLE JOB (FIXES YOUR 405 ERROR)
export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await context.params;

    const job = await Job.findById(id);

    if (!job) {
      return NextResponse.json(
        { error: "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(job);

  } catch (error) {
    console.error("GET ERROR:", error);

    return NextResponse.json(
      { error: "Fetch failed" },
      { status: 500 }
    );
  }
}


// 🔥 PATCH (UPDATE FULL JOB, NOT JUST STATUS)
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await context.params;
    const body = await req.json();

    console.log("PATCH:", id, body);

    const updatedJob = await Job.findByIdAndUpdate(
      id,
      body, // ✅ update everything
      { new: true }
    );

    return NextResponse.json(updatedJob);

  } catch (error) {
    console.error("PATCH ERROR:", error);

    return NextResponse.json(
      { error: "Update failed" },
      { status: 500 }
    );
  }
}


// 🔥 DELETE (your code was fine, just cleaned)
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await context.params;

    console.log("DELETE ID:", id);

    await Job.findByIdAndDelete(id);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("DELETE ERROR:", error);

    return NextResponse.json(
      { error: "Delete failed" },
      { status: 500 }
    );
  }
}