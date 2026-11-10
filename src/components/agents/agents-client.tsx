"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircleIcon, BotIcon, LogInRightIcon, RefreshIcon, SendPlaneHorizontalIcon, SparkleAi01Icon, UserIcon } from "@/components/icons";
import PageHeader from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { Card } from "@/components/ui/card";

interface Message {
  id: string;
  role: "user" | "agent";
  content: string;
  createdAt: number;
}

const SUGGESTIONS = [
  "How does the Indian AQI scale work?",
  "What does PM2.5 mean for my lungs?",
  "Where can I see the five-day forecast?",
];

export default function AgentsClient() {
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: "welcome",
      role: "agent",
      content:
        "Hello. I'm the BreatheBetter AI agent. Ask me about live AQI for a city, health precautions for an AQI number, or the forecast. I can also point you to the Dashboard, Map, History, and Forecast pages.",
      createdAt: 0,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, error]);

  const send = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = {
      id: String(Date.now()),
      role: "user",
      content: text,
      createdAt: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/agents/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      if (!res.ok) throw new Error("Agent unavailable.");
      const json = await res.json();
      const agentMsg: Message = {
        id: String(Date.now() + 1),
        role: "agent",
        content: json.reply ?? "No response.",
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, agentMsg]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader
        eyebrow="Air quality agent"
        title="Ask the air a question."
        description="A plain-language assistant for current AQI, station readings, health precautions, and forecast trends for Indian cities."
        actions={
          <span className="inline-flex items-center gap-2 rounded-lg border border-[#363739] bg-transparent px-4 py-2 text-xs text-muted-foreground">
            <SparkleAi01Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Grounded in app data
          </span>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="flex min-h-[520px] flex-col overflow-hidden lg:col-span-8">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BotIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold">BreatheBetter agent</p>
                <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-lg bg-primary pulse-dot text-primary" aria-hidden="true" />
                  Ready
                </p>
              </div>
            </div>
            <span className="hidden rounded-full border border-border bg-background/60 px-3 py-1 text-[10px] font-medium text-muted-foreground sm:inline">
              General guidance only
            </span>
          </div>

          <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                <span
                  className={[
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                    m.role === "user"
                      ? "bg-secondary text-secondary-foreground"
                      : "bg-primary text-primary-foreground",
                  ].join(" ")}
                  aria-hidden="true"
                >
                  {m.role === "user" ? <UserIcon className="h-4 w-4" /> : <BotIcon className="h-4 w-4" />}
                </span>
                <div
                  className={[
                    "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6",
                    m.role === "user"
                      ? "rounded-tr-md bg-primary text-primary-foreground"
                      : "rounded-tl-md border border-border bg-surface-2/80 text-foreground/90",
                  ].join(" ")}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading ? (
              <div className="mr-auto flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground" aria-hidden="true">
                  <BotIcon className="h-4 w-4" />
                </span>
                <div className="flex items-center gap-2 rounded-2xl rounded-tl-md border border-border bg-surface-2/80 px-4 py-3 text-sm text-muted-foreground" aria-live="polite">
                  <RefreshIcon className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
                  Thinking…
                </div>
              </div>
            ) : null}
            {error ? (
              <div className="mr-auto flex max-w-[85%] gap-3">
                <AlertCircleIcon className="mt-1 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
                  {error}
                </div>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <form onSubmit={send} className="border-t border-border p-3 sm:p-4">
            <div className="flex gap-2">
              <Input
                name="agent-message"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                disabled={loading}
                placeholder="Ask about AQI, stations, or health guidance…"
                aria-label="Message the air quality agent"
              />
              <Button type="submit" disabled={loading || !input.trim()} className="shrink-0 px-4">
                <SendPlaneHorizontalIcon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <LogInRightIcon className="h-3 w-3" aria-hidden="true" />
              Press Enter to send. Not medical advice.
            </p>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-4">
          <Card className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Try asking
            </p>
            <div className="mt-3 space-y-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setInput(suggestion)}
                  className="w-full rounded-xl border border-border bg-background/60 px-3.5 py-3 text-left text-sm leading-5 text-foreground/85 transition-colors hover:border-primary/35 hover:bg-secondary"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              What it can use
            </p>
            <ul className="mt-3 space-y-2.5 text-sm leading-6 text-muted-foreground">
              {[
                "Live station observations where configured",
                "CPCB AQI categories and pollutant guidance",
                "Model forecast availability",
                "Routes to the dashboard, map, history, and health guide",
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-lg bg-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
