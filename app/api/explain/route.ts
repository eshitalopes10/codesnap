import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json();
    console.log("API hit, code length:", code?.length);
    console.log("API key exists:", !!process.env.GEMINI_API_KEY);

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `You are an expert software engineer and teacher. Analyze this code and provide:

## 🔍 Language Detected
State the programming language.

## 📖 What This Code Does
2-3 sentence plain English summary of what this code does overall.

## 🧩 Line-by-Line Breakdown
Go through each logical block or important section. For each block:
- Quote the relevant line(s) using backticks
- Explain what it does in simple terms
- Note any important patterns, algorithms, or concepts used

## 🐛 Potential Issues
List any bugs, edge cases, or problems you spot. Say "None found" if clean.

## ✨ Improvement Suggestions
3 specific suggestions to make this code better, more readable, or more efficient.

## ⭐ Code Quality Score
Score from 1-10 with one line reason.

Here is the code:
\`\`\`
${code}
\`\`\`

Be specific, educational, and reference exact variable/function names.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    console.log("Gemini response length:", text.length);

    return new Response(text, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });

  } catch (error) {
    console.error("Explain API error:", error);
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}