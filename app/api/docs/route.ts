import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const { code } = await req.json();

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are a technical documentation expert. Generate a complete, professional markdown documentation file for this code.

Include:
# [Project/Module Name]

## Overview
Brief description of what this code does.

## Installation
Any setup steps if applicable.

## Usage
Code examples showing how to use this.

## API Reference
For each function/class/method:
- Name and signature
- Description
- Parameters (name, type, description)
- Returns (type, description)
- Example

## Notes
Any important caveats, limitations, or design decisions.

Here is the code to document:
\`\`\`
${code}
\`\`\`

Output ONLY the markdown. No preamble, no explanation outside the markdown.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}