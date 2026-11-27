import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Send, Square } from "lucide-react";
import { AssistantCloudCharacter } from "@/components/HabitIllustration";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Air Assistant — BreatheWise" },
      { name: "description", content: "Ask BreatheWise's Gemini-powered AI Air Assistant for practical, context-aware family air quality guidance." },
      { property: "og:title", content: "AI Air Assistant — BreatheWise" },
      { property: "og:description", content: "Ask BreatheWise's AI Air Assistant for practical family air quality guidance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssistantPage,
});

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_QUESTIONS = [
  "Is it safe to go outside right now?",
  "I have to visit a red-zone location. How can I protect myself?",
  "Why did my indoor PM2.5 suddenly increase?",
  "Should I open my windows?",
  "How can I make my kitchen cleaner?",
  "How can I protect my pet during severe pollution?",
];

function AssistantPage() {
  const { airQuality, indoorReadings, todayScorePct, profile, selectedCity } = useBreatheWise();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm your BreatheWise AI Air Assistant. Ask me about today's outdoor air, indoor PM2.5 spikes, red-zone protection, or protecting your family and pets.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const conversationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const conversation = conversationRef.current;
    if (conversation) conversation.scrollTop = conversation.scrollHeight;
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const latestIndoor = indoorReadings[indoorReadings.length - 1];

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setErrorMsg(null);

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: "user", content: trimmed };
    const assistantId = `a-${Date.now() + 1}`;
    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: nextHistory.filter((m) => m.id !== "welcome" && m.content.trim()).slice(-60).map((m) => ({ role: m.role, content: m.content })),
          context: {
            city: selectedCity.name,
            outdoorAqi: airQuality?.aqi,
            outdoorPm25: airQuality?.pm25,
            outdoorPm10: airQuality?.pm10,
            outdoorSource: airQuality?.source,
            outdoorIsLive: airQuality?.isLive ?? false,
            outdoorUpdatedAt: airQuality?.updatedAt,
            indoorPm25: latestIndoor?.pm25 ?? null,
            indoorSource: latestIndoor?.source ?? null,
            indoorRecordedAt: latestIndoor?.recorded_at,
            habitScorePct: todayScorePct,
            hasPets: profile.has_pets,
            hasSensitiveMembers: profile.has_sensitive_members,
          },
        }),
      });

      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error ?? `Assistant request failed (${res.status}).`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream returned.");
      const decoder = new TextDecoder();
      let fullText = "";
      let buffer = "";

      const consumeLine = (line: string) => {
        if (!line.trim()) return;
        const event = JSON.parse(line) as { text?: string; error?: string };
        if (event.error) throw new Error(event.error);
        if (event.text) {
          fullText += event.text;
          setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: fullText } : m));
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) consumeLine(line);
      }
      consumeLine(buffer + decoder.decode());
      if (!fullText.trim()) throw new Error("The assistant returned no answer. Please try again.");
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        const msg = err instanceof Error ? err.message : "Could not reach AI Air Assistant.";
        setErrorMsg(msg);
        setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content.length > 0));
      }
    } finally {
      setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content.trim()));
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <AssistantCloudCharacter className="h-12 w-12 shrink-0" />
        <div>
          <h1 className="font-display text-3xl font-extrabold">AI Air Assistant</h1>
          <p className="text-xs text-muted-foreground">
            Powered by Lovable AI · {selectedCity.name} · Not medical advice.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <Button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => void sendMessage(q)}
            variant="outline"
            className="h-auto whitespace-normal rounded-full px-3.5 py-1.5 text-left text-xs font-semibold"
          >
            {q}
          </Button>
        ))}
      </div>

      <div className="flex min-h-[380px] flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-sm">
        <div ref={conversationRef} role="log" aria-label="Assistant conversation" className="max-h-[55dvh] space-y-4 overflow-y-auto pb-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-background text-foreground"
                }`}
              >
                {m.content || (loading ? "Thinking..." : "")}
              </div>
            </div>
          ))}
          {errorMsg && (
            <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive">
              {errorMsg}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-border pt-3">
          <input
            type="text"
            aria-label="Your air-quality question"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about outdoor air, indoor spikes, masks, or pets..."
            className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          {loading ? (
            <Button
              type="button"
              size="icon"
              onClick={() => abortRef.current?.abort()}
              className="h-10 w-10 shrink-0 rounded-full"
              aria-label="Stop response"
            >
              <Square className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim()}
              className="h-10 w-10 shrink-0 rounded-full"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          )}
        </form>
      </div>
    </div>
  );
}