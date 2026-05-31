/*
  # Fix Admin RLS Policies and Create Admin Infrastructure

  ## Problem
  The previous admin RLS policies used inline subqueries to check the profiles table,
  which causes a circular dependency — checking profiles within a profiles policy causes
  PostgREST to fail with "Database error querying schema".

  ## Solution
  1. Create `is_admin()` SECURITY DEFINER function that bypasses RLS when checking admin status
  2. Replace all admin policy subqueries with this function
  3. Create `get_admin_stats()` function for safe aggregated stats
  4. Promote the existing user to admin
  5. Reload PostgREST schema cache

  ## Changes
  - New function: `is_admin()` — safe admin check, SECURITY DEFINER
  - New function: `get_admin_stats()` — returns stats for admin dashboard
  - Replaced all admin RLS policies that used inline profile subqueries
  - Promoted user qwerty@gmail.com to admin role
*/

-- ===================== STEP 1: is_admin() function =====================
-- SECURITY DEFINER bypasses RLS when checking admin status, preventing circular dependency
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  );
END;
$$;

-- ===================== STEP 2: Admin stats function =====================
CREATE OR REPLACE FUNCTION get_admin_stats()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  SELECT jsonb_build_object(
    'total_products', (SELECT COUNT(*) FROM products),
    'active_products', (SELECT COUNT(*) FROM products WHERE active = true),
    'total_orders', (SELECT COUNT(*) FROM orders),
    'pending_orders', (SELECT COUNT(*) FROM orders WHERE status = 'pending'),
    'total_revenue', (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'cancelled'),
    'total_users', (SELECT COUNT(*) FROM profiles)
  ) INTO result;

  RETURN result;
END;
$$;

-- ===================== STEP 3: Fix categories policies =====================
DROP POLICY IF EXISTS "Admins can insert categories" ON categories;
DROP POLICY IF EXISTS "Admins can update categories" ON categories;
DROP POLICY IF EXISTS "Admins can delete categories" ON categories;

CREATE POLICY "Admins can insert categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete categories"
  ON categories FOR DELETE
  TO authenticated
  USING (is_admin());

-- ===================== STEP 4: Fix brands policies =====================
DROP POLICY IF EXISTS "Admins can insert brands" ON brands;
DROP POLICY IF EXISTS "Admins can update brands" ON brands;
DROP POLICY IF EXISTS "Admins can delete brands" ON brands;

CREATE POLICY "Admins can insert brands"
  ON brands FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update brands"
  ON brands FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete brands"
  ON brands FOR DELETE
  TO authenticated
  USING (is_admin());

-- ===================== STEP 5: Fix products policies =====================
DROP POLICY IF EXISTS "Anyone can view active products" ON products;
DROP POLICY IF EXISTS "Admins can view all products" ON products;
DROP POLICY IF EXISTS "Admins can insert products" ON products;
DROP POLICY IF EXISTS "Admins can update products" ON products;
DROP POLICY IF EXISTS "Admins can delete products" ON products;

-- Single SELECT policy: authenticated admins see all, others see only active
CREATE POLICY "Products select policy"
  ON products FOR SELECT
  USING (active = true OR is_admin());

CREATE POLICY "Admins can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (is_admin());

-- ===================== STEP 6: Fix orders policies =====================
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
DROP POLICY IF EXISTS "Admins can update all orders" ON orders;

CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Admins can update all orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR is_admin())
  WITH CHECK (auth.uid() = user_id OR is_admin());

-- ===================== STEP 7: Fix order_items policies =====================
DROP POLICY IF EXISTS "Admins can view all order items" ON order_items;

CREATE POLICY "Admins can view all order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM orders WHERE id = order_id AND user_id = auth.uid())
    OR is_admin()
  );

-- ===================== STEP 8: Admin can read all profiles =====================
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR is_admin());

DROP POLICY IF EXISTS "Admins can update user roles" ON profiles;

CREATE POLICY "Admins can update user roles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR is_admin())
  WITH CHECK (auth.uid() = id OR is_admin());

-- ===================== STEP 9: Promote existing user to admin =====================
UPDATE profiles
SET role = 'admin'
WHERE id = '0e39b909-ebf4-4064-b7b9-025f554d5331';

-- ===================== STEP 10: Reload PostgREST schema cache =====================
NOTIFY pgrst, 'reload schema';
