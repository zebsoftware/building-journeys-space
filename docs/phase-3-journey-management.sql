-- Proposed follow-up after journey foundation.
BEGIN;
CREATE FUNCTION public.touch_journey_updated_at() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN NEW.updated_at=now(); RETURN NEW; END;
$$;
REVOKE ALL ON FUNCTION public.touch_journey_updated_at() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER journeys_touch_updated_at BEFORE UPDATE ON public.journeys FOR EACH ROW EXECUTE FUNCTION public.touch_journey_updated_at();
COMMIT;
