import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createJourneyUpdate, type Journey } from "@/lib/journeys";
import { UPDATE_TYPES, type UpdateType } from "@/lib/journey-timeline";

export function JourneyUpdateForm({ journey, userId }: { journey: Journey; userId: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<UpdateType>("progress");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: (status: "draft" | "published") =>
      createJourneyUpdate(journey, userId, title, body, type, date, status),
    onSuccess: async () => {
      setTitle("");
      setBody("");
      setOpen(false);
      await qc.invalidateQueries({ queryKey: ["journey-updates", journey.id] });
    },
  });
  const field = "w-full rounded-lg border border-line bg-background p-3 text-sm";
  if (!open)
    return (
      <button
        className="mt-4 rounded-full bg-ink px-5 py-2 text-background"
        onClick={() => setOpen(true)}
      >
        Add update
      </button>
    );
  return (
    <form
      className="mt-5 grid gap-4 rounded-2xl border border-line p-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (
          !mutation.isPending &&
          (journey.visibility !== "public" || window.confirm("Publish this update publicly?"))
        )
          mutation.mutate("published");
      }}
    >
      <h3 className="font-display text-2xl">New progress update</h3>
      <p className="text-sm text-inksoft">
        Text-only updates protect private content. Image attachments are not supported in this
        editor yet.
      </p>
      <fieldset className="grid gap-4" disabled={mutation.isPending}>
        <label className="grid gap-1 text-sm">
          Title
          <input
            className={field}
            required
            minLength={3}
            maxLength={150}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Update
          <textarea
            className={field}
            required
            rows={7}
            maxLength={20000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            Type
            <select
              className={field}
              value={type}
              onChange={(e) => setType(e.target.value as UpdateType)}
            >
              {UPDATE_TYPES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Entry date
            <input
              className={field}
              required
              type="date"
              min={journey.start_date}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>
        {mutation.isError && (
          <p role="alert">Could not save the update. Check the fields and try again.</p>
        )}
        <div className="flex flex-wrap gap-3">
          <button className="rounded-full bg-ink px-5 py-2 text-background" type="submit">
            Publish update
          </button>
          <button
            className="rounded-full border border-line px-5 py-2"
            type="button"
            disabled={title.trim().length < 3 || !body.trim()}
            onClick={() => mutation.mutate("draft")}
          >
            Save draft
          </button>
          <button
            className="rounded-full border border-line px-5 py-2"
            type="button"
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  );
}
