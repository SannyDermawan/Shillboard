/** Public address of the site: set explicitly on GitHub Pages, taken from Vercel's own
 *  production domain on Vercel, and the GitHub Pages address otherwise. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://sannydermawan.github.io/Shillboard")
).replace(/\/$/, "");
