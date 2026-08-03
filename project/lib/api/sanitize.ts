// Input sanitization utilities — strips HTML tags and normalizes strings
// to prevent XSS when user input is rendered in the DOM.

export function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .trim();
}

export function sanitizeEmail(input: string): string {
  return input.replace(/[^a-zA-Z0-9@._-]/g, "").trim().toLowerCase();
}

export function sanitizePhone(input: string): string {
  return input.replace(/[^0-9+()\-\s]/g, "").trim();
}

export function sanitizeUrl(input: string): string {
  const cleaned = input.trim();
  if (/^https?:\/\//i.test(cleaned) || cleaned.startsWith("/")) {
    return cleaned;
  }
  return "";
}
