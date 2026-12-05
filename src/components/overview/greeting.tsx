"use client";

import { useSyncExternalStore } from "react";
import { useLanguage } from "@/hooks/use-language";
import type { Language } from "@/types/settings";

type GreetingKey = "welcome" | "morning" | "noon" | "afternoon" | "evening";

// Batas jam berbeda menurut kebiasaan tiap bahasa:
// Indonesia: pagi 05-10, siang 11-14, sore 15-17, malam 18-04.
// English: morning 05-11, afternoon 12-17, evening 18-04.
function greetingKeyFor(date: Date, language: Language): GreetingKey {
  const hour = date.getHours();
  if (language === "id") {
    if (hour >= 5 && hour < 11) return "morning";
    if (hour >= 11 && hour < 15) return "noon";
    if (hour >= 15 && hour < 18) return "afternoon";
    return "evening";
  }
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}

// Re-check once a minute so the greeting changes at the right time.
function subscribe(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

export function Greeting() {
  const { t, language } = useLanguage();

  // The server does not know the visitor's local time, so it renders a neutral
  // greeting. The browser replaces it right after loading (no hydration error).
  // The snapshot is a key ("morning", ...), and the text comes from the dictionary.
  const key = useSyncExternalStore<GreetingKey>(
    subscribe,
    () => greetingKeyFor(new Date(), language),
    () => "welcome",
  );

  return (
    <header className="mb-8">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.overview.greeting[key]}
      </h1>
      <p className="mt-2 text-lg text-muted-foreground">
        {t.overview.greeting.question}
      </p>
    </header>
  );
}
