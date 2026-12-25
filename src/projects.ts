export const SITE = {
  name: "quantavil",
  url: "https://quantavil.pages.dev",
  github: "https://github.com/quantavil",
  title: "quantavil: web apps",
  description: "Web apps by quantavil. Open any of them in your browser.",
} as const;

/** A web app shows a screenshot of itself. A project with no interface shows terminal lines. */
type Preview =
  | { live: string; terminal?: never }
  /** Lines starting with `$ ` are commands; the rest is their output. */
  | { live?: never; terminal: string[] };

export type Project = Preview & {
  /** Lowercase, unique. Used for the link anchor and the screenshot file names. */
  id: string;
  name: string;
  repo: string;
  summary: string;
  /** Backdrop, text, and the colour of the frame and button (`onAccent` is the button's text). */
  theme: { bg: string; fg: string; accent: string; onAccent: string };
  /** agent-browser commands that put the app in a good state before `bun run shots`. */
  prepare?: { desk?: string[][]; phone?: string[][] };
};

// What the px0 screenshot shows.
const NOTE =
  "# Release notes\n\nShare **Markdown** or code with a link.\n\n```ts\nconst key = await crypto.subtle.generateKey(\n  { name: 'AES-GCM', length: 256 },\n  true,\n  ['encrypt', 'decrypt'],\n);\n```\n\n| Feature | Default |\n| --- | --- |\n| Expiry | 1 day |\n| Encryption | optional |\n| Burn after read | off |\n";

// A screenshot of covers says more than the logged-out landing page.
const SEASONAL = [
  ["open", "https://anidash.pages.dev/seasonal"],
  ["wait", "6000"],
];

// The dark theme with results open, since search is the point of the app.
const SEARCH = [
  ["set", "media", "dark"],
  ["fill", "input[type=search]", "password manager"],
  // Headless Chromium draws scrollbars, which push the phone layout off centre.
  ["eval", "document.querySelectorAll('*').forEach((e) => (e.style.scrollbarWidth = 'none'))"],
];

const DISMISS_TIP = [["eval", "document.querySelector('.hint button')?.click()"]];

// Order here is the order in the picker.
export const PROJECTS: Project[] = [
  {
    id: "anidash",
    name: "AniDash",
    repo: "Anidash",
    live: "https://anidash.pages.dev",
    summary: "A personal anime tracker on MyAnimeList that also works offline.",
    theme: { bg: "#171231", fg: "#f4f2ff", accent: "#a797ff", onAccent: "#171231" },
    prepare: {
      desk: SEASONAL,
      phone: SEASONAL,
    },
  },
  {
    id: "unito",
    name: "Unito",
    repo: "unito",
    live: "https://unito.pages.dev",
    summary: "One box for units, currency, GST, dates, time zones and maths.",
    theme: { bg: "#f1682c", fg: "#1d0c03", accent: "#1d0c03", onAccent: "#fff6f0" },
    prepare: {
      desk: [["fill", "input.smartbar", "2 lakh inr to usd"]],
      phone: [["fill", "input.smartbar", "2 lakh inr to usd"]],
    },
  },
  {
    id: "lmlite",
    name: "lmlite",
    repo: "lmlite",
    live: "https://lmlite.pages.dev",
    summary: "Compare language models by intelligence, price and speed.",
    theme: { bg: "#181813", fg: "#f5f0de", accent: "#ffd84a", onAccent: "#181813" },
  },
  {
    id: "px0",
    name: "px0",
    repo: "px0",
    live: "https://px0.iyzi.workers.dev",
    summary: "Paste Markdown or code and share the link, encrypted if you like.",
    theme: { bg: "#ecaf2f", fg: "#1f1703", accent: "#1f1703", onAccent: "#fff8e8" },
    prepare: {
      desk: [
        ["fill", "textarea", NOTE],
        ["find", "role", "button", "click", "--name", "Split"],
      ],
      phone: [
        ["fill", "textarea", NOTE],
        ["find", "role", "button", "click", "--name", "Preview"],
      ],
    },
  },
  {
    id: "seaxch",
    name: "Seaxch",
    repo: "seaxch",
    live: "https://seaxch.pages.dev",
    summary: "Instant search over the FMHY link directory, with no accounts or tracking.",
    theme: { bg: "#2a6599", fg: "#f2f8ff", accent: "#f2f8ff", onAccent: "#1d4a73" },
    prepare: {
      desk: SEARCH,
      phone: SEARCH,
    },
  },
  {
    id: "cinedb",
    name: "CineDB",
    repo: "cinedb",
    live: "https://cinedb.pages.dev",
    summary: "Popular movies and series with fast search, filters and a private watchlist.",
    theme: { bg: "#10343a", fg: "#eafaf7", accent: "#7ee0cd", onAccent: "#08262a" },
  },
  {
    id: "gitradar",
    name: "GitRadar",
    repo: "gitradar",
    live: "https://gitradar.pages.dev",
    summary: "Trending GitHub repos by day, week, month or year, with AI picks on your own key.",
    theme: { bg: "#f2eee0", fg: "#121211", accent: "#121211", onAccent: "#ffdc57" },
    // The first-visit tip would cover part of the list.
    prepare: {
      desk: DISMISS_TIP,
      phone: DISMISS_TIP,
    },
  },
];
