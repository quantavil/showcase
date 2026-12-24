/** Captures each project's live app: `bun run shots` for all, `bun run shots <id>...` for some. */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { $ } from "bun";
import { PROJECTS } from "../src/projects";

const SIZES = {
  desk: { width: 1440, height: 900, outputs: [1440, 720] },
  phone: { width: 390, height: 844, outputs: [780, 390] },
} as const;

const wanted = process.argv.slice(2);
const unknown = wanted.filter((id) => !PROJECTS.some((p) => p.id === id));
if (unknown.length > 0) throw new Error(`No project with id: ${unknown.join(", ")}`);

const temp = await mkdtemp(join(tmpdir(), "shots-"));
const browser = (...args: string[]) => $`agent-browser --session shots ${args}`.quiet();

try {
  for (const project of PROJECTS.filter((p) => wanted.length === 0 || wanted.includes(p.id))) {
    if (!project.live) continue;
    for (const kind of ["desk", "phone"] as const) {
      const { width, height, outputs } = SIZES[kind];
      await browser("open", project.live);
      await browser("set", "viewport", String(width), String(height), "2");
      await browser("reload");
      await browser("wait", "3500");
      for (const step of project.prepare?.[kind] ?? []) await browser(...step);
      await browser("wait", "1500");
      const raw = join(temp, `${project.id}-${kind}.png`);
      await browser("screenshot", raw);
      for (const size of outputs) {
        const out = `src/shots/${project.id}-${kind}-${size}.webp`;
        await $`magick ${raw} -resize ${`${size}x`} -quality 80 ${out}`;
      }
    }
    console.log(`captured ${project.id}`);
  }
} finally {
  await browser("close").nothrow();
  await rm(temp, { recursive: true, force: true });
}
