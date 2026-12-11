// Site-wide settings. Change the name or domain here.
export const SITE = {
  name: "Not Fooled",
  tagline: "Practice spotting scams",
  description:
    "Free practice for spotting scam texts and emails. Realistic US messages from banks, USPS, Amazon, the IRS and more. Find the warning signs and learn how you could have known.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://notfooled.org").replace(/\/$/, ""),
  email: "hello@notfooled.org",
  /** Shown on /about once filled in. Leave name empty to hide the "Who made this" section. */
  maker: {
    name: "",
    location: "Nigeria",
    linkedin: "",
  },
  github: "",
} as const;

export const absoluteUrl = (path = "/") => `${SITE.url}${path}`;
