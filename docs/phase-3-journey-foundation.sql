-- Proposed Phase 3 foundation. Do not install until dependent visibility paths are audited.
BEGIN;
CREATE TABLE public.journeys (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 3 AND 150),
 slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug)<=180),
 description text NOT NULL DEFAULT '' CHECK (length(description)<=5000),
 goal text NOT NULL DEFAULT '' CHECK (length(goal)<=2000),
 category public.post_category NOT NULL,
 status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','paused','completed','archived')),
 visibility text NOT NULL DEFAULT 'private' CHECK(visibility IN ('public','private')),
 start_date date NOT NULL DEFAULT current_date,
 target_date date CHECK(target_date>=start_date),
 completed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(id,author_id),
 CHECK (status<>'completed' OR completed_at IS NOT NULL)
);
CREATE INDEX journeys_author_idx ON public.journeys(author_id);
CREATE INDEX journeys_discover_idx ON public.journeys(created_at DESC,id) WHERE visibility='public' AND status<>'archived';
CREATE TABLE public.journey_milestones (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 journey_id uuid NOT NULL REFERENCES public.journeys(id) ON DELETE CASCADE,
 title text NOT NULL CHECK(length(btrim(title)) BETWEEN 1 AND 150),
 description text NOT NULL DEFAULT '' CHECK(length(description)<=2000),
 target_date date,
 completed_at timestamptz,
 position integer NOT NULL DEFAULT 0 CHECK(position>=0),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX journey_milestones_order_idx ON public.journey_milestones(journey_id,position,id);
CREATE TABLE public.journey_follows (
 journey_id uuid NOT NULL REFERENCES public.journeys(id) ON DELETE CASCADE,
 follower_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(journey_id,follower_id)
);
CREATE INDEX journey_follows_member_idx ON public.journey_follows(follower_id,created_at DESC);
ALTER TABLE public.journeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journey_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journey_follows ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.journeys,public.journey_milestones,public.journey_follows FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.journeys,public.journey_milestones TO anon,authenticated;
GRANT INSERT(author_id,title,slug,description,goal,category,status,visibility,start_date,target_date,completed_at) ON public.journeys TO authenticated;
GRANT UPDATE(title,description,goal,category,status,visibility,start_date,target_date,completed_at) ON public.journeys TO authenticated;
GRANT INSERT(journey_id,title,description,target_date,completed_at,position), UPDATE(title,description,target_date,completed_at,position), DELETE ON public.journey_milestones TO authenticated;
GRANT SELECT,DELETE ON public.journey_follows TO authenticated;
GRANT INSERT(journey_id,follower_id) ON public.journey_follows TO authenticated;
CREATE POLICY journeys_read ON public.journeys FOR SELECT USING (visibility='public' OR author_id=(SELECT auth.uid()));
CREATE POLICY journeys_insert ON public.journeys FOR INSERT TO authenticated WITH CHECK(author_id=(SELECT auth.uid()));
CREATE POLICY journeys_update ON public.journeys FOR UPDATE TO authenticated USING(author_id=(SELECT auth.uid())) WITH CHECK(author_id=(SELECT auth.uid()));
CREATE POLICY milestones_read ON public.journey_milestones FOR SELECT USING(EXISTS(SELECT 1 FROM public.journeys j WHERE j.id=journey_id));
CREATE POLICY milestones_owner ON public.journey_milestones FOR ALL TO authenticated USING(EXISTS(SELECT 1 FROM public.journeys j WHERE j.id=journey_id AND j.author_id=(SELECT auth.uid()))) WITH CHECK(EXISTS(SELECT 1 FROM public.journeys j WHERE j.id=journey_id AND j.author_id=(SELECT auth.uid())));
CREATE POLICY journey_follows_read ON public.journey_follows FOR SELECT TO authenticated USING(follower_id=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.journeys j WHERE j.id=journey_id AND j.visibility='public'));
CREATE POLICY journey_follows_insert ON public.journey_follows FOR INSERT TO authenticated WITH CHECK(follower_id=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.journeys j WHERE j.id=journey_id AND j.visibility='public' AND j.status<>'archived' AND j.author_id<>follower_id));
CREATE POLICY journey_follows_delete ON public.journey_follows FOR DELETE TO authenticated USING(follower_id=(SELECT auth.uid()));
ALTER TABLE public.posts ADD COLUMN journey_id uuid, ADD COLUMN update_type text, ADD COLUMN journey_entry_date date;
ALTER TABLE public.posts ADD CONSTRAINT posts_journey_owner_fk FOREIGN KEY(journey_id,author_id) REFERENCES public.journeys(id,author_id) ON DELETE RESTRICT;
ALTER TABLE public.posts ADD CONSTRAINT posts_journey_fields CHECK ((journey_id IS NULL AND update_type IS NULL AND journey_entry_date IS NULL) OR (journey_id IS NOT NULL AND update_type IS NOT NULL AND update_type IN ('progress','achievement','challenge','reflection') AND journey_entry_date IS NOT NULL));
CREATE INDEX posts_journey_timeline_idx ON public.posts(journey_id,journey_entry_date DESC,id) WHERE journey_id IS NOT NULL;
-- No client write grants for journey fields until the editor and downstream privacy audit are ready.
-- Restrictive SELECT policies cannot be bypassed by existing permissive admin policies.
CREATE POLICY posts_journey_visibility ON public.posts AS RESTRICTIVE FOR SELECT TO anon,authenticated USING(journey_id IS NULL OR EXISTS(SELECT 1 FROM public.journeys j WHERE j.id=journey_id));
COMMIT;
