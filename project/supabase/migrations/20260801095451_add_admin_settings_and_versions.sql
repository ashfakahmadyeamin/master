/*
# Admin Panel — Settings + Content Version History

## New Tables
1. site_settings — key/value store for site-wide settings (maintenance mode,
   feature toggles, theme colors, hero text, logo URL, SEO meta).
2. content_versions — audit trail for content edits (undo/version history).

## Security
- RLS on both tables.
- site_settings: public read, admin-only write.
- content_versions: admin/staff read, admin delete.
*/

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT single_row CHECK (id = 1)
);
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "site_settings_public_select" ON site_settings;
CREATE POLICY "site_settings_public_select" ON site_settings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "site_settings_admin_update" ON site_settings;
CREATE POLICY "site_settings_admin_update" ON site_settings FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  ));

DROP POLICY IF EXISTS "site_settings_admin_insert" ON site_settings;
CREATE POLICY "site_settings_admin_insert" ON site_settings FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  ));

INSERT INTO site_settings (id, settings) VALUES (1, '{
  "maintenanceMode": false,
  "featureToggles": {
    "onlineOrdering": true,
    "reviews": true,
    "newsletter": true,
    "blog": true
  },
  "hero": {
    "headline": "Ukrainian Soul, Cooked with Love",
    "subheadline": "A meeting place for Ukrainian food & community",
    "ctaText": "Explore the Menu",
    "ctaLink": "/menu",
    "backgroundType": "gradient"
  },
  "theme": {
    "primaryColor": "#0B1F3B",
    "secondaryColor": "#B8923D",
    "accentColor": "#E8C874"
  },
  "seo": {
    "defaultTitle": "Streecha Ukrainian Kitchen",
    "defaultDescription": "Стріча — a meeting place for Ukrainian food & community",
    "ogImage": ""
  },
  "logo": {
    "text": "Streecha",
    "subtext": "Ukrainian Kitchen"
  }
}'::jsonb) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS content_versions (
  id TEXT PRIMARY KEY,
  "tableName" TEXT NOT NULL,
  "recordId" TEXT NOT NULL,
  "fieldName" TEXT,
  "oldValue" TEXT,
  "newValue" TEXT,
  "editedBy" TEXT REFERENCES users(id),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE content_versions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "content_versions_staff_select" ON content_versions;
CREATE POLICY "content_versions_staff_select" ON content_versions FOR SELECT
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "content_versions_staff_insert" ON content_versions;
CREATE POLICY "content_versions_staff_insert" ON content_versions FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "content_versions_admin_delete" ON content_versions;
CREATE POLICY "content_versions_admin_delete" ON content_versions FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  ));

CREATE INDEX IF NOT EXISTS idx_content_versions_table_record ON content_versions("tableName", "recordId");
CREATE INDEX IF NOT EXISTS idx_content_versions_createdAt ON content_versions("createdAt" DESC);