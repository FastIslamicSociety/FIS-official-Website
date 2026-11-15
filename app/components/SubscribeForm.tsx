"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("Saving...");

    const supabase = createClient();
    const { error } = await supabase
      .from("subscribers")
      .insert({ email: email.trim().toLowerCase() });

    if (error) {
      setMessage(
        error.code === "23505"
          ? "You're already subscribed!"
          : "Something went wrong. Please try again."
      );
    } else {
      setMessage("Thanks for subscribing!");
      setEmail("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email"
        className="border rounded px-3 py-2"
      />
      <button type="submit" className="bg-black text-white rounded px-4 py-2">
        Subscribe
      </button>
      <p>{message}</p>
    </form>
  );
}