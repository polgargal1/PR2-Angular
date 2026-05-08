-- Run this entire script in the Supabase SQL Editor

-- 1. Table: categories
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Service role full access categories" ON categories USING (true) WITH CHECK (true);
CREATE INDEX idx_categories_slug ON categories(slug);

-- 2. Table: products
CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE RESTRICT,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  price numeric(10,2) NOT NULL CHECK (price > 0),
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url text,
  brand text,
  sizes text[] DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_timestamp_products
BEFORE UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION trigger_set_timestamp();

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read active products" ON products FOR SELECT USING (is_active = true);
CREATE POLICY "Service role full access products" ON products USING (true) WITH CHECK (true);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_active ON products(is_active);

-- 3. Tables: orders & order_items
CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  total_amount numeric(10,2) NOT NULL CHECK (total_amount >= 0),
  shipping_address text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TRIGGER set_timestamp_orders
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION trigger_set_timestamp();

CREATE TABLE order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(10,2) NOT NULL CHECK (unit_price > 0),
  size text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Service role full access orders" ON orders USING (true) WITH CHECK (true);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own order items" ON order_items FOR SELECT USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));
CREATE POLICY "Users insert own order items" ON order_items FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));
CREATE POLICY "Service role full access order items" ON order_items USING (true) WITH CHECK (true);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);

-- 4. RPC Functions
CREATE OR REPLACE FUNCTION soft_delete_product(product_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE products SET is_active = false WHERE id = product_id;
END;
$$;

CREATE OR REPLACE FUNCTION insert_product(
  p_name text, p_price numeric, p_category_id uuid, p_description text, 
  p_stock integer, p_brand text, p_sizes text[], p_image_url text
)
RETURNS products
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_product products;
  v_slug text;
BEGIN
  v_slug := lower(regexp_replace(p_name, '[^a-zA-Z0-9]+', '-', 'g'));
  INSERT INTO products (name, price, category_id, description, stock, brand, sizes, image_url, slug)
  VALUES (p_name, p_price, p_category_id, p_description, p_stock, p_brand, p_sizes, p_image_url, v_slug)
  RETURNING * INTO v_product;
  RETURN v_product;
END;
$$;

CREATE OR REPLACE FUNCTION update_product(
  p_id uuid, p_name text, p_description text, p_price numeric, 
  p_stock integer, p_brand text, p_category_id uuid, p_sizes text[], 
  p_image_url text, p_is_active boolean
)
RETURNS products
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_product products;
BEGIN
  UPDATE products SET
    name = COALESCE(p_name, name),
    description = COALESCE(p_description, description),
    price = COALESCE(p_price, price),
    stock = COALESCE(p_stock, stock),
    brand = COALESCE(p_brand, brand),
    category_id = COALESCE(p_category_id, category_id),
    sizes = COALESCE(p_sizes, sizes),
    image_url = COALESCE(p_image_url, image_url),
    is_active = COALESCE(p_is_active, is_active)
  WHERE id = p_id
  RETURNING * INTO v_product;
  RETURN v_product;
END;
$$;

CREATE OR REPLACE FUNCTION get_all_orders()
RETURNS SETOF orders
LANGUAGE sql SECURITY DEFINER AS $$
  SELECT * FROM orders ORDER BY created_at DESC;
$$;

CREATE OR REPLACE FUNCTION update_order_status(p_order_id uuid, p_status text)
RETURNS orders
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_order orders;
BEGIN
  UPDATE orders SET status = p_status WHERE id = p_order_id
  RETURNING * INTO v_order;
  RETURN v_order;
END;
$$;

-- 5. Test Data
INSERT INTO categories (name, slug, description) VALUES
('Running', 'running', 'Zapatillas para correr'),
('Basketball', 'basketball', 'Zapatillas de baloncesto'),
('Lifestyle', 'lifestyle', 'Zapatillas de uso diario'),
('Training', 'training', 'Zapatillas de entrenamiento');

INSERT INTO products (name, slug, category_id, description, price, stock, brand, sizes) 
SELECT 
  'Air Zoom Pegasus', 'air-zoom-pegasus', id, 'Ideales para running diario', 120.00, 50, 'Nike', ARRAY['40', '41', '42', '43']
FROM categories WHERE slug = 'running';

INSERT INTO products (name, slug, category_id, description, price, stock, brand, sizes) 
SELECT 
  'Ultraboost 22', 'ultraboost-22', id, 'Máxima amortiguación para running', 160.00, 30, 'Adidas', ARRAY['39', '40', '41']
FROM categories WHERE slug = 'running';

INSERT INTO products (name, slug, category_id, description, price, stock, brand, sizes) 
SELECT 
  'Air Jordan 1', 'air-jordan-1', id, 'Clásico de baloncesto', 180.00, 20, 'Jordan', ARRAY['42', '43', '44']
FROM categories WHERE slug = 'basketball';

INSERT INTO products (name, slug, category_id, description, price, stock, brand, sizes) 
SELECT 
  'Curry Flow 9', 'curry-flow-9', id, 'Zapatillas ligeras de baloncesto', 150.00, 40, 'Under Armour', ARRAY['41', '42', '44']
FROM categories WHERE slug = 'basketball';

INSERT INTO products (name, slug, category_id, description, price, stock, brand, sizes) 
SELECT 
  'Air Force 1', 'air-force-1', id, 'Las clásicas de lifestyle', 110.00, 100, 'Nike', ARRAY['38', '39', '40', '41', '42', '43', '44', '45']
FROM categories WHERE slug = 'lifestyle';

INSERT INTO products (name, slug, category_id, description, price, stock, brand, sizes) 
SELECT 
  'Metcon 8', 'metcon-8', id, 'Para el gimnasio', 130.00, 60, 'Nike', ARRAY['40', '41', '42', '43']
FROM categories WHERE slug = 'training';
