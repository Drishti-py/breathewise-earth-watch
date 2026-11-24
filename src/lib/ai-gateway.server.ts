import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { streamText, type ModelMessage } from "ai";
import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "./run-id.server";

const GATEWAY_BASE_URL = "https://ai.gateway.lovable.dev/v1";
const GEMINI_MODEL_ID = "google/gemini-3-flash-preview";

export interface AssistantContextPayload {
  city?: string;
  outdoorAqi?: number;
  outdoorPm25?: number;
  outdoorPm10?: number;
  outdoorSource?: string;
  indoorPm25?: number | null;
  indoorSource?: string | null;
  habitScorePct?: number;
  hasPets?: boolean;
  hasSensitiveMembers?: boolean;
}

export async function handleAssistantChat(request: Request): Promise<Response> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) {
    return Response.json({ error: "AI assistant is not configured on this server." }, { status: 500 });
  }

  let body: { messages?: ModelMessage[]; context?: AssistantContextPayload };
  try {
    body = (await request.json()) as { messages?: ModelMessage[]; context?: AssistantContextPayload };
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0) {
    return Response.json({ error: "Please enter a question for the BreatheWise assistant." }, { status: 400 });
  }

  const ctx = body.context ?? {};
  const systemPrompt = [
    "You are BreatheWise's warm, practical family air-quality companion.",
    "Help families understand air pollution, protect themselves in polluted areas, improve indoor air, and reduce household emissions.",
    "Always distinguish between:",
    "1. Data-supported observations (using the live/recorded numbers provided in context below), and",
    "2. General air-quality guidance (when data is unavailable or estimated).",
    "Never diagnose medical conditions and never guarantee that any activity or exposure level is completely safe.",
    "If someone must visit a polluted red-zone area, give practical, actionable harm-reduction steps rather than simply telling them not to go.",
    "Keep answers concise, friendly, and easy for a busy family to scan with short bullet points.",
    "",
    "Current household & environmental context:",
    `- City: ${ctx.city ?? "Unknown"}`,
    `- Outdoor AQI: ${ctx.outdoorAqi ?? "Unavailable"} (PM2.5: ${ctx.outdoorPm25 ?? "N/A"} µg/m³, PM10: ${ctx.outdoorPm10 ?? "N/A"} µg/m³) [${ctx.outdoorSource ?? "No source"}]`,
    `- Latest indoor PM2.5: ${ctx.indoorPm25 != null ? `${ctx.indoorPm25} µg/m³ (${ctx.indoorSource ?? "recorded"})` : "No indoor reading logged yet"}`,
    `- Today's Earth-healing habit score: ${ctx.habitScorePct ?? 0}%`,
    `- Pets in home: ${ctx.hasPets ? "Yes" : "Not specified"}; Sensitive family members: ${ctx.hasSensitiveMembers ? "Yes" : "Not specified"}`,
  ].join("\n");

  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAICompatible({
    name: "lovable",
    baseURL: GATEWAY_BASE_URL,
    headers: {
      "Lovable-API-Key": apiKey,
      "X-Lovable-AIG-SDK": "vercel-ai-sdk",
    },
    fetch: runIdFetch.fetch,
  });

  try {
    const result = streamText({
      model: provider(GEMINI_MODEL_ID),
      system: systemPrompt,
      messages,
      abortSignal: request.signal,
    });

    const response = result.toTextStreamResponse();
    return withLovableAiGatewayRunIdHeader(response, runIdFetch);
  } catch (error) {
    if (request.signal.aborted) {
      return new Response("Request cancelled", { status: 499 });
    }
    const status = typeof (error as { statusCode?: number })?.statusCode === "number"
      ? (error as { statusCode: number }).statusCode
      : 500;
    const message = error instanceof Error ? error.message : "Could not reach the AI assistant right now.";
    return Response.json({ error: message }, { status: status >= 400 && status < 600 ? status : 500 });
  }
}