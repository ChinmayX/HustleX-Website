// Site-wide values shared by every brand on the domain (HustleX today, Kin, GRIT later).

/** Public origin, no trailing slash. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://hustlex.club").replace(/\/$/, "");
