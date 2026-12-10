import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile"; 

type Action = "fix" | "rewrite" | "shorten" | "expand" | "summarize" | "translate";

const PROMPTS: Record<Action, (text: string, language?: string) => string> = {
  fix: (t) => `Fix all grammar, spelling, and punctuation in the text below. Preserve meaning and tone. Return ONLY the corrected text — no explanations, no quotes:\n\n${t}`,
  rewrite: (t) => `Rewrite the text below in a clear, professional tone. Return ONLY the rewritten text:\n\n${t}`,
  shorten: (t) => `Condense the text below while preserving all key facts. Return ONLY the result:\n\n${t}`,
  expand: (t) => `Expand the text below with more detail and clarity, keeping the same meaning. Return ONLY the result:\n\n${t}`,
  summarize: (t) => `Summarize the text below in 3–5 concise bullet points. Return ONLY the bullets, one per line, prefixed with "• ":\n\n${t}`,
  translate: (t, lang = "Urdu") => `Translate the text below to ${lang}. Return ONLY the translation:\n\n${t}`,
};

export async function POST(req: NextRequest) {
  try {
    let body;
    try {
      body = await req.json();
    } catch (e) {
      return NextResponse.json({ error: "Invalid JSON body sent to API." }, { status: 400 });
    }

    const { action, text, language } = body as { action: Action; text: string; language?: string };

    if (!action || !text?.trim()) {
      return NextResponse.json({ error: "Missing 'action' or 'text' in request." }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Server Error: GROQ_API_KEY missing. Ensure it's in .env.local and RESTART the dev server." },
        { status: 500 }
      );
    }

    const prompt = PROMPTS[action]?.(text, language);
    if (!prompt) {
      return NextResponse.json({ error: "Unknown action requested." }, { status: 400 });
    }

    const upstream = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: "You are a professional document assistant. Follow instructions exactly and return only the requested text without conversational filler." },
          { role: "user", content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2048,
      }),
    });

    if (!upstream.ok) {
      const errorText = await upstream.text();
      console.error("Groq API rejected request:", errorText);
      return NextResponse.json(
        { error: `Groq API Error: ${upstream.status}. Check your API key or model limit.` },
        { status: 502 }
      );
    }

    const data = await upstream.json();
    const result: string = data?.choices?.[0]?.message?.content?.trim() ?? "";

    if (!result) {
      return NextResponse.json({ error: "AI returned an empty response." }, { status: 500 });
    }

    return NextResponse.json({ result });

  } catch (err: any) {
    console.error("AI Route Internal Error:", err);
    return NextResponse.json({ error: `Server Crash: ${err.message}` }, { status: 500 });
  }
}