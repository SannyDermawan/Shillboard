/** Public address of the site: NEXT_PUBLIC_SITE_URL when set, Vercel's own production
 *  domain on Vercel, and the live Vercel address otherwise. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://shillboard-drab.vercel.app")
).replace(/\/$/, "");
