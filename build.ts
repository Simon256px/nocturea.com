import vento from "ventojs";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import projects from "./src/_data/projects.js";

const SRC_DIR = join(import.meta.dir, "src");
const OUT_DIR = join(import.meta.dir, "_site");

const env = vento({
  includes: join(SRC_DIR, "_includes"),
  autoDataVarname: true,
});

const globalData = Bun.YAML.parse(readFileSync(join(SRC_DIR, "_data.yml"), "utf8")) as Record<string, unknown>;

function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  return {
    data: (Bun.YAML.parse(m[1]) as Record<string, unknown>) ?? {},
    body: m[2],
  };
}

async function renderWithLayouts(templateSource: string, pageData: Record<string, unknown>): Promise<string> {
  const merged: Record<string, unknown> = { ...globalData, projects, ...pageData };
  const rendered = await env.runString(templateSource, merged);
  let html = rendered.content;
  let layout = merged.layout as string | undefined;
  while (layout) {
    const layoutRaw = readFileSync(join(SRC_DIR, "_includes", layout), "utf8");
    const parsed = parseFrontmatter(layoutRaw);
    const nextLayout = parsed.data.layout as string | undefined;
    const layoutData: Record<string, unknown> = { ...merged, ...parsed.data, content: html };
    delete layoutData.layout;
    const out = await env.runString(parsed.body, layoutData);
    html = out.content;
    layout = nextLayout;
  }
  return html;
}

function writeOut(relPath: string, content: string): void {
  const clean = relPath.replace(/^\/+/, "");
  const full = join(OUT_DIR, clean);
  mkdirSync(join(full, ".."), { recursive: true });
  writeFileSync(full, content, "utf8");
}

const t0 = performance.now();
rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

cpSync(join(SRC_DIR, "styles.css"), join(OUT_DIR, "styles.css"));
cpSync(join(SRC_DIR, "js"), join(OUT_DIR, "js"), { recursive: true });
cpSync(join(SRC_DIR, "fonts"), join(OUT_DIR, "fonts"), { recursive: true });
cpSync(join(SRC_DIR, "public"), join(OUT_DIR, "public"), { recursive: true });

const staticPages = [
  ["index.vto", "index.html"],
  ["work.vto", "work.html"],
  ["services.vto", "services.html"],
  ["about.vto", "about.html"],
  ["contact.vto", "contact.html"],
  ["404.vto", "404.html"],
];

for (const [srcFile, outFile] of staticPages) {
  const raw = readFileSync(join(SRC_DIR, srcFile), "utf8");
  const { data, body } = parseFrontmatter(raw);
  const html = await renderWithLayouts(body, data);
  writeOut(outFile, html);
}

const caseLayoutRaw = readFileSync(join(SRC_DIR, "_includes", "layouts", "case.vto"), "utf8");
const caseParsed = parseFrontmatter(caseLayoutRaw);

for (const project of projects) {
  const html = await renderWithLayouts(caseParsed.body, {
    ...caseParsed.data,
    url: project.url,
    title: `${project.name} — Nocturea`,
    description: project.summary,
    active: "work",
    project,
  });
  writeOut(project.url, html);
}

const ms = (performance.now() - t0).toFixed(1);
console.log(`Built ${staticPages.length} pages + ${projects.length} case studies into _site/ in ${ms} ms`);
