import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Note from "@/models/Note";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();

    console.log("BODY:", body);

    const note = await Note.create({
      userId: "test-user", // 🔥 bypass auth
      title: body.title,
      content: body.content,
    });

    console.log("SAVED:", note);

    return NextResponse.json(note);

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function GET() {
  try {
    await connectDB();

    const notes = await Note.find({
      userId: "test-user",
    }).sort({ createdAt: -1 });

    return NextResponse.json(notes);

  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}