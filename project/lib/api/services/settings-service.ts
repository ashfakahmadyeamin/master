// Settings service — reads/writes the single-row site_settings table.
// The settings JSONB column holds all configurable site properties.

import { prisma } from "@/lib/prisma";

// Prisma doesn't have a model for site_settings (it uses raw SQL via the
// Supabase client), so we use execute_sql through the prisma.$queryRaw.
// However, since we're in a Next.js API route context, we use the
// supabase-js client for settings CRUD.

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getAdminClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type SiteSettings = {
  maintenanceMode?: boolean;
  featureToggles?: {
    onlineOrdering?: boolean;
    reviews?: boolean;
    newsletter?: boolean;
    blog?: boolean;
  };
  hero?: {
    headline?: string;
    subheadline?: string;
    ctaText?: string;
    ctaLink?: string;
    backgroundType?: string;
  };
  theme?: {
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
  };
  seo?: {
    defaultTitle?: string;
    defaultDescription?: string;
    ogImage?: string;
  };
  logo?: {
    text?: string;
    subtext?: string;
  };
  [key: string]: unknown;
};

export async function getSettings(): Promise<SiteSettings> {
  const client = getAdminClient();
  const { data, error } = await client
    .from("site_settings")
    .select("settings")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    return {};
  }
  return data.settings as SiteSettings;
}

export async function updateSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSettings();
  const merged = deepMerge(current, updates);

  const client = getAdminClient();
  const { error } = await client
    .from("site_settings")
    .update({ settings: merged, updatedAt: new Date().toISOString() })
    .eq("id", 1);

  if (error) throw new Error("Failed to update settings");
  return merged;
}

function deepMerge(target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    const sourceVal = source[key];
    const targetVal = result[key];
    if (
      sourceVal && typeof sourceVal === "object" && !Array.isArray(sourceVal) &&
      targetVal && typeof targetVal === "object" && !Array.isArray(targetVal)
    ) {
      result[key] = deepMerge(targetVal as Record<string, unknown>, sourceVal as Record<string, unknown>);
    } else {
      result[key] = sourceVal;
    }
  }
  return result;
}
