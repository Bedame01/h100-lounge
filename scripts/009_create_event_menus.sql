-- Create the regular and VIP event menu tables without changing existing menu tables.

ALTER TABLE public.categories
  DROP CONSTRAINT IF EXISTS categories_category_type_check;

ALTER TABLE public.categories
  ADD CONSTRAINT categories_category_type_check
  CHECK (category_type IN ('regular', 'cocktails', 'mocktails', 'event'));

CREATE TABLE IF NOT EXISTS public.menu_items_event (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image_url TEXT,
  is_available BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_highlighted BOOLEAN NOT NULL DEFAULT false,
  size_options JSONB,
  badges TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.menu_items_event_vip (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image_url TEXT,
  is_available BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_highlighted BOOLEAN NOT NULL DEFAULT false,
  size_options JSONB,
  badges TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.menu_items_event
  ADD COLUMN IF NOT EXISTS is_highlighted BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS size_options JSONB,
  ADD COLUMN IF NOT EXISTS badges TEXT[];

ALTER TABLE public.menu_items_event_vip
  ADD COLUMN IF NOT EXISTS is_highlighted BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS size_options JSONB,
  ADD COLUMN IF NOT EXISTS badges TEXT[];

CREATE INDEX IF NOT EXISTS idx_menu_items_event_category_id
  ON public.menu_items_event(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_event_display_order
  ON public.menu_items_event(display_order);
CREATE UNIQUE INDEX IF NOT EXISTS uq_menu_items_event_category_name
  ON public.menu_items_event(category_id, lower(name));

CREATE INDEX IF NOT EXISTS idx_menu_items_event_vip_category_id
  ON public.menu_items_event_vip(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_event_vip_display_order
  ON public.menu_items_event_vip(display_order);
CREATE UNIQUE INDEX IF NOT EXISTS uq_menu_items_event_vip_category_name
  ON public.menu_items_event_vip(category_id, lower(name));

ALTER TABLE public.menu_items_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items_event_vip ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view regular event menu items" ON public.menu_items_event
  FOR SELECT USING (true);
CREATE POLICY "Only admins can insert regular event menu items" ON public.menu_items_event
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND (raw_user_meta_data->>'is_admin')::boolean = true
    )
  );
CREATE POLICY "Only admins can update regular event menu items" ON public.menu_items_event
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND (raw_user_meta_data->>'is_admin')::boolean = true
    )
  );
CREATE POLICY "Only admins can delete regular event menu items" ON public.menu_items_event
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND (raw_user_meta_data->>'is_admin')::boolean = true
    )
  );

CREATE POLICY "Anyone can view VIP event menu items" ON public.menu_items_event_vip
  FOR SELECT USING (true);
CREATE POLICY "Only admins can insert VIP event menu items" ON public.menu_items_event_vip
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND (raw_user_meta_data->>'is_admin')::boolean = true
    )
  );
CREATE POLICY "Only admins can update VIP event menu items" ON public.menu_items_event_vip
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND (raw_user_meta_data->>'is_admin')::boolean = true
    )
  );
CREATE POLICY "Only admins can delete VIP event menu items" ON public.menu_items_event_vip
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND (raw_user_meta_data->>'is_admin')::boolean = true
    )
  );
