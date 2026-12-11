import { createFileRoute, Link } from "@tanstack/react-router";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { useAuth } from "@/hooks/useAuth";
import { CATEGORIES, categoryLabel, type CategorySlug } from "@/lib/categories";
import { fetchMyJourneys, saveJourney, type Journey } from "@/lib/journeys";
import {
  JOURNEY_STATUSES,
  validateJourney,
  type JourneyForm,
  type JourneyStatus,
} from "@/lib/journey-form";

export const Route = createFileRoute("/my-journeys")({
  head: () => ({
    meta: [{ title: "My journeys — The Founder" }, { name: "robots", content: "noindex" }],
  }),
  component: MyJourneys,
});

const field = "w-full rounded-lg border border-line bg-background p-3 text-sm";
function initialForm(journey?: Journey): JourneyForm {
  return {
    title: journey?.title ?? "",
    description: journey?.description ?? "",
    goal: journey?.goal ?? "",
    category: journey?.category ?? "journeys",
    visibility: journey?.visibility === "public" ? "public" : "private",
    status: (journey?.status ?? "active") as JourneyStatus,
    start_date: journey?.start_date ?? new Date().toLocaleDateString("en-CA"),
    target_date: journey?.target_date ?? "",
  };
}

function MyJourneys() {
  const { user, loading } = useAuth();
  return (
    <SiteLayout>
      <Container className="py-14">
        <p className="text-xs uppercase tracking-widest text-ember">Document the process</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">My journeys</h1>
        <p className="mt-3 text-inksoft">
          Set a goal, build consistently, and record what you learn.
        </p>
        {loading ? (
          <p className="mt-8">Loading…</p>
        ) : user ? (
          <JourneyManager key={user.id} userId={user.id} />
        ) : (
          <p className="mt-8">
            <Link to="/auth" className="underline-link text-ember">
              Sign in
            </Link>{" "}
            to start your journey.
          </p>
        )}
      </Container>
    </SiteLayout>
  );
}

function JourneyManager({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Journey | "new" | null>(null);
  const query = useInfiniteQuery({
    queryKey: ["my-journeys", userId],
    queryFn: ({ pageParam }) => fetchMyJourneys(userId, pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.length === 20 ? pages.length * 20 : undefined),
  });
  const journeys = query.data?.pages.flat() ?? [];
  return (
    <div className="mt-8 space-y-8">
      <button
        type="button"
        onClick={() => setEditing("new")}
        disabled={editing !== null}
        className="rounded-full bg-ink px-5 py-3 text-sm text-background disabled:opacity-50"
      >
        Start a journey
      </button>
      {editing && (
        <JourneyEditor
          key={editing === "new" ? "new" : editing.id}
          userId={userId}
          journey={editing === "new" ? undefined : editing}
          close={() => setEditing(null)}
          saved={async () => {
            await qc.invalidateQueries({ queryKey: ["my-journeys", userId] });
            await qc.invalidateQueries({ queryKey: ["journeys"] });
            setEditing(null);
          }}
        />
      )}
      {query.isPending ? (
        <p>Loading journeys…</p>
      ) : query.isError && !journeys.length ? (
        <p role="alert">
          Journeys could not load.{" "}
          <button type="button" onClick={() => void query.refetch()} className="underline-link">
            Retry
          </button>
        </p>
      ) : !journeys.length ? (
        <p className="rounded-xl border border-line p-8 text-inksoft">
          Your first journey begins with a goal.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {journeys.map((journey) => (
            <article key={journey.id} className="rounded-2xl border border-line bg-card p-6">
              <p className="text-xs uppercase tracking-widest text-ember">
                {categoryLabel(journey.category)}
              </p>
              <h2 className="mt-2 break-words font-display text-2xl">{journey.title}</h2>
              <p className="mt-2 text-xs capitalize text-inksoft">
                {journey.status} · {journey.visibility}
              </p>
              <p className="mt-4 whitespace-pre-wrap break-words text-sm">
                {journey.goal || journey.description || "No goal added yet."}
              </p>
              <p className="mt-4 text-xs text-inksoft">
                Started {journey.start_date}
                {journey.target_date ? " · Target " + journey.target_date : ""}
              </p>
              <Link
                to="/journey/$slug"
                params={{ slug: journey.slug }}
                className="mt-5 mr-3 inline-block rounded-full border border-line px-4 py-2 text-sm"
              >
                View timeline
              </Link>
              <button
                type="button"
                disabled={editing !== null}
                onClick={() => setEditing(journey)}
                className="mt-5 rounded-full border border-line px-4 py-2 text-sm disabled:opacity-50"
              >
                Edit journey
              </button>
            </article>
          ))}
        </div>
      )}
      {query.hasNextPage && (
        <button
          type="button"
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
          className="rounded-full border border-line px-4 py-2"
        >
          {query.isFetchingNextPage ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}

function JourneyEditor({
  userId,
  journey,
  close,
  saved,
}: {
  userId: string;
  journey?: Journey | undefined;
  close: () => void;
  saved: () => Promise<void>;
}) {
  const [form, setForm] = useState(() => initialForm(journey));
  const [issue, setIssue] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: () => saveJourney(userId, form, journey),
    onSuccess: saved,
    onError: () => setIssue("Could not save your journey. Please retry."),
  });
  function change<K extends keyof JourneyForm>(key: K, value: JourneyForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setIssue(null);
  }
  return (
    <form
      className="max-w-3xl rounded-2xl border border-line bg-card p-5 sm:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        const error = validateJourney(form);
        if (error) {
          setIssue(error);
          return;
        }
        if (
          form.visibility === "public" &&
          journey?.visibility !== "public" &&
          !window.confirm("Make this journey public? Its information may be visible to anyone.")
        )
          return;
        if (!mutation.isPending) mutation.mutate();
      }}
    >
      <h2 className="font-display text-2xl">{journey ? "Edit journey" : "Start your journey"}</h2>
      <fieldset disabled={mutation.isPending} className="mt-6 grid gap-5">
        <label className="grid gap-2 text-sm">
          Title
          <input
            className={field}
            required
            minLength={3}
            maxLength={150}
            value={form.title}
            onChange={(event) => change("title", event.target.value)}
          />
        </label>
        <label className="grid gap-2 text-sm">
          Description
          <textarea
            className={field}
            rows={4}
            maxLength={5000}
            value={form.description}
            onChange={(event) => change("description", event.target.value)}
          />
        </label>
        <label className="grid gap-2 text-sm">
          Goal
          <textarea
            className={field}
            rows={3}
            maxLength={2000}
            value={form.goal}
            onChange={(event) => change("goal", event.target.value)}
          />
        </label>
        <label className="grid gap-2 text-sm">
          Category
          <select
            className={field}
            value={form.category}
            onChange={(event) => change("category", event.target.value as CategorySlug)}
          >
            {CATEGORIES.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm">
            Start date
            <input
              type="date"
              required
              className={field}
              value={form.start_date}
              onChange={(event) => change("start_date", event.target.value)}
            />
          </label>
          <label className="grid gap-2 text-sm">
            Target date (optional)
            <input
              type="date"
              min={form.start_date}
              className={field}
              value={form.target_date}
              onChange={(event) => change("target_date", event.target.value)}
            />
          </label>
          <label className="grid gap-2 text-sm">
            Visibility
            <select
              className={field}
              value={form.visibility}
              onChange={(event) =>
                change("visibility", event.target.value as JourneyForm["visibility"])
              }
            >
              <option value="private">Private — only you</option>
              <option value="public">Public — everyone</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm">
            Status
            <select
              className={field}
              value={form.status}
              onChange={(event) => change("status", event.target.value as JourneyStatus)}
            >
              {JOURNEY_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="text-xs text-inksoft">
          Archiving preserves your work. Public archived journeys remain readable but are excluded
          from discovery.
        </p>
        {issue && (
          <p role="alert" className="text-sm text-destructive">
            {issue}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm text-background">
            {mutation.isPending ? "Saving…" : "Save journey"}
          </button>
          <button
            type="button"
            onClick={close}
            className="rounded-full border border-line px-5 py-3 text-sm"
          >
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  );
}
