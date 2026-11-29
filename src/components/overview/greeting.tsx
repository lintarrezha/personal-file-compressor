"use client";

import { useSyncExternalStore } from "react";

function greetingFor(date: Date): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "Good morning.";
  if (hour >= 12 && hour < 18) return "Good afternoon.";
  return "Good evening.";
}

// Re-check once a minute so the greeting changes at the right time.
function subscribe(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

export function Greeting() {
  // The server does not know the visitor's local time, so it renders a neutral
  // greeting. The browser replaces it right after loading (no hydration error).
  const greeting = useSyncExternalStore(
    subscribe,
    () => greetingFor(new Date()),
    () => "Welcome.",
  );

  return (
    <header className="mb-8">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {greeting}
      </h1>
      <p className="mt-2 text-lg text-muted-foreground">
        What would you like to optimize today?
      </p>
    </header>
  );
}
