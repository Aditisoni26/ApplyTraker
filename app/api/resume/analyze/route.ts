import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import pdfParse from "pdf-parse";

export async function POST(req: Request) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;
    const jobRole = formData.get("jobRole") as string;

    if (!file || !jobRole) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const data = await pdfParse(buffer);

    let text = data.text.toLowerCase();

    // 🔥 normalize keywords
    text = text
      .replace(/html5/g, "html")
      .replace(/css3/g, "css")
      .replace(/reactjs/g, "react")
      .replace(/nodejs/g, "node.js");

    // 🔥 role-based skill mapping
    const roleMap: Record<string, string[]> = {
      frontend: ["html", "css", "javascript", "react", "next.js"],
      backend: ["node.js", "express", "mongodb", "sql"],
      fullstack: ["react", "node.js", "mongodb"],
      data: ["python", "sql"],
    };

    const roleKey =
      Object.keys(roleMap).find((r) =>
        jobRole.toLowerCase().includes(r)
      ) || "frontend";

    const expectedSkills = roleMap[roleKey];

    // 🔥 skill frequency
    const skillAnalysis = expectedSkills.map((skill) => {
      const count = (text.match(new RegExp(skill, "g")) || []).length;
      return { skill, count };
    });

    const foundSkills = skillAnalysis.filter((s) => s.count > 0);
    const missingSkills = expectedSkills.filter(
      (s) => !foundSkills.find((f) => f.skill === s)
    );

    // 🔥 scoring logic
    let score = 0;

    score += (foundSkills.length / expectedSkills.length) * 60;

    const projectCount = (text.match(/project/g) || []).length;
    if (projectCount >= 2) score += 20;

    if (text.includes("experience")) score += 20;

    score = Math.min(100, Math.round(score));

    // 🔥 suggestions
    const suggestions: string[] = [];

    if (missingSkills.length > 0) {
      suggestions.push(`Add missing skills: ${missingSkills.join(", ")}`);
    }

    if (projectCount < 2) {
      suggestions.push("Add at least 2 strong projects with impact");
    }

    if (!text.includes("experience")) {
      suggestions.push("Add internship or real-world experience");
    }

    if (!text.includes("github")) {
      suggestions.push("Include GitHub links");
    }

    if (!text.includes("achievement")) {
      suggestions.push("Add achievements or measurable results");
    }

    const readiness =
      score > 80
        ? "Job Ready"
        : score > 60
        ? "Almost Ready"
        : "Needs Improvement";

    return NextResponse.json({
      data: {
        score,
        skillAnalysis,
        suggestions,
        insights: {
          readiness,
          strongSkills: foundSkills.map((s) => s.skill),
          weakSkills: missingSkills,
          projectCount,
          hasExperience: text.includes("experience"),
        },
      },
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}