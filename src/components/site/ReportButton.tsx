import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { REPORT_REASONS } from "@/lib/discussion";

export function ReportButton({ postId, commentId }: { postId?: string; commentId?: string }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (!user || busy || Boolean(postId) === Boolean(commentId)) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("reports").insert({
        reporter_id: user.id,
        post_id: postId ?? null,
        comment_id: commentId ?? null,
        reason,
      });
      if (error && error.code !== "23505") throw error;
      toast.success(
        error
          ? "You already have an open report for this content."
          : "Report submitted for review.",
      );
      setOpen(false);
    } catch {
      toast.error("Could not submit your report.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button
        type="button"
        className="text-xs text-inksoft underline-link"
        onClick={() => {
          if (!user) {
            toast.error("Sign in to report content.");
            return;
          }
          setOpen((value) => !value);
        }}
        aria-expanded={open}
      >
        Report
      </button>
      {open && user && (
        <div className="mt-3 rounded-xl border border-line bg-background p-4">
          <label className="block text-xs">
            Reason for reporting
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              disabled={busy}
              className="mt-2 block w-full rounded-lg border border-line bg-background p-2 text-sm"
            >
              {REPORT_REASONS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <div className="mt-3 flex gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void submit()}
              className="rounded-full bg-ink px-4 py-2 text-xs text-background disabled:opacity-50"
            >
              {busy ? "Submitting…" : "Submit report"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setOpen(false)}
              className="text-xs underline-link"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
