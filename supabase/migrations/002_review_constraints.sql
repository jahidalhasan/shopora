-- Shopora – Migration 002
-- Review integrity constraints and refined RLS policies.

-- One review per customer per product (prevents duplicate reviews).
ALTER TABLE reviews
  ADD CONSTRAINT reviews_one_per_user_per_product UNIQUE (user_id, product_id);

-- Replace the permissive insert policy with a purchase-gated policy.
DROP POLICY IF EXISTS "Authenticated users can create their own reviews" ON reviews;

CREATE POLICY "Customers can review products they purchased" ON reviews
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE o.user_id = auth.uid()
        AND oi.product_id = reviews.product_id
        AND o.status = 'delivered'
    )
  );
