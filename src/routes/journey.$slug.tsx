import { createFileRoute, Link } from "@tanstack/react-router";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Container, SiteLayout } from "@/components/site/SiteLayout";
import { SafeArticle } from "@/components/site/SafeArticle";
import { useAuth } from "@/hooks/useAuth";
import { categoryLabel } from "@/lib/categories";
import {
  addMilestone,
  deleteMilestone,
  fetchJourney,
  fetchJourneyUpdates,
  fetchMilestones,
  isFollowingJourney,
  setJourneyFollow,
  toggleMilestone,
  type Journey,
  type Milestone,
} from "@/lib/journeys";
import { JourneyUpdateForm } from "@/components/site/JourneyUpdateForm";
import { publishJourneyDraft } from "@/lib/journeys";
import { journeyDay } from "@/lib/journey-timeline";

export const Route = createFileRoute("/journey/$slug")({
  head: () => ({
    meta: [{ title: "Founder journey — The Founder" }, { name: "robots", content: "noindex" }],
  }),
  component: JourneyPage,
});

function JourneyPage() {
  const { slug } = Route.useParams();
  const { user, loading } = useAuth();
  const query = useQuery({
    queryKey: ["journey", slug, user?.id ?? "guest"],
    queryFn: () => fetchJourney(slug),
    enabled: !loading,
    staleTime: 0,
  });
  return (
    <SiteLayout>
      <Container className="max-w-4xl py-12">
        {loading || query.isPending ? (
          <p>Loading journey…</p>
        ) : query.isError ? (
          <p role="alert">
            Could not load journey. <button onClick={() => void query.refetch()}>Retry</button>
          </p>
        ) : !query.data ? (
          <p>Journey not found or private.</p>
        ) : (
          <JourneyDetail
            key={query.data.id + ":" + (user?.id ?? "guest")}
            journey={query.data}
            userId={user?.id}
          />
        )}
      </Container>
    </SiteLayout>
  );
}

function JourneyDetail({ journey, userId }: { journey: Journey; userId?: string | undefined }) {
  const owner = journey.author_id === userId;
  const qc = useQueryClient();
  const scope = userId ?? "guest";
  const updates = useInfiniteQuery({
    queryKey: ["journey-updates", journey.id, scope],
    queryFn: ({ pageParam }) => fetchJourneyUpdates(journey.id, pageParam, owner),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.length === 20 ? pages.length * 20 : undefined),
  });
  const milestones = useQuery({
    queryKey: ["journey-milestones", journey.id, scope],
    queryFn: () => fetchMilestones(journey.id),
  });
  const follow = useQuery({
    queryKey: ["journey-follow", journey.id, scope],
    queryFn: () => isFollowingJourney(journey.id, userId!),
    enabled: Boolean(userId && !owner && journey.visibility === "public"),
  });
  const changeFollow = useMutation({
    mutationFn: () => setJourneyFollow(journey.id, userId!, !follow.data),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["journey-follow", journey.id, scope] });
      await qc.invalidateQueries({ queryKey: ["followed-journeys", scope] });
    },
  });
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const refresh = () =>
    qc.invalidateQueries({ queryKey: ["journey-milestones", journey.id, scope] });
  const milestoneAction = useMutation({
    mutationFn: async (
      action: { kind: "add" } | { kind: "toggle" | "delete"; item: Milestone },
    ) => {
      if (action.kind === "add") await addMilestone(journey.id, title, date);
      else if (action.kind === "toggle") await toggleMilestone(action.item);
      else await deleteMilestone(action.item);
    },
    onSuccess: async (_, action) => {
      if (action.kind === "add") {
        setTitle("");
        setDate("");
      }
      await refresh();
    },
  });
  const items = milestones.data ?? [];
  const done = items.filter((item) => item.completed_at).length;
  const entries = updates.data?.pages.flat() ?? [];
  const publish = useMutation({
    mutationFn: (id: string) => publishJourneyDraft(id, journey.id, userId!),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["journey-updates", journey.id] });
    },
  });
  return (
    <>
      <p className="text-xs uppercase tracking-widest text-ember">
        {categoryLabel(journey.category)} · {journey.status} · {journey.visibility}
      </p>
      <h1 className="mt-4 break-words font-display text-5xl">{journey.title}</h1>
      <p className="mt-4 whitespace-pre-wrap break-words text-inksoft">{journey.description}</p>
      <p className="mt-4 text-sm">
        Started {journey.start_date}
        {journey.target_date ? " · Target " + journey.target_date : ""}
      </p>
      {journey.goal && (
        <div className="mt-6 rounded-2xl border border-line p-5">
          <p className="text-xs uppercase tracking-widest text-ember">The goal</p>
          <p className="mt-2 whitespace-pre-wrap break-words">{journey.goal}</p>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        {owner ? (
          <Link to="/my-journeys" className="rounded-full border border-line px-5 py-2">
            Manage journeys
          </Link>
        ) : userId &&
          journey.visibility === "public" &&
          (journey.status !== "archived" || follow.data) ? (
          <button
            disabled={follow.isPending || follow.isError || changeFollow.isPending}
            onClick={() => changeFollow.mutate()}
            className="rounded-full bg-ink px-5 py-2 text-background"
          >
            {follow.data ? "Unfollow" : "Follow journey"}
          </button>
        ) : !userId && journey.status !== "archived" ? (
          <Link to="/auth" className="underline-link">
            Sign in to follow
          </Link>
        ) : null}
        {(follow.isError || changeFollow.isError) && (
          <p role="alert">Follow status could not be updated.</p>
        )}
      </div>
      <section className="mt-10 rounded-2xl border border-line p-5 sm:p-8">
        <h2 className="font-display text-2xl">Milestones</h2>
        {milestones.isPending ? (
          <p>Loading goals…</p>
        ) : milestones.isError ? (
          <p role="alert">Goals could not load.</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-inksoft">
              {done} of {items.length} completed{items.length === 200 ? " (first 200)" : ""}
            </p>
            <progress
              aria-label="Milestones completed"
              className="mt-3 w-full"
              max={items.length || 1}
              value={done}
            />
            {items.map((item) => (
              <div
                key={item.id}
                className="mt-4 flex flex-wrap items-center gap-3 border-b border-line pb-3"
              >
                {owner ? (
                  <input
                    type="checkbox"
                    aria-label={"Complete " + item.title}
                    checked={Boolean(item.completed_at)}
                    disabled={milestoneAction.isPending}
                    onChange={() => milestoneAction.mutate({ kind: "toggle", item })}
                  />
                ) : (
                  <span aria-label={item.completed_at ? "Completed" : "Pending"}>
                    {item.completed_at ? "✓" : "○"}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="break-words">{item.title}</p>
                  {item.target_date && <p className="text-xs text-inksoft">{item.target_date}</p>}
                </div>
                {owner && (
                  <button
                    disabled={milestoneAction.isPending}
                    className="text-xs underline-link"
                    onClick={() => {
                      if (window.confirm("Delete this milestone?"))
                        milestoneAction.mutate({ kind: "delete", item });
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
            {owner && items.length < 200 && (
              <form
                className="mt-6 grid gap-3 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (title.trim() && !milestoneAction.isPending)
                    milestoneAction.mutate({ kind: "add" });
                }}
              >
                <label className="grid gap-1 text-sm">
                  New milestone
                  <input
                    required
                    maxLength={150}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="rounded-lg border border-line bg-background p-3"
                  />
                </label>
                <label className="grid gap-1 text-sm">
                  Target date
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="rounded-lg border border-line bg-background p-3"
                  />
                </label>
                <button
                  disabled={milestoneAction.isPending}
                  className="rounded-full bg-ink px-5 py-2 text-background"
                >
                  Add milestone
                </button>
              </form>
            )}
            {milestoneAction.isError && (
              <p role="alert" className="mt-3 text-sm">
                Could not save milestone. Try again.
              </p>
            )}
          </>
        )}
      </section>
      <section className="mt-12">
        <h2 className="font-display text-3xl">Progress timeline</h2>
        {owner && userId && journey.status !== "archived" && (
          <JourneyUpdateForm journey={journey} userId={userId} />
        )}
        {publish.isError && <p role="alert">Could not publish draft.</p>}
        {updates.isPending ? (
          <p className="mt-4">Loading updates…</p>
        ) : updates.isError && !entries.length ? (
          <p role="alert">Updates could not load.</p>
        ) : !entries.length ? (
          <p className="mt-4 text-inksoft">No updates yet.</p>
        ) : (
          entries.map((entry) => (
            <article key={entry.id} className="mt-6 border-l-2 border-line pl-5">
              <p className="text-xs uppercase tracking-widest text-ember">
                {entry.journey_entry_date} · Day{" "}
                {journeyDay(journey.start_date, entry.journey_entry_date ?? journey.start_date)} ·{" "}
                {entry.update_type}
              </p>
              <h3 className="mt-2 font-display text-2xl">{entry.title}</h3>
              <SafeArticle html={entry.content} />
              {entry.status === "draft" && owner && journey.status !== "archived" && (
                <button
                  disabled={publish.isPending}
                  onClick={() => {
                    if (window.confirm("Publish this update to the journey?"))
                      publish.mutate(entry.id);
                  }}
                  className="mt-3 rounded-full border border-line px-4 py-2 text-sm"
                >
                  Publish draft
                </button>
              )}
              {entry.status === "draft" && (
                <p className="text-xs text-inksoft">Draft · only you can see this</p>
              )}
            </article>
          ))
        )}
        {updates.hasNextPage && (
          <button
            className="mt-5 rounded-full border border-line px-4 py-2"
            disabled={updates.isFetchingNextPage}
            onClick={() => void updates.fetchNextPage()}
          >
            Load more updates
          </button>
        )}
      </section>
    </>
  );
}
