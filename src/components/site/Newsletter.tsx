import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !consent) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      const data = (await response.json()) as { message: string };
      setMessage(data.message);
      if (response.ok) {
        setEmail("");
        setConsent(false);
      }
    } catch {
      setMessage("Please try again later.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="rounded-2xl bg-inverse p-6 text-inverse-foreground sm:p-10">
      <h2 className="font-display text-3xl">A little curiosity, every week.</h2>
      <p className="mt-3 opacity-80">
        The best stories, ideas and discoveries, delivered to your inbox.
      </p>
      <form onSubmit={submit} className="mt-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            aria-label="Your email address"
            placeholder="Your email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-w-0 flex-1 rounded-xl bg-background px-4 py-3 text-foreground"
          />
          <button
            disabled={busy || !consent}
            className="rounded-xl bg-primary px-6 py-3 text-primary-foreground disabled:opacity-50"
            type="submit"
          >
            {busy ? "Subscribing…" : "Subscribe"}
          </button>
        </div>
        <label className="mt-4 flex min-h-6 items-start gap-2 text-sm">
          <input
            type="checkbox"
            required
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          <span>I agree to receive The Founder Weekly by email.</span>
        </label>
        <p className="mt-2 text-xs opacity-80">
          See our{" "}
          <Link to="/privacy" className="underline">
            privacy policy
          </Link>
          . Unsubscribe at any time.
        </p>
        <p role="status" className="mt-3 text-sm">
          {message}
        </p>
      </form>
    </section>
  );
}
