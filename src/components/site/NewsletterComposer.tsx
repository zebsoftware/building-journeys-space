import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

export function NewsletterComposer() {
  const { session } = useAuth();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const ready = Boolean(subject.trim() && body.trim() && session && !busy);

  async function submit(action: "draft" | "test") {
    if (!ready || !session) return;
    setBusy(true);
    try {
      const response = await fetch("/api/newsletter/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ action, subject, body }),
      });
      const result = (await response.json()) as { message: string };
      if (!response.ok) throw new Error(result.message);
      toast.success(result.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Campaign request failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-12 rounded-2xl border border-line bg-card p-6">
      <h2 className="font-display text-2xl">Newsletter composer</h2>
      <p className="mt-2 text-sm text-inksoft">
        Create a draft in Resend or send a test to your own account email. Sending to subscribers
        requires review in Resend.
      </p>
      <label className="mt-5 block text-sm">
        Subject
        <input
          className="mt-2 block w-full rounded-lg border border-line bg-background p-3"
          value={subject}
          maxLength={150}
          onChange={(event) => setSubject(event.target.value)}
        />
      </label>
      <label className="mt-4 block text-sm">
        Message
        <textarea
          className="mt-2 block w-full rounded-lg border border-line bg-background p-3"
          rows={8}
          maxLength={20000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
      </label>
      <div className="mt-5 rounded-xl border border-line bg-background p-5">
        <p className="text-xs uppercase tracking-widest text-ember">The Founder Weekly · Preview</p>
        <h3 className="mt-3 break-words font-display text-2xl">{subject || "Your subject"}</h3>
        <p className="mt-3 whitespace-pre-wrap break-words text-sm">{body || "Your message"}</p>
        <p className="mt-5 border-t border-line pt-3 text-xs text-inksoft">
          Explore The Founder · Unsubscribe (automatically inserted by Resend)
        </p>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!ready}
          onClick={() => void submit("test")}
          className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-50"
        >
          Send test to myself
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => void submit("draft")}
          className="rounded-full bg-ink px-4 py-2 text-sm text-background disabled:opacity-50"
        >
          Create Resend draft
        </button>
        <a
          href="https://resend.com/broadcasts"
          target="_blank"
          rel="noopener noreferrer"
          className="self-center text-sm underline-link"
        >
          Review campaigns
        </a>
      </div>
    </section>
  );
}
