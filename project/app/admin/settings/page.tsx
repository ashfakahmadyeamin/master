"use client";

import { useEffect, useState } from "react";
import { Save, AlertTriangle, ToggleLeft, ToggleRight, Palette, Type, Search } from "lucide-react";

type SiteSettings = {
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
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        setSettings(data.data ?? {});
      } catch {
        // Handle silently
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // Handle silently
    } finally {
      setSaving(false);
    }
  };

  const update = (path: string, value: unknown) => {
    if (!settings) return;
    const keys = path.split(".");
    const newSettings = { ...settings } as Record<string, unknown>;
    let obj = newSettings;
    for (let i = 0; i < keys.length - 1; i++) {
      obj[keys[i]] = { ...(obj[keys[i]] as object) };
      obj = obj[keys[i]] as Record<string, unknown>;
    }
    obj[keys[keys.length - 1]] = value;
    setSettings(newSettings as SiteSettings);
  };

  if (loading || !settings) {
    return <div className="flex justify-center py-24"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>;
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">Site Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage site-wide configuration</p>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="btn-base bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 text-sm rounded-md">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      {/* Maintenance Mode */}
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <h2 className="font-display text-lg font-semibold text-primary">Maintenance Mode</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">When enabled, visitors see a maintenance page instead of the site.</p>
        <label className="mt-4 flex items-center gap-3">
          <input type="checkbox" checked={settings.maintenanceMode ?? false}
            onChange={(e) => update("maintenanceMode", e.target.checked)}
            className="h-5 w-5 rounded border-border" />
          <span className="text-sm font-medium">Enable maintenance mode</span>
        </label>
      </section>

      {/* Feature Toggles */}
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <ToggleLeft className="h-5 w-5 text-secondary" />
          <h2 className="font-display text-lg font-semibold text-primary">Feature Toggles</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Enable or disable site features.</p>
        <div className="mt-4 space-y-3">
          {[
            { key: "onlineOrdering", label: "Online Ordering" },
            { key: "reviews", label: "Reviews" },
            { key: "newsletter", label: "Newsletter Signup" },
            { key: "blog", label: "Blog" },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-3">
              <input type="checkbox"
                checked={(settings.featureToggles as Record<string, boolean>)?.[key] ?? false}
                onChange={(e) => update(`featureToggles.${key}`, e.target.checked)}
                className="h-5 w-5 rounded border-border" />
              <span className="text-sm font-medium">{label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Hero Content */}
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <Type className="h-5 w-5 text-secondary" />
          <h2 className="font-display text-lg font-semibold text-primary">Homepage Hero</h2>
        </div>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Headline</label>
            <input value={settings.hero?.headline ?? ""}
              onChange={(e) => update("hero.headline", e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Subheadline</label>
            <input value={settings.hero?.subheadline ?? ""}
              onChange={(e) => update("hero.subheadline", e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">CTA Text</label>
              <input value={settings.hero?.ctaText ?? ""}
                onChange={(e) => update("hero.ctaText", e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">CTA Link</label>
              <input value={settings.hero?.ctaLink ?? ""}
                onChange={(e) => update("hero.ctaLink", e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
            </div>
          </div>
        </div>
      </section>

      {/* Theme Colors */}
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-secondary" />
          <h2 className="font-display text-lg font-semibold text-primary">Theme Colors</h2>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Primary</label>
            <div className="flex items-center gap-2">
              <input type="color" value={settings.theme?.primaryColor ?? "#0B1F3B"}
                onChange={(e) => update("theme.primaryColor", e.target.value)}
                className="h-10 w-12 rounded border border-border" />
              <input value={settings.theme?.primaryColor ?? ""}
                onChange={(e) => update("theme.primaryColor", e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm font-mono" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Secondary</label>
            <div className="flex items-center gap-2">
              <input type="color" value={settings.theme?.secondaryColor ?? "#B8923D"}
                onChange={(e) => update("theme.secondaryColor", e.target.value)}
                className="h-10 w-12 rounded border border-border" />
              <input value={settings.theme?.secondaryColor ?? ""}
                onChange={(e) => update("theme.secondaryColor", e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm font-mono" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Accent</label>
            <div className="flex items-center gap-2">
              <input type="color" value={settings.theme?.accentColor ?? "#E8C874"}
                onChange={(e) => update("theme.accentColor", e.target.value)}
                className="h-10 w-12 rounded border border-border" />
              <input value={settings.theme?.accentColor ?? ""}
                onChange={(e) => update("theme.accentColor", e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm font-mono" />
            </div>
          </div>
        </div>
      </section>

      {/* SEO */}
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-secondary" />
          <h2 className="font-display text-lg font-semibold text-primary">SEO Defaults</h2>
        </div>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Default Title</label>
            <input value={settings.seo?.defaultTitle ?? ""}
              onChange={(e) => update("seo.defaultTitle", e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Default Description</label>
            <textarea value={settings.seo?.defaultDescription ?? ""}
              onChange={(e) => update("seo.defaultDescription", e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-secondary focus:outline-none" rows={2} />
          </div>
        </div>
      </section>

      {/* Logo */}
      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="font-display text-lg font-semibold text-primary">Logo Text</h2>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Main Text</label>
            <input value={settings.logo?.text ?? ""}
              onChange={(e) => update("logo.text", e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Subtext</label>
            <input value={settings.logo?.subtext ?? ""}
              onChange={(e) => update("logo.subtext", e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
          </div>
        </div>
      </section>
    </div>
  );
}
