import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Job from "@/models/Job";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

/* ---------------- POST ---------------- */

export async function POST(req: Request) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    console.log("BODY:", body); // DEBUG

    const job = await Job.create({
      userId: session.user.email, // ✅ correct user

      title: body.title,
      company: body.company,
      status: body.status,

      contactEmail: body.contactEmail || "",
      contactPhone: body.contactPhone || "",

      appliedDate: body.appliedDate || new Date(),
    });

    return NextResponse.json(job);

  } catch (err) {
    console.error("POST ERROR:", err);
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 });
  }
}

/* ---------------- GET ---------------- */

export async function GET() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const jobs = await Job.find({
      userId: session.user.email,
    }).sort({ createdAt: -1 });

    return NextResponse.json(jobs);

  } catch (error) {
    console.error("GET JOBS ERROR:", error);

    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}