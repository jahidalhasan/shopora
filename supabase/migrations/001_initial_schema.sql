-- Shopora – Initial Database Schema
-- Run this migration in your Supabase project (SQL Editor).

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------
-- 1. profiles
-- ---------------------------------------------------------------------
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 2. categories
-- ---------------------------------------------------------------------
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 3. products
-- ---------------------------------------------------------------------
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  brand TEXT,
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  discount_price NUMERIC(12, 2) CHECK (discount_price >= 0 AND discount_price < price),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 4. product_images
-- ---------------------------------------------------------------------
CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 5. carts
-- ---------------------------------------------------------------------
CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 6. cart_items
-- ---------------------------------------------------------------------
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cart_id, product_id)
);

-- ---------------------------------------------------------------------
-- 7. wishlists
-- ---------------------------------------------------------------------
CREATE TABLE wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 8. wishlist_items
-- ---------------------------------------------------------------------
CREATE TABLE wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wishlist_id UUID NOT NULL REFERENCES wishlists(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (wishlist_id, product_id)
);

-- ---------------------------------------------------------------------
-- 9. addresses
-- ---------------------------------------------------------------------
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'US',
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 10. orders
-- ---------------------------------------------------------------------
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  order_number TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded', 'failed')),
  subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
  discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  shipping_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (shipping_amount >= 0),
  total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  coupon_code TEXT,
  coupon_discount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  shipping_address JSONB NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 11. order_items
-- ---------------------------------------------------------------------
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  discount_price NUMERIC(12, 2) CHECK (discount_price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 12. payments
-- ---------------------------------------------------------------------
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'sandbox',
  payment_id TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 13. reviews
-- ---------------------------------------------------------------------
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  order_item_id UUID REFERENCES order_items(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 14. coupons
-- ---------------------------------------------------------------------
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL DEFAULT 'percentage' CHECK (type IN ('percentage', 'fixed')),
  value NUMERIC(12, 2) NOT NULL CHECK (value >= 0),
  min_order_value NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (min_order_value >= 0),
  max_discount NUMERIC(12, 2) CHECK (max_discount >= 0),
  usage_limit INTEGER CHECK (usage_limit > 0),
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 15. coupon_usages
-- ---------------------------------------------------------------------
CREATE TABLE coupon_usages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
-- ---------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_is_featured ON products(is_featured);
CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_carts_user_id ON carts(user_id);
CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id);
CREATE INDEX idx_cart_items_product_id ON cart_items(product_id);
CREATE INDEX idx_wishlists_user_id ON wishlists(user_id);
CREATE INDEX idx_wishlist_items_wishlist_id ON wishlist_items(wishlist_id);
CREATE INDEX idx_addresses_user_id ON addresses(user_id);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_coupons_code ON coupons(code);
CREATE INDEX idx_coupons_is_active ON coupons(is_active);
CREATE INDEX idx_coupons_expires_at ON coupons(expires_at);
CREATE INDEX idx_coupon_usages_coupon_id ON coupon_usages(coupon_id);
CREATE INDEX idx_coupon_usages_user_id ON coupon_usages(user_id);
CREATE INDEX idx_inventory_transactions_product_id ON inventory_transactions(product_id);
CREATE INDEX idx_profiles_role ON profiles(role);

-- ---------------------------------------------------------------------
-- Updated-at triggers
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  FOR t IN (
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
      AND tablename IN ('profiles','categories','products','product_images',
                        'carts','cart_items','wishlists','wishlist_items',
                        'addresses','orders','order_items','payments',
                        'reviews','coupons','coupon_usages','inventory_transactions')
  ) LOOP
    EXECUTE format('
      CREATE TRIGGER update_%I_updated_at
      BEFORE UPDATE ON public.%I
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
    ', t.tablename, t.tablename);
  END LOOP;
END $$;

  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (coupon_id, user_id)
);

-- ---------------------------------------------------------------------
-- 16. inventory_transactions
-- ---------------------------------------------------------------------
CREATE TABLE inventory_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('order', 'cancel', 'restock', 'adjustment')),
  quantity INTEGER NOT NULL,
  reference_type TEXT,
  reference_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupon_usages ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;

-- Helper: is the current user an admin?
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql STABLE;

-- --- profiles ---
CREATE POLICY "Public profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can manage all profiles" ON profiles
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- --- categories ---
CREATE POLICY "Active categories are publicly viewable" ON categories
  FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage categories" ON categories
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- --- products ---
CREATE POLICY "Active products are publicly viewable" ON products
  FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage products" ON products
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- --- product_images ---
CREATE POLICY "Product images are publicly viewable" ON product_images
  FOR SELECT USING (true);
CREATE POLICY "Admins can manage product images" ON product_images
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- --- carts ---
CREATE POLICY "Users can manage their own cart" ON carts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- --- cart_items ---
CREATE POLICY "Users can manage their own cart items" ON cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM carts WHERE carts.id = cart_items.cart_id AND carts.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM carts WHERE carts.id = cart_items.cart_id AND carts.user_id = auth.uid())
  );

-- --- wishlists ---
CREATE POLICY "Users can manage their own wishlist" ON wishlists
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- --- wishlist_items ---
CREATE POLICY "Users can manage their own wishlist items" ON wishlist_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM wishlists WHERE wishlists.id = wishlist_items.wishlist_id AND wishlists.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM wishlists WHERE wishlists.id = wishlist_items.wishlist_id AND wishlists.user_id = auth.uid())
  );

-- --- addresses ---
CREATE POLICY "Users can manage their own addresses" ON addresses
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- --- orders ---
CREATE POLICY "Users can view their own orders" ON orders
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own orders" ON orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage all orders" ON orders
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- --- order_items ---
CREATE POLICY "Users can view their own order items" ON order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
  );
CREATE POLICY "Admins can manage all order items" ON order_items
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- --- payments ---
CREATE POLICY "Users can view payments for their own orders" ON payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = payments.order_id AND orders.user_id = auth.uid())
  );
CREATE POLICY "Admins can manage all payments" ON payments
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- --- reviews ---
CREATE POLICY "Reviews are publicly viewable" ON reviews
  FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create their own reviews" ON reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own reviews" ON reviews
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all reviews" ON reviews
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- --- coupons ---
CREATE POLICY "Active coupons are publicly viewable" ON coupons
  FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage coupons" ON coupons
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- --- coupon_usages ---
CREATE POLICY "Users can view their own coupon usages" ON coupon_usages
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all coupon usages" ON coupon_usages
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- --- inventory_transactions ---
CREATE POLICY "Inventory transactions are viewable by authenticated users" ON inventory_transactions
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can manage inventory transactions" ON inventory_transactions
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- ---------------------------------------------------------------------
-- Secure server-side functions (SECURITY DEFINER)
-- ---------------------------------------------------------------------

-- Place an order atomically: validates stock, decrements inventory,
-- creates order items, records transactions, clears the cart.
CREATE OR REPLACE FUNCTION shopora_create_order(
  p_shipping_address JSONB,
  p_coupon_code TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_cart_id UUID;
  v_order_id UUID;
  v_order_number TEXT;
  v_subtotal NUMERIC(12,2) := 0;
  v_coupon_id UUID;
  v_coupon_discount NUMERIC(12,2) := 0;
  v_shipping NUMERIC(12,2) := 0;
  v_total NUMERIC(12,2) := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT id INTO v_cart_id FROM carts WHERE user_id = v_user_id LIMIT 1;

  IF v_cart_id IS NULL THEN
    RAISE EXCEPTION 'Cart is empty';
  END IF;

  -- Lock cart items and validate stock atomically
  FOR rec IN
    SELECT ci.product_id, ci.quantity, p.stock, p.price, p.discount_price
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.cart_id = v_cart_id
    FOR UPDATE OF p
  LOOP
    IF rec.stock IS NULL OR rec.stock < rec.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for product %', rec.product_id;
    END IF;

    IF rec.discount_price IS NOT NULL THEN
      v_subtotal := v_subtotal + (rec.discount_price * rec.quantity);
    ELSE
      v_subtotal := v_subtotal + (rec.price * rec.quantity);
    END IF;
  END LOOP;

  IF v_subtotal = 0 THEN
    RAISE EXCEPTION 'Cart is empty';
  END IF;

  -- Coupon validation (server-side)
  IF p_coupon_code IS NOT NULL AND trim(p_coupon_code) <> '' THEN
    SELECT id INTO v_coupon_id
    FROM coupons
    WHERE code = trim(p_coupon_code)
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Invalid or expired coupon';
    END IF;

    IF v_subtotal < (SELECT min_order_value FROM coupons WHERE id = v_coupon_id) THEN
      RAISE EXCEPTION 'Order does not meet minimum coupon value';
    END IF;

    IF (SELECT type FROM coupons WHERE id = v_coupon_id) = 'percentage' THEN
      v_coupon_discount := (v_subtotal * (SELECT value FROM coupons WHERE id = v_coupon_id) / 100);
      IF (SELECT max_discount FROM coupons WHERE id = v_coupon_id) IS NOT NULL
         AND v_coupon_discount > (SELECT max_discount FROM coupons WHERE id = v_coupon_id) THEN
        v_coupon_discount := (SELECT max_discount FROM coupons WHERE id = v_coupon_id);
      END IF;
    ELSE
      v_coupon_discount := (SELECT value FROM coupons WHERE id = v_coupon_id);
      IF (SELECT max_discount FROM coupons WHERE id = v_coupon_id) IS NOT NULL
         AND v_coupon_discount > (SELECT max_discount FROM coupons WHERE id = v_coupon_id) THEN
        v_coupon_discount := (SELECT max_discount FROM coupons WHERE id = v_coupon_id);
      END IF;
    END IF;

    IF v_coupon_discount > v_subtotal THEN
      v_coupon_discount := v_subtotal;
    END IF;
  END IF;

  v_total := v_subtotal + v_shipping - v_coupon_discount;

  -- Create order
  v_order_number := 'SHO-' || to_char(now(), 'YYYYMMDD') || '-' || lpad((floor(random() * 9000 + 1000))::TEXT, 4, '0');

  INSERT INTO orders (user_id, order_number, status, payment_status, subtotal, discount_amount, shipping_amount, total, coupon_code, coupon_discount, shipping_address, notes)
  VALUES (v_user_id, v_order_number, 'pending', 'unpaid', v_subtotal, v_coupon_discount, v_shipping, v_total, p_coupon_code, v_coupon_discount, p_shipping_address, p_notes)
  RETURNING id INTO v_order_id;

  -- Create order items, decrement stock, record inventory transactions
  FOR rec IN
    SELECT ci.product_id, ci.quantity
    FROM cart_items ci
    WHERE ci.cart_id = v_cart_id
  LOOP
    INSERT INTO order_items (order_id, product_id, quantity, price, discount_price)
    SELECT v_order_id, ci.product_id, ci.quantity, p.price, p.discount_price
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.cart_id = v_cart_id AND ci.product_id = rec.product_id;

    UPDATE products
    SET stock = stock - rec.quantity,
        updated_at = now()
    WHERE id = rec.product_id;

    INSERT INTO inventory_transactions (product_id, type, quantity, reference_type, reference_id)
    VALUES (rec.product_id, 'order', -rec.quantity, 'order', v_order_id);
  END LOOP;

  -- Coupon usage
  IF v_coupon_id IS NOT NULL THEN
    UPDATE coupons SET used_count = used_count + 1, updated_at = now() WHERE id = v_coupon_id;
    INSERT INTO coupon_usages (coupon_id, user_id, order_id)
    VALUES (v_coupon_id, v_user_id, v_order_id);
  END IF;

  -- Clear cart
  DELETE FROM cart_items WHERE cart_id = v_cart_id;
  DELETE FROM carts WHERE id = v_cart_id;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cancel an eligible order and restore stock atomically
CREATE OR REPLACE FUNCTION shopora_cancel_order(p_order_id UUID)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_order_user_id UUID;
  v_status TEXT;
  v_payment_status TEXT;
BEGIN
  SELECT user_id, status, payment_status INTO v_order_user_id, v_status, v_payment_status
  FROM orders WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order_user_id <> v_user_id AND NOT is_admin() THEN
    RAISE EXCEPTION 'Not authorized to cancel this order';
  END IF;

  IF v_status = 'cancelled' THEN
    RAISE EXCEPTION 'Order is already cancelled';
  END IF;

  IF v_status IN ('shipped', 'delivered') THEN
    RAISE EXCEPTION 'Order cannot be cancelled at this stage';
  END IF;

  -- Restore stock
  FOR rec IN
    SELECT oi.product_id, oi.quantity
    FROM order_items oi WHERE oi.order_id = p_order_id
  LOOP
    UPDATE products SET stock = stock + rec.quantity, updated_at = now() WHERE id = rec.product_id;
    INSERT INTO inventory_transactions (product_id, type, quantity, reference_type, reference_id)
    VALUES (rec.product_id, 'cancel', rec.quantity, 'order', p_order_id);
  END LOOP;

  UPDATE orders SET status = 'cancelled', updated_at = now() WHERE id = p_order_id;

  IF v_payment_status = 'paid' THEN
    UPDATE orders SET payment_status = 'refunded' WHERE id = p_order_id;
    UPDATE payments SET status = 'refunded' WHERE order_id = p_order_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Server-side coupon validation
CREATE OR REPLACE FUNCTION shopora_validate_coupon(p_code TEXT, p_order_total NUMERIC)
RETURNS TABLE (
  valid BOOLEAN,
  discount NUMERIC(12,2),
  message TEXT
) AS $$
DECLARE
  v_coupon coupons%ROWTYPE;
  v_discount NUMERIC(12,2);
BEGIN
  SELECT * INTO v_coupon
  FROM coupons
  WHERE code = trim(p_code)
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 0, 'Invalid or expired coupon';
  END IF;

  IF p_order_total < v_coupon.min_order_value THEN
    RETURN QUERY SELECT false, 0, 'Order does not meet minimum value for this coupon';
  END IF;

  IF v_coupon.usage_limit IS NOT NULL AND v_coupon.used_count >= v_coupon.usage_limit THEN
    RETURN QUERY SELECT false, 0, 'Coupon usage limit reached';
  END IF;

  IF v_coupon.type = 'percentage' THEN
    v_discount := (p_order_total * v_coupon.value / 100);
    IF v_coupon.max_discount IS NOT NULL AND v_discount > v_coupon.max_discount THEN
      v_discount := v_coupon.max_discount;
    END IF;
  ELSE
    v_discount := v_coupon.value;
    IF v_coupon.max_discount IS NOT NULL AND v_discount > v_coupon.max_discount THEN
      v_discount := v_coupon.max_discount;
    END IF;
  END IF;

  IF v_discount > p_order_total THEN
    v_discount := p_order_total;
  END IF;

  RETURN QUERY SELECT true, v_discount, 'Coupon applied';
END;
$$ LANGUAGE plpgsql STABLE;

-- Admin-only: update order status
CREATE OR REPLACE FUNCTION shopora_update_order_status(p_order_id UUID, p_status TEXT)
RETURNS VOID AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;

  IF p_status NOT IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid order status';
  END IF;

  UPDATE orders SET status = p_status, updated_at = now() WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Admin-only: record inventory adjustment
CREATE OR REPLACE FUNCTION shopora_adjust_inventory(p_product_id UUID, p_quantity INTEGER, p_type TEXT, p_reference_type TEXT, p_reference_id UUID)
RETURNS VOID AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;

  IF p_type NOT IN ('order', 'cancel', 'restock', 'adjustment') THEN
    RAISE EXCEPTION 'Invalid inventory transaction type';
  END IF;

  UPDATE products SET stock = stock + p_quantity, updated_at = now() WHERE id = p_product_id;

  INSERT INTO inventory_transactions (product_id, type, quantity, reference_type, reference_id)
  VALUES (p_product_id, p_type, p_quantity, p_reference_type, p_reference_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
