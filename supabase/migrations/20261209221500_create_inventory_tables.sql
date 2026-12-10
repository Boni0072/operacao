CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  color text NOT NULL DEFAULT '#6366f1',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  contact text,
  phone text,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sku text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  category jsonb NOT NULL DEFAULT '{"id":"","name":"Sem categoria","color":"#6366f1"}'::jsonb,
  supplier jsonb NOT NULL DEFAULT '{"id":"","name":"Sem fornecedor"}'::jsonb,
  "purchasePrice" numeric(12, 2) NOT NULL DEFAULT 0 CHECK ("purchasePrice" >= 0),
  "salePrice" numeric(12, 2) NOT NULL DEFAULT 0 CHECK ("salePrice" >= 0),
  unit text NOT NULL DEFAULT 'un',
  "currentStock" integer NOT NULL DEFAULT 0 CHECK ("currentStock" >= 0),
  "minStock" integer NOT NULL DEFAULT 0 CHECK ("minStock" >= 0),
  "maxStock" integer CHECK ("maxStock" IS NULL OR "maxStock" >= 0),
  location jsonb NOT NULL DEFAULT '{"warehouse":"Principal","aisle":"A","shelf":"1"}'::jsonb,
  "isActive" boolean NOT NULL DEFAULT true,
  "operatorStatus" text,
  images text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "productId" uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('entrada', 'saida', 'ajuste')),
  quantity integer NOT NULL,
  "previousStock" integer NOT NULL,
  "newStock" integer NOT NULL,
  reason text NOT NULL,
  "userId" text NOT NULL,
  "userName" text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_name ON public.products(name);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products USING gin ((category -> 'id'));
CREATE INDEX IF NOT EXISTS idx_products_supplier_id ON public.products USING gin ((supplier -> 'id'));
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON public.stock_movements("productId");

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "categories_select_authenticated" ON public.categories;
CREATE POLICY "categories_select_authenticated" ON public.categories
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "categories_insert_authenticated" ON public.categories;
CREATE POLICY "categories_insert_authenticated" ON public.categories
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "categories_update_authenticated" ON public.categories;
CREATE POLICY "categories_update_authenticated" ON public.categories
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "categories_delete_authenticated" ON public.categories;
CREATE POLICY "categories_delete_authenticated" ON public.categories
  FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "suppliers_select_authenticated" ON public.suppliers;
CREATE POLICY "suppliers_select_authenticated" ON public.suppliers
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "suppliers_insert_authenticated" ON public.suppliers;
CREATE POLICY "suppliers_insert_authenticated" ON public.suppliers
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "suppliers_update_authenticated" ON public.suppliers;
CREATE POLICY "suppliers_update_authenticated" ON public.suppliers
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "suppliers_delete_authenticated" ON public.suppliers;
CREATE POLICY "suppliers_delete_authenticated" ON public.suppliers
  FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "products_select_authenticated" ON public.products;
CREATE POLICY "products_select_authenticated" ON public.products
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "products_insert_authenticated" ON public.products;
CREATE POLICY "products_insert_authenticated" ON public.products
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "products_update_authenticated" ON public.products;
CREATE POLICY "products_update_authenticated" ON public.products
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "products_delete_authenticated" ON public.products;
CREATE POLICY "products_delete_authenticated" ON public.products
  FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "stock_movements_select_authenticated" ON public.stock_movements;
CREATE POLICY "stock_movements_select_authenticated" ON public.stock_movements
  FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "stock_movements_insert_authenticated" ON public.stock_movements;
CREATE POLICY "stock_movements_insert_authenticated" ON public.stock_movements
  FOR INSERT TO authenticated WITH CHECK (true);

NOTIFY pgrst, 'reload schema';
