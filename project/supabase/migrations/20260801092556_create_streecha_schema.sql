/*
# Streecha Ukrainian Kitchen — Full Database Schema (Phase 2)

## Overview
Creates the complete relational schema for the Streecha restaurant website:
auth tables, menu items, orders, invoices, reviews, locations, blog posts,
and notifications. All tables have Row Level Security enabled.

## New Tables
1. users — accounts with roles, 2FA, password reset
2. accounts — OAuth provider accounts
3. sessions — NextAuth sessions
4. verification_tokens — email verification
5. menu_items — restaurant menu
6. orders — customer orders
7. order_items — line items
8. invoices — invoices linked to orders
9. reviews — moderated reviews
10. locations — restaurant locations
11. blog_posts — blog content
12. notifications — user notifications

## Security
- RLS on all tables
- Public reads for menu, locations, approved reviews, published posts
- Owner-scoped for orders, notifications
- Admin/staff writes for management tables
*/

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE,
  "emailVerified" TIMESTAMPTZ,
  image TEXT,
  role TEXT NOT NULL DEFAULT 'customer',
  "twoFactorSecret" TEXT,
  "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
  "passwordHash" TEXT,
  "resetToken" TEXT,
  "resetTokenExpiry" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_select_own" ON users;
CREATE POLICY "users_select_own" ON users FOR SELECT
  TO authenticated USING (auth.uid()::text = id OR EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "users_update_own" ON users;
CREATE POLICY "users_update_own" ON users FOR UPDATE
  TO authenticated USING (auth.uid()::text = id) WITH CHECK (auth.uid()::text = id);

DROP POLICY IF EXISTS "users_admin_insert" ON users;
CREATE POLICY "users_admin_insert" ON users FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  ));

DROP POLICY IF EXISTS "users_admin_delete" ON users;
CREATE POLICY "users_admin_delete" ON users FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  ));

-- ACCOUNTS
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  "providerAccountId" TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT,
  UNIQUE(provider, "providerAccountId")
);
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "accounts_select_own" ON accounts;
CREATE POLICY "accounts_select_own" ON accounts FOR SELECT
  TO authenticated USING (auth.uid()::text = "userId");

-- SESSIONS
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  "sessionToken" TEXT UNIQUE NOT NULL,
  "userId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires TIMESTAMPTZ NOT NULL
);
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sessions_select_own" ON sessions;
CREATE POLICY "sessions_select_own" ON sessions FOR SELECT
  TO authenticated USING (auth.uid()::text = "userId");

-- VERIFICATION TOKENS
CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires TIMESTAMPTZ NOT NULL,
  UNIQUE(identifier, token)
);
ALTER TABLE verification_tokens ENABLE ROW LEVEL SECURITY;

-- MENU ITEMS
CREATE TABLE IF NOT EXISTS menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "nameUk" TEXT,
  description TEXT,
  price TEXT NOT NULL,
  category TEXT NOT NULL,
  image TEXT,
  available BOOLEAN NOT NULL DEFAULT true,
  featured BOOLEAN NOT NULL DEFAULT false,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "menu_items_public_select" ON menu_items;
CREATE POLICY "menu_items_public_select" ON menu_items FOR SELECT
  TO anon, authenticated USING (available = true);

DROP POLICY IF EXISTS "menu_items_staff_select" ON menu_items;
CREATE POLICY "menu_items_staff_select" ON menu_items FOR SELECT
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "menu_items_staff_insert" ON menu_items;
CREATE POLICY "menu_items_staff_insert" ON menu_items FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "menu_items_staff_update" ON menu_items;
CREATE POLICY "menu_items_staff_update" ON menu_items FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "menu_items_staff_delete" ON menu_items;
CREATE POLICY "menu_items_staff_delete" ON menu_items FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

-- ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  "userId" TEXT REFERENCES users(id),
  "guestName" TEXT,
  "guestEmail" TEXT,
  "guestPhone" TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  "totalAmount" DECIMAL(10,2) NOT NULL,
  notes TEXT,
  "orderType" TEXT NOT NULL DEFAULT 'pickup',
  "tableNumber" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "orders_select_own" ON orders;
CREATE POLICY "orders_select_own" ON orders FOR SELECT
  TO authenticated USING (auth.uid()::text = "userId" OR EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "orders_insert" ON orders;
CREATE POLICY "orders_insert" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "orders_staff_update" ON orders;
CREATE POLICY "orders_staff_update" ON orders FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "orders_staff_delete" ON orders;
CREATE POLICY "orders_staff_delete" ON orders FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

-- ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  "menuItemId" TEXT NOT NULL REFERENCES menu_items(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  "unitPrice" TEXT NOT NULL,
  notes TEXT
);
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "order_items_select_own" ON order_items;
CREATE POLICY "order_items_select_own" ON order_items FOR SELECT
  TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = "orderId" AND (o."userId" = auth.uid()::text OR o."userId" IS NULL))
    OR EXISTS (SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff'))
  );

DROP POLICY IF EXISTS "order_items_insert" ON order_items;
CREATE POLICY "order_items_insert" ON order_items FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- INVOICES
CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  "orderId" TEXT UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  number TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'unpaid',
  amount DECIMAL(10,2) NOT NULL,
  tax DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  "paymentMethod" TEXT,
  "paidAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "invoices_select_own" ON invoices;
CREATE POLICY "invoices_select_own" ON invoices FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = "orderId" AND o."userId" = auth.uid()::text)
    OR EXISTS (SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff'))
  );

DROP POLICY IF EXISTS "invoices_staff_insert" ON invoices;
CREATE POLICY "invoices_staff_insert" ON invoices FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "invoices_staff_update" ON invoices;
CREATE POLICY "invoices_staff_update" ON invoices FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

-- REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  "userId" TEXT REFERENCES users(id),
  name TEXT NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'website',
  approved BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reviews_public_select" ON reviews;
CREATE POLICY "reviews_public_select" ON reviews FOR SELECT
  TO anon, authenticated USING (approved = true);

DROP POLICY IF EXISTS "reviews_staff_select" ON reviews;
CREATE POLICY "reviews_staff_select" ON reviews FOR SELECT
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "reviews_insert" ON reviews;
CREATE POLICY "reviews_insert" ON reviews FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "reviews_staff_update" ON reviews;
CREATE POLICY "reviews_staff_update" ON reviews FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "reviews_admin_delete" ON reviews;
CREATE POLICY "reviews_admin_delete" ON reviews FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  ));

-- LOCATIONS
CREATE TABLE IF NOT EXISTS locations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  "zipCode" TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  hours JSONB,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  "isPrimary" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "locations_public_select" ON locations;
CREATE POLICY "locations_public_select" ON locations FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "locations_staff_insert" ON locations;
CREATE POLICY "locations_staff_insert" ON locations FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "locations_staff_update" ON locations;
CREATE POLICY "locations_staff_update" ON locations FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "locations_staff_delete" ON locations;
CREATE POLICY "locations_staff_delete" ON locations FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

-- BLOG POSTS
CREATE TABLE IF NOT EXISTS blog_posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  image TEXT,
  published BOOLEAN NOT NULL DEFAULT false,
  "publishedAt" TIMESTAMPTZ,
  "authorId" TEXT REFERENCES users(id),
  tags TEXT[] NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "blog_posts_public_select" ON blog_posts;
CREATE POLICY "blog_posts_public_select" ON blog_posts FOR SELECT
  TO anon, authenticated USING (published = true);

DROP POLICY IF EXISTS "blog_posts_staff_select" ON blog_posts;
CREATE POLICY "blog_posts_staff_select" ON blog_posts FOR SELECT
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "blog_posts_staff_insert" ON blog_posts;
CREATE POLICY "blog_posts_staff_insert" ON blog_posts FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "blog_posts_staff_update" ON blog_posts;
CREATE POLICY "blog_posts_staff_update" ON blog_posts FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "blog_posts_staff_delete" ON blog_posts;
CREATE POLICY "blog_posts_staff_delete" ON blog_posts FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  "userId" TEXT REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  link TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_select_own" ON notifications;
CREATE POLICY "notifications_select_own" ON notifications FOR SELECT
  TO authenticated USING (auth.uid()::text = "userId" OR EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "notifications_update_own" ON notifications;
CREATE POLICY "notifications_update_own" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid()::text = "userId") WITH CHECK (auth.uid()::text = "userId");

DROP POLICY IF EXISTS "notifications_staff_insert" ON notifications;
CREATE POLICY "notifications_staff_insert" ON notifications FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "notifications_delete" ON notifications;
CREATE POLICY "notifications_delete" ON notifications FOR DELETE
  TO authenticated USING (auth.uid()::text = "userId" OR EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  ));

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category);
CREATE INDEX IF NOT EXISTS idx_menu_items_featured ON menu_items(featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_orders_userId ON orders("userId");
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_orderId ON order_items("orderId");
CREATE INDEX IF NOT EXISTS idx_reviews_approved ON reviews(approved) WHERE approved = true;
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(published) WHERE published = true;
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_notifications_userId ON notifications("userId");
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read) WHERE read = false;
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_sessions_userId ON sessions("userId");
CREATE INDEX IF NOT EXISTS idx_accounts_userId ON accounts("userId");