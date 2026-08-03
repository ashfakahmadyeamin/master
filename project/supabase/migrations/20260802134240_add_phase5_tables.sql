/*
# Phase 5 — Invoices, Legal Pages, Payment Intents
*/

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  "invoiceNumber" TEXT NOT NULL UNIQUE,
  "customerName" TEXT,
  "customerEmail" TEXT,
  amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  "pdfUrl" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "invoices_owner_select" ON invoices;
CREATE POLICY "invoices_owner_select" ON invoices FOR SELECT
  TO authenticated USING (
    auth.uid()::text IN (SELECT o."userId" FROM orders o WHERE o.id = "orderId")
    OR EXISTS (SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff'))
  );

DROP POLICY IF EXISTS "invoices_admin_insert" ON invoices;
CREATE POLICY "invoices_admin_insert" ON invoices FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "invoices_admin_update" ON invoices;
CREATE POLICY "invoices_admin_update" ON invoices FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

CREATE INDEX IF NOT EXISTS idx_invoices_order ON invoices("orderId");

CREATE TABLE IF NOT EXISTS legal_pages (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  "lastUpdated" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE legal_pages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "legal_pages_public_select" ON legal_pages;
CREATE POLICY "legal_pages_public_select" ON legal_pages FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "legal_pages_admin_update" ON legal_pages;
CREATE POLICY "legal_pages_admin_update" ON legal_pages FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  ));

DROP POLICY IF EXISTS "legal_pages_admin_insert" ON legal_pages;
CREATE POLICY "legal_pages_admin_insert" ON legal_pages FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role = 'admin'
  ));

INSERT INTO legal_pages (slug, title, content) VALUES
('privacy-policy', 'Privacy Policy', '# Privacy Policy

Last updated: January 2025

Streecha Ukrainian Kitchen ("we", "our", "us") respects your privacy. This policy explains how we collect, use, and protect your personal information.

## Information We Collect

- Contact information: Name, email, phone number (when you place an order or contact us)
- Order history: Items ordered, pickup/delivery preferences
- Payment information: Processed securely through Stripe — we never store card details
- Usage data: Pages visited, search queries (anonymized)

## How We Use Your Information

- To fulfill and deliver your orders
- To send order confirmations and updates
- To respond to your inquiries
- To improve our menu and services

## Data Security

All payment processing is handled by Stripe, a PCI-DSS compliant payment processor. We do not store credit card information on our servers.

## Your Rights

You may request access to, correction of, or deletion of your personal data at any time by contacting us at hello@streecha.example.com.

## Contact

Questions about this policy? Email hello@streecha.example.com or call +1-212-555-0123.'),
('terms-of-service', 'Terms of Service', '# Terms of Service

Last updated: January 2025

By using Streecha Ukrainian Kitchen website and services, you agree to these terms.

## Orders

- Orders are confirmed only after payment is received
- We reserve the right to cancel orders due to unavailable ingredients
- Prices are listed in USD and may change without notice

## Pickup and Delivery

- Orders are typically ready within 20-30 minutes during business hours
- We are open Friday-Sunday
- Please bring your order confirmation when picking up

## Payment

- We accept credit/debit cards through Stripe
- Cash payments are accepted in-store only
- All online payments are processed securely

## Cancellations

- Orders can be cancelled for a full refund if cancelled before preparation begins
- Once preparation has started, a 50% charge applies
- No refunds for completed orders unless the food is defective

## Limitation of Liability

Streecha is not liable for allergic reactions. Please inform us of any allergies.

## Contact

Questions? Email hello@streecha.example.com.'),
('refund-policy', 'Refund and Return Policy', '# Refund and Return Policy

Last updated: January 2025

We want you to enjoy every meal. If something is not right, here is what we will do.

## Refunds

- Before preparation: Full refund, no questions asked
- After preparation, before pickup: 50% refund
- After pickup: Refunds issued only for food quality issues, within 24 hours
- Defective food: Full refund or replacement at our discretion

## How to Request a Refund

1. Email hello@streecha.example.com with your order number
2. Include a description of the issue
3. Refunds are processed within 5-7 business days

## Order Cancellations

You can cancel your order by calling +1-212-555-0123 during business hours.

## Stripe Refunds

Online payments are refunded through Stripe. The refund will appear on your statement within 5-10 business days.'),
('cookie-policy', 'Cookie Policy', '# Cookie Policy

Last updated: January 2025

This policy explains how Streecha Ukrainian Kitchen uses cookies and similar technologies.

## What Are Cookies

Cookies are small text files stored on your device when you visit a website.

## Cookies We Use

- Essential cookies: Required for the website to function (shopping cart, authentication)
- Analytics cookies: Help us understand how visitors use our site (anonymized)
- Preference cookies: Remember your settings (theme, language)

## Managing Cookies

You can control cookies through your browser settings. Disabling essential cookies may affect website functionality.

## Third-Party Services

We use Stripe for payments, which uses cookies for fraud prevention. We do not sell your data to third parties.')
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS payment_intents (
  id TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  "stripePaymentIntentId" TEXT,
  amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE payment_intents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "payment_intents_owner_select" ON payment_intents;
CREATE POLICY "payment_intents_owner_select" ON payment_intents FOR SELECT
  TO authenticated USING (
    auth.uid()::text IN (SELECT o."userId" FROM orders o WHERE o.id = "orderId")
    OR EXISTS (SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff'))
  );

DROP POLICY IF EXISTS "payment_intents_admin_insert" ON payment_intents;
CREATE POLICY "payment_intents_admin_insert" ON payment_intents FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "payment_intents_admin_update" ON payment_intents;
CREATE POLICY "payment_intents_admin_update" ON payment_intents FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM users u WHERE u.id = auth.uid()::text AND u.role IN ('admin', 'staff')
  ));

CREATE INDEX IF NOT EXISTS idx_payment_intents_order ON payment_intents("orderId");