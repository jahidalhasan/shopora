-- Shopora – Seed Data
-- Run this AFTER migration 001_initial_schema.sql in your Supabase project.
-- Creates: 8 categories, 30 products, sample coupons.
-- NOTE: profiles/auth users are created via Supabase Auth, not here.

-- ---------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------
INSERT INTO categories (name, slug, description, image_url, is_active) VALUES
('Electronics', 'electronics', 'Latest gadgets, phones, laptops and accessories.', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80', true),
('Fashion', 'fashion', 'Trendy apparel, footwear and accessories for all seasons.', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80', true),
('Home & Living', 'home-living', 'Furniture, décor and essentials for a comfortable home.', 'https://images.unsplash.com/photo-1600210492486-622620292f2c?auto=format&fit=crop&w=600&q=80', true),
('Beauty & Personal Care', 'beauty', 'Skincare, makeup and personal care essentials.', 'https://images.unsplash.com/photo-1556228578-0d85b607926a?auto=format&fit=crop&w=600&q=80', true),
('Sports & Outdoors', 'sports-outdoors', 'Fitness gear, sports equipment and outdoor essentials.', 'https://images.unsplash.com/photo-1533210933317-50e98f43172f?auto=format&fit=crop&w=600&q=80', true),
('Books & Stationery', 'books-stationery', 'Bestselling books, planners and office supplies.', 'https://images.unsplash.com/photo-1544947951-f96a957674d3?auto=format&fit=crop&w=600&q=80', true),
('Toys & Games', 'toys-games', 'Toys, board games and puzzles for all ages.', 'https://images.unsplash.com/photo-1559935797-d547e2856e0b?auto=format&fit=crop&w=600&q=80', true),
('Groceries & Gourmet', 'groceries', 'Pantry staples, snacks and gourmet food items.', 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80', true);
-- ---------------------------------------------------------------------
-- Products (30 items) – part 1
-- ---------------------------------------------------------------------
INSERT INTO products (category_id, name, slug, description, brand, price, discount_price, stock, is_active, is_featured) VALUES
-- Electronics
((SELECT id FROM categories WHERE slug = 'electronics'), 'Nova Pro Wireless Headphones', 'nova-pro-wireless-headphones', 'Active noise-cancelling wireless headphones with 30-hour battery life and premium leather ear cups.', 'Nova Audio', 199.00, 169.00, 42, true, true),
((SELECT id FROM categories WHERE slug = 'electronics'), 'UltraView 27" 4K Monitor', 'ultraview-27-4k-monitor', '27-inch IPS 4K UHD monitor with HDR10, 99% sRGB coverage and ergonomic stand.', 'UltraView', 449.00, 399.00, 18, true, true),
((SELECT id FROM categories WHERE slug = 'electronics'), 'PowerBank 20000mAh', 'powerbank-20000mah', 'High-capacity portable charger with dual USB-C PD ports and fast charging.', 'VoltCharge', 49.00, NULL, 120, true, false),
((SELECT id FROM categories WHERE slug = 'electronics'), 'SmartWatch Pulse', 'smartwatch-pulse', 'Health-focused smartwatch with heart-rate, SpO2 and sleep tracking.', 'Pulse Wear', 129.00, 99.00, 55, true, true),
((SELECT id FROM categories WHERE slug = 'electronics'), 'Compact Bluetooth Speaker', 'compact-bluetooth-speaker', 'Waterproof portable speaker with 360° sound and 12-hour playtime.', 'Sonic Gear', 59.00, NULL, 73, true, false),
((SELECT id FROM categories WHERE slug = 'electronics'), 'Mirrorless Camera Kit', 'mirrorless-camera-kit', 'Entry-level mirrorless camera with 16-50mm lens and 32GB card.', 'Nova Photo', 749.00, 699.00, 8, true, true);

-- Fashion
INSERT INTO products (category_id, name, slug, description, brand, price, discount_price, stock, is_active, is_featured) VALUES
((SELECT id FROM categories WHERE slug = 'fashion'), 'Heritage Denim Jacket', 'heritage-denim-jacket', 'Classic washed denim jacket with brushed lining and metal buttons.', 'Heritage Co', 89.00, 69.00, 31, true, false),
((SELECT id FROM categories WHERE slug = 'fashion'), 'Running Essentials Sneakers', 'running-essentials-sneakers', 'Lightweight cushioned running shoes with breathable mesh upper.', 'Swift Step', 119.00, NULL, 44, true, true),
((SELECT id FROM categories WHERE slug = 'fashion'), 'Organic Cotton T-Shirt (3-pack)', 'organic-cotton-t-shirt-3-pack', 'Soft organic cotton t-shirts in neutral tones, sustainably made.', 'PureWear', 35.00, NULL, 90, true, false),
-- Home & Living
INSERT INTO products (category_id, name, slug, description, brand, price, discount_price, stock, is_active, is_featured) VALUES
((SELECT id FROM categories WHERE slug = 'home-living'), 'Ceramic Table Lamp', 'ceramic-table-lamp', 'Handcrafted ceramic table lamp with warm fabric shade.', 'Haven Home', 54.00, NULL, 26, true, false),
((SELECT id FROM categories WHERE slug = 'home-living'), 'Essential Bedding Set', 'essential-bedding-set', '4-piece 100% cotton bedding set – duvet cover and two pillowcases.', 'Linen Loft', 79.00, 64.00, 38, true, true),
((SELECT id FROM categories WHERE slug = 'home-living'), 'Aroma Diffuser', 'aroma-diffuser', 'Ultrasonic essential oil diffuser with color-changing ambient light.', 'Mist Home', 39.00, NULL, 61, true, false),
((SELECT id FROM categories WHERE slug = 'home-living'), 'Ceramic Dinnerware Set', 'ceramic-dinnerware-set', '16-piece reactive glaze dinnerware set for four.', 'Table Craft', 89.00, NULL, 14, true, false);

-- Beauty & Personal Care
INSERT INTO products (category_id, name, slug, description, brand, price, discount_price, stock, is_active, is_featured) VALUES
((SELECT id FROM categories WHERE slug = 'beauty'), 'Glow Facial Serum', 'glow-facial-serum', 'Vitamin C facial serum for brightening and hydration.', 'DermaGlow', 28.00, NULL, 50, true, false),
((SELECT id FROM categories WHERE slug = 'beauty'), 'Matte Lipstick Set', 'matte-lipstick-set', 'Six-shade matte lipstick collection, long-wearing and cruelty-free.', 'Luxe Hue', 24.00, 19.00, 82, true, false),
((SELECT id FROM categories WHERE slug = 'beauty'), 'Rose Facial Mist', 'rose-facial-mist', 'Hydrating rose water facial mist for all skin types.', 'Botanica', 16.00, NULL, 77, true, false);

-- Sports & Outdoors
INSERT INTO products (category_id, name, slug, description, brand, price, discount_price, stock, is_active, is_featured) VALUES
((SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'Yoga Mat Pro', 'yoga-mat-pro', 'Non-slip extra-thick yoga mat with carrying strap.', 'Zen Fit', 32.00, NULL, 58, true, false),
((SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'Insulated Water Bottle', 'insulated-water-bottle', 'Stainless steel bottle keeping drinks cold for 24h or hot for 12h.', 'Arctic Flask', 29.00, NULL, 95, true, false),
((SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'Resistance Band Set', 'resistance-band-set', 'Five-band resistance set with door anchor and carry pouch.', 'FitBand', 19.00, NULL, 70, true, false),
((SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'Jump Rope Pro', 'jump-rope-pro', 'Weighted adjustable jump rope with ball-bearing handles.', 'FitBand', 15.00, NULL, 88, true, false);

-- Books & Stationery
INSERT INTO products (category_id, name, slug, description, brand, price, discount_price, stock, is_active, is_featured) VALUES
((SELECT id FROM categories WHERE slug = 'books-stationery'), 'Designer Planner 2027', 'designer-planner-2027', 'Undated yearly planner with monthly and weekly layouts.', 'Page Craft', 22.00, NULL, 40, true, false),
((SELECT id FROM categories WHERE slug = 'books-stationery'), 'The Modern Cookbook', 'the-modern-cookbook', 'Hardcover cookbook with 150 seasonal recipes and photography.', 'Culinary Press', 34.00, NULL, 22, true, false),
((SELECT id FROM categories WHERE slug = 'books-stationery'), 'Fountain Pen Set', 'fountain-pen-set', 'Refillable fountain pen with ink converter and gift box.', 'Ink & Quill', 42.00, NULL, 29, true, false);

-- Toys & Games
INSERT INTO products (category_id, name, slug, description, brand, price, discount_price, stock, is_active, is_featured) VALUES
((SELECT id FROM categories WHERE slug = 'toys-games'), 'Strategy Board Game', 'strategy-board-game', 'Family strategy game for 2-4 players, 45-minute play time.', 'Table Top Games', 44.00, NULL, 33, true, false),
((SELECT id FROM categories WHERE slug = 'toys-games'), 'Building Blocks Set', 'building-blocks-set', '100-piece eco-friendly wooden building blocks for ages 3+.', 'Tiny Builder', 38.00, NULL, 47, true, false),
((SELECT id FROM categories WHERE slug = 'toys-games'), 'Puzzle 1000 Pieces', 'puzzle-1000-pieces', 'Landscape jigsaw puzzle, 1000 pieces, finished size 50x70cm.', 'Puzzle Works', 25.00, NULL, 36, true, false);

-- Groceries & Gourmet
-- ---------------------------------------------------------------------
-- Product images
-- ---------------------------------------------------------------------
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id,
  CASE
    WHEN slug LIKE '%headphones%' THEN 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%monitor%' THEN 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%powerbank%' THEN 'https://images.unsplash.com/photo-1601005675277-23744d314c6b?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%smartwatch%' THEN 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%speaker%' THEN 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%camera%' THEN 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%jacket%' THEN 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%sneakers%' THEN 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%t-shirt%' THEN 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%coat%' THEN 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%bag%' THEN 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%lamp%' THEN 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%bedding%' THEN 'https://images.unsplash.com/photo-1563192462173-412101c6e1cf?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%diffuser%' THEN 'https://images.unsplash.com/photo-1615262744233-a002915b2e09?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%dinnerware%' THEN 'https://images.unsplash.com/photo-1609306496678-f0983574326c?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%serum%' THEN 'https://images.unsplash.com/photo-1556228578-0d85b607926a?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%lipstick%' THEN 'https://images.unsplash.com/photo-1586495139767-2176d5e90258?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%mist%' THEN 'https://images.unsplash.com/photo-1620915567248-b89087927e40?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%yoga%' THEN 'https://images.unsplash.com/photo-1597703621213-6015853db521?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%bottle%' THEN 'https://images.unsplash.com/photo-1602814332398-720637254e4b?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%resistance%' THEN 'https://images.unsplash.com/photo-1571019613324-c9fb4e9e3129?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%jump%' THEN 'https://images.unsplash.com/photo-1582950093521-f3306bae5a49?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%planner%' THEN 'https://images.unsplash.com/photo-1514835665075-e0bfba66972e?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%cookbook%' THEN 'https://images.unsplash.com/photo-1544035511-7540e971e476?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%fountain%' THEN 'https://images.unsplash.com/photo-1579574488778-aa47444797f9?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%board-game%' THEN 'https://images.unsplash.com/photo-1617167311173-5f8b0e597031?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%blocks%' THEN 'https://images.unsplash.com/photo-1558943072-69b05d2e181c?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%puzzle%' THEN 'https://images.unsplash.com/photo-1574568432776-e297e9933284?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%coffee%' THEN 'https://images.unsplash.com/photo-1559056199-641a0a8b2526?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%honey%' THEN 'https://images.unsplash.com/photo-1585059271052-6f729f75afb8?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%pasta%' THEN 'https://images.unsplash.com/photo-1612874742237-6526222178f4?auto=format&fit=crop&w=800&q=80'
    WHEN slug LIKE '%chocolate%' THEN 'https://images.unsplash.com/photo-1611374040157-2a9c2c1b2e73?auto=format&fit=crop&w=800&q=80'
    ELSE 'https://images.unsplash.com/photo-1560281029-68367e4a619b?auto=format&fit=crop&w=800&q=80'
  END,
  'Product image', 1, true
FROM products;

-- ---------------------------------------------------------------------
-- Coupons
-- ---------------------------------------------------------------------
INSERT INTO coupons (code, type, value, min_order_value, max_discount, usage_limit, used_count, expires_at, is_active) VALUES
('WELCOME10', 'percentage', 10, 50.00, 30.00, 1000, 0, now() + interval '90 days', true),
('SAVE20', 'percentage', 20, 100.00, 50.00, 500, 0, now() + interval '60 days', true),
('FLAT15', 'fixed', 15.00, 75.00, NULL, 300, 0, now() + interval '30 days', true),
('EXPIRED99', 'percentage', 99, 0.00, NULL, 10, 0, now() - interval '1 day', true);

INSERT INTO products (category_id, name, slug, description, brand, price, discount_price, stock, is_active, is_featured) VALUES
((SELECT id FROM categories WHERE slug = 'groceries'), 'Specialty Coffee Blend', 'specialty-coffee-blend', 'Single-origin medium roast coffee beans, 250g bag.', 'Roast House', 18.00, NULL, 65, true, false),
((SELECT id FROM categories WHERE slug = 'groceries'), 'Organic Honey Jar', 'organic-honey-jar', 'Raw organic honey, 500g glass jar.', 'Golden Hive', 14.00, NULL, 52, true, false),
((SELECT id FROM categories WHERE slug = 'groceries'), 'Pasta Variety Pack', 'pasta-variety-pack', 'Six-pack of artisan durum wheat pasta shapes.', 'Casa Pasta', 21.00, NULL, 44, true, false),
((SELECT id FROM categories WHERE slug = 'groceries'), 'Dark Chocolate Bar', 'dark-chocolate-bar', '72% dark chocolate bar, organic and fair trade.', 'Cocoa Root', 6.00, NULL, 110, true, false);
((SELECT id FROM categories WHERE slug = 'fashion'), 'Wool Blend Coat', 'wool-blend-coat', 'Mid-length wool-blend coat for winter with concealed button closure.', 'Loom & Co', 189.00, 149.00, 12, true, false),
((SELECT id FROM categories WHERE slug = 'fashion'), 'Leather Crossbody Bag', 'leather-crossbody-bag', 'Genuine leather crossbody bag with adjustable strap.', 'Maison Lane', 129.00, 109.00, 19, true, false);