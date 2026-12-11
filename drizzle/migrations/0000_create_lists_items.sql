CREATE TABLE public.lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100 AND name = btrim(name)),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  text text NOT NULL CHECK (char_length(btrim(text)) BETWEEN 1 AND 500 AND text = btrim(text)),
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lists_user_id_idx ON public.lists (user_id, created_at DESC);
CREATE INDEX items_list_id_idx ON public.items (list_id);
CREATE INDEX items_user_id_idx ON public.items (user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lists, public.items TO authenticated;
GRANT ALL ON public.lists, public.items TO service_role;

ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "lists select own" ON public.lists FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "lists insert own" ON public.lists FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "lists update own" ON public.lists FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "lists delete own" ON public.lists FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE POLICY "items select own" ON public.items FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "items insert own" ON public.items FOR INSERT TO authenticated WITH CHECK (
  user_id = (select auth.uid())
  AND EXISTS (SELECT 1 FROM public.lists l WHERE l.id = list_id AND l.user_id = (select auth.uid()))
);
CREATE POLICY "items update own" ON public.items FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (
  user_id = (select auth.uid())
  AND EXISTS (SELECT 1 FROM public.lists l WHERE l.id = list_id AND l.user_id = (select auth.uid()))
);
CREATE POLICY "items delete own" ON public.items FOR DELETE TO authenticated USING (user_id = (select auth.uid()));