import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { GoogleGenAI } from "@google/genai";
import readline from "node:readline/promises";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function runSwytchcode(args) {
  return execFileSync("swytchcode", ["exec", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  });
}

async function main() {
  const email = fs.readFileSync("dummy_email.txt", "utf8");
  const kb = fs.readFileSync("knowledge_base.txt", "utf8");

  const prompt = `
You are an AI customer-support agent.

Customer email:
${email}

Knowledge base:
${kb}

Return only valid JSON:
{
  "action": "reply" or "escalate",
  "priority": "low|medium|high|urgent",
  "summary": "string",
  "draft_reply_text": "string",
  "ticket_title": "string",
  "ticket_desc": "string",
  "requires_human_approval": true
}
`;

  console.log("🧠 Asking Gemini to analyze the support request...");

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  const decision = JSON.parse(response.text.trim());
  console.log("\n✅ Gemini decision:\n", JSON.stringify(decision, null, 2));

  if (decision.action !== "escalate") {
    console.log("\n✅ Gemini recommends a customer reply; no escalation needed.");
    rl.close();
    return;
  }

  const approval = await rl.question(
    "\n⚠️ Approve the proposed GitHub escalation and customer email? (y/n): "
  );

  if (approval.toLowerCase() !== "y") {
    console.log("❌ Human approval denied. No external action executed.");
    rl.close();
    return;
  }

  console.log("\n✅ Human approval granted.");
  console.log("\n🔍 GitHub production request preview:");

  try {
    console.log(runSwytchcode([
      "github.issue.create",
      "--input", "owner=kshkhanna",
      "--input", "repo=support-agent-test",
      "--body", "github-issue-request.json",
      "--explain"
    ]));
  } catch (error) {
    console.error(error.stderr || error.message);
  }

  console.log("\n🔍 Resend production request preview:");

  try {
    console.log(runSwytchcode([
      "resend.email.create",
      "--body", "resend-request.json",
      "--header", `Authorization=Bearer ${process.env.RESEND_API_KEY}`,
      "--explain"
    ]));
  } catch (error) {
    console.error(error.stderr || error.message);
  }

  console.log("\n🏁 Demo complete: AI decision → human approval → Swytchcode previews.");
  rl.close();
}

main().catch((error) => {
  console.error("❌ Agent error:", error.message);
  rl.close();
  process.exit(1);
});
