/*
# Phase 4 — Product Views, Chat Sessions, Search Index

## New Tables
1. product_views — tracks menu item views per user/session for recommendation engine
2. chat_sessions — stores chatbot conversation history for context-aware responses

## Security
- product_views: public insert (anon can view), owner/staff read
- chat_sessions: public insert, owner read
*/

CREATE TABLE IF NOT EXISTS product_views (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "menuItemId" TEXT NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  "userId" TEXT REFERENCES users(id),
  "sessionId" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE product_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "product_views_anon_insert" ON product_views;
CREATE POLICY "product_views_anon_insert" ON product_views FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "product_views_owner_select" ON product_views;
CREATE POLICY "product_views_owner_select" ON product_views FOR SELECT
  TO authenticated USING (auth.uid()::text = "userId" OR EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

CREATE INDEX IF NOT EXISTS idx_product_views_menuItem ON product_views("menuItemId");
CREATE INDEX IF NOT EXISTS idx_product_views_user ON product_views("userId");
CREATE INDEX IF NOT EXISTS idx_product_views_session ON product_views("sessionId");

CREATE TABLE IF NOT EXISTS chat_sessions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "sessionId" TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "chat_sessions_anon_insert" ON chat_sessions;
CREATE POLICY "chat_sessions_anon_insert" ON chat_sessions FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "chat_sessions_select_own" ON chat_sessions;
CREATE POLICY "chat_sessions_select_own" ON chat_sessions FOR SELECT
  TO authenticated USING ("sessionId" = current_setting('app.session_id', true));

CREATE INDEX IF NOT EXISTS idx_chat_sessions_session ON chat_sessions("sessionId");