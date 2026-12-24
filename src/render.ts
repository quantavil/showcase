import { PROJECTS, type Project, SITE } from "./projects";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const shot = (id: string, kind: "desk" | "phone", width: number) =>
  `/src/shots/${id}-${kind}-${width}.webp`;

// Each visitor gets one preview: the app as it looks on a screen shaped like theirs.
const screenshot = (p: Project) => `<picture>
      <source media="(max-aspect-ratio: 1/1)" srcset="${shot(p.id, "phone", 390)} 390w, ${shot(p.id, "phone", 780)} 780w" sizes="80vw" width="780" height="1688">
      <img src="${shot(p.id, "desk", 720)}" srcset="${shot(p.id, "desk", 720)} 720w, ${shot(p.id, "desk", 1440)} 1440w" sizes="70vw" width="1440" height="900" alt="" loading="lazy" decoding="async" draggable="false">
    </picture>`;

const terminal = (lines: string[]) =>
  `<pre>${lines.map((l) => (l.startsWith("$ ") ? `<b>${esc(l)}</b>` : esc(l))).join("\n")}</pre>`;

const item = (p: Project) => {
  const source = `${SITE.github}/${p.repo}`;
  const main = p.live ?? source;
  return `<article id="${p.id}" style="--bg:${p.theme.bg};--fg:${p.theme.fg};--accent:${p.theme.accent};--on-accent:${p.theme.onAccent}">
  <a class="card" href="${main}" aria-label="${esc(p.name)}" draggable="false"><span data-name="${esc(p.name)}">
    ${p.terminal ? terminal(p.terminal) : screenshot(p)}
  </span></a>
  <div class="caption">
    <h2>${esc(p.name)}</h2>
    <p>${esc(p.summary)}</p>
    <p class="actions">${
      p.live
        ? `<a class="button" href="${p.live}">Open ${esc(p.name)}</a><a href="${source}">Source code</a>`
        : `<a class="button" href="${source}">View ${esc(p.name)} on GitHub</a>`
    }</p>
  </div>
</article>`;
};

// Without JavaScript the projects are a plain list; picker.ts turns them into the carousel.
export const page = () => `<header>
  <h1>${SITE.name}<span class="sr"> projects</span></h1>
  <a href="${SITE.github}">GitHub</a>
</header>
<main>
${PROJECTS.map(item).join("\n")}
</main>`;
