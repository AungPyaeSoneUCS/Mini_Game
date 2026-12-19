const DEFAULT_SITE_URL = "https://titanedu.vercel.app";

// Set NEXT_PUBLIC_SITE_URL per environment (for example a preview domain).
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (configured || DEFAULT_SITE_URL).replace(/\/+$/, "");
}
