import { GatewayError, streamChatCompletion } from "@lovable.dev/ai-gateway";
import { assistantRequestSchema, buildAssistantSystemPrompt } from "./assistant-context";
import { getLovableAiGatewayRunId } from "./run-id.server";

function safeError(error: unknown) {
  if (error instanceof GatewayError) {
    console.error("Assistant gateway failure", { code: error.code, ids: error.ids });
    if (error.code === "payment_required") return "The assistant is temporarily unavailable because its AI credit allowance has been reached.";
    if (error.code === "rate_limited") return "The assistant is busy. Please try again shortly.";
  }
  return "The assistant could not finish this answer. Please try again.";
}

export async function handleAssistantChat(request: Request): Promise<Response> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }
  const parsed = assistantRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "Please send a question with a valid conversation and air-quality context." }, { status: 400 });
  }

  try {
    const runId = getLovableAiGatewayRunId(request);
    const result = await streamChatCompletion({
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: buildAssistantSystemPrompt(parsed.data.context ?? {}) },
        ...parsed.data.messages,
      ],
    }, { signal: request.signal, ...(runId ? { runId } : {}) });
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: { text?: string; error?: string }) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        try {
          for await (const event of result) {
            for (const choice of event.choices) {
              if (choice.finish_reason === "error") throw new Error("Generation interrupted");
              const text = choice.delta.content ?? choice.delta.refusal;
              if (text) send({ text });
            }
          }
        } catch (error) {
          if (!request.signal.aborted) send({ error: safeError(error) });
        } finally {
          controller.close();
        }
      },
    });
    const headers = new Headers({ "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" });
    if (result.runId) headers.set("X-Lovable-AIG-Run-ID", result.runId);
    return new Response(body, { headers });
  } catch (error) {
    if (request.signal.aborted) return new Response("Request cancelled", { status: 499 });
    const status = error instanceof GatewayError ? error.httpStatus ?? 500 : 500;
    return Response.json({ error: safeError(error) }, { status: status >= 400 && status < 600 ? status : 500 });
  }
}
