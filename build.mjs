import vento from "ventojs";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import projects from "./src/_data/projects.js";

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC_DIR = join(ROOT, "src");
const OUT_DIR = join(ROOT, "_site");
// Hosts that look for the default static folder after `npm run build`.
const PUBLIC_DIR = join(ROOT, "public");

const env = vento({
  includes: join(SRC_DIR, "_includes"),
  autoDataVarname: true,
});

function parseScalar(value) {
  const v = value.trim();
  if (v === "") return "";
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  if (v === "true") return true;
  if (v === "false") return false;
  if (v === "null" || v === "~") return null;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

// The site YAML is a flat map, plus lists of flat maps for the two navs.
function parseYaml(raw) {
  const root = {};
  let listKey = null;
  let currentItem = null;

  for (const line of raw.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const listItem = line.match(/^\s*-\s+(.*)$/);
    if (listItem) {
      if (!listKey || !Array.isArray(root[listKey])) {
        throw new Error("YAML list item without a list key: " + line);
      }
      currentItem = {};
      root[listKey].push(currentItem);
      const kv = listItem[1].match(/^([^:]+):\s*(.*)$/);
      if (!kv) throw new Error("YAML list item is not a map: " + line);
      currentItem[kv[1].trim()] = parseScalar(kv[2]);
      continue;
    }

    const nested = line.match(/^\s+([^:]+):\s*(.*)$/);
    if (nested && currentItem) {
      currentItem[nested[1].trim()] = parseScalar(nested[2]);
      continue;
    }

    const top = line.match(/^([^:\s][^:]*):\s*(.*)$/);
    if (!top) throw new Error("Unsupported YAML line: " + line);
    const key = top[1].trim();
    const value = top[2];
    currentItem = null;
    if (value.trim() === "") {
      root[key] = [];
      listKey = key;
    } else {
      root[key] = parseScalar(value);
      listKey = null;
    }
  }

  return root;
}

const globalData = parseYaml(readFileSync(join(SRC_DIR, "_data.yml"), "utf8"));

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  return {
    data: parseYaml(m[1]) ?? {},
    body: m[2],
  };
}

async function renderWithLayouts(templateSource, pageData) {
  const merged = { ...globalData, projects, ...pageData };
  const rendered = await env.runString(templateSource, merged);
  let html = rendered.content;
  let layout = merged.layout;
  while (layout) {
    const layoutRaw = readFileSync(join(SRC_DIR, "_includes", layout), "utf8");
    const parsed = parseFrontmatter(layoutRaw);
    const nextLayout = parsed.data.layout;
    const layoutData = { ...merged, ...parsed.data, content: html };
    delete layoutData.layout;
    const out = await env.runString(parsed.body, layoutData);
    html = out.content;
    layout = nextLayout;
  }
  return html;
}

function writeOut(relPath, content) {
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

const PAGES = ["index", "work", "services", "about", "contact"];
const frPath = (p) => (p === "index" ? "/" : "/" + p + ".html");
const enPath = (p) => (p === "index" ? "/en/" : "/en/" + p + ".html");

// Français par défaut à la racine, anglais sous /en/.
const staticPages = [
  ...PAGES.map((p) => [p + ".vto", p + ".html", { lang: "fr", enUrl: enPath(p), frUrl: frPath(p) }]),
  ...PAGES.map((p) => ["en/" + p + ".vto", "en/" + p + ".html", { lang: "en", enUrl: enPath(p), frUrl: frPath(p) }]),
  ["404.vto", "404.html", { lang: "fr" }],
];

for (const [srcFile, outFile, defaults] of staticPages) {
  const raw = readFileSync(join(SRC_DIR, srcFile), "utf8");
  const { data, body } = parseFrontmatter(raw);
  const html = await renderWithLayouts(body, { ...defaults, ...data });
  writeOut(outFile, html);
}

const caseLayoutRaw = readFileSync(join(SRC_DIR, "_includes", "layouts", "case.vto"), "utf8");
const caseParsed = parseFrontmatter(caseLayoutRaw);

const caseUi = {
  fr: {
    back: "← Projets",
    backHref: "/work.html",
    kicker: "( 02 ) — ÉTUDE DE CAS",
    client: "Client",
    scope: "Mission",
    year: "Année",
    duration: "Durée",
    context: "Le contexte",
    reasoning: "Le raisonnement",
    shipped: "Les livrables",
    next: "Projet suivant",
    open: "Ouvrir",
  },
  en: {
    back: "← Work",
    backHref: "/en/work.html",
    kicker: "( 02 ) — CASE STUDY",
    client: "Client",
    scope: "Scope",
    year: "Year",
    duration: "Duration",
    context: "The context",
    reasoning: "The reasoning",
    shipped: "What shipped",
    next: "Next project",
    open: "Open",
  },
};

function ordinal(index) {
  return String(index + 1).padStart(2, "0");
}

function caseProject(project, lang) {
  if (lang === "en") return project;
  const copy = project.fr;
  return {
    ...project,
    client: copy.client,
    kind: copy.kind,
    duration: copy.duration,
    summary: copy.summary,
    context: copy.context,
    reasons: copy.reasons.map((reason, index) => ({ ...reason, num: ordinal(index) })),
    deliverables: copy.deliverables.map((label, index) => ({ label, num: ordinal(index) })),
    tiles: project.tiles.map((tile, index) => ({ ...tile, label: copy.tiles[index] })),
    gallery: project.gallery.map((item, index) => ({ ...item, label: copy.gallery[index] })),
    nextUrl: project.nextUrlFr,
  };
}

for (const project of projects) {
  for (const lang of ["fr", "en"]) {
    const localized = caseProject(project, lang);
    const url = lang === "fr" ? project.urlFr : project.urlEn;
    const html = await renderWithLayouts(caseParsed.body, {
      ...caseParsed.data,
      lang,
      enUrl: project.urlEn,
      frUrl: project.urlFr,
      url,
      title: `${project.name} — Nocturea`,
      description: localized.summary,
      active: "work",
      project: localized,
      ui: caseUi[lang],
    });
    writeOut(url, html);
  }
}

// Anciennes adresses : /fr/* (ancien français) restent valides grâce à de
// minuscules pages de redirection (meta refresh + canonical, sans script).
// /work/<slug>.html n'est plus une redirection : c'est l'étude de cas française.
function redirectStub(to) {
  const abs = "https://nocturea.com" + to;
  return "<!DOCTYPE html>\n<html lang=\"fr\">\n<head>\n<meta charset=\"utf-8\" />\n<title>Redirection — Nocturea</title>\n<meta name=\"robots\" content=\"noindex\" />\n<link rel=\"canonical\" href=\"" + abs + "\" />\n<meta http-equiv=\"refresh\" content=\"0; url=" + to + "\" />\n</head>\n<body>\n<p><a href=\"" + to + "\">Redirection vers " + abs + "</a></p>\n</body>\n</html>\n";
}
for (const p of PAGES) writeOut("fr/" + p + ".html", redirectStub(frPath(p)));
// The identity guidelines used to be a separate case study. Keep the old
// addresses alive and send them to the studio case, where those plates now live.
writeOut("en/work/nocturea-identity.html", redirectStub("/en/work/nocturea.html"));
writeOut("work/nocturea-identity.html", redirectStub("/work/nocturea.html"));
// Lisière was the previous fourth concept. Keep the old addresses alive.
writeOut("en/work/lisiere.html", redirectStub("/en/work/maison-silex.html"));
writeOut("work/lisiere.html", redirectStub("/work/maison-silex.html"));

rmSync(PUBLIC_DIR, { recursive: true, force: true });
cpSync(OUT_DIR, PUBLIC_DIR, { recursive: true });

const ms = (performance.now() - t0).toFixed(1);
console.log(`Built ${staticPages.length} pages + redirections + ${projects.length * 2} case studies into _site/ and public/ in ${ms} ms`);
