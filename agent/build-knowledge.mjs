// Builds agent/knowledge.md: everything the terminal agent is allowed to know.
//   npm run knowledge
// It reads public pages only. The resume is never read (it has a phone number and a town),
// and neither are drafts. If the homepage's structure changes, this stops with an error
// instead of quietly dropping a section.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { fromHtml } from "hast-util-from-html";
import { toText } from "hast-util-to-text";
import { visit, EXIT } from "unist-util-visit";
import { parse as parseYaml } from "yaml";

const ROOT = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), "utf8");

// Published, but not Ricardo's own words. Remove an entry once the post is rewritten.
export const HELD_BACK = {
  "spot-interruptions": "sample text written to show the layout",
};

function find(node, test, what) {
  let hit;
  visit(node, "element", (n) => { if (test(n)) { hit = n; return EXIT; } });
  if (!hit) throw new Error(`build-knowledge: can't find ${what} in site/index.html`);
  return hit;
}
function all(node, tag) {
  const hits = [];
  visit(node, "element", (n) => { if (n.tagName === tag) hits.push(n); });
  return hits;
}
const text = (n) => toText(n).replace(/\s+/g, " ").trim();
const sentence = (s) => (/[.!?]$/.test(s) ? s : `${s}.`);

function atLeast(list, n, what) {
  if (list.length < n) throw new Error(`build-knowledge: expected at least ${n} ${what}, found ${list.length}`);
  return list;
}

// Table rows whose last cell is "<b>name</b><br>detail".
function parts(sheet) {
  return all(sheet, "tr").filter((r) => all(r, "td").length === 3).map((r) => {
    const cell = all(r, "td")[2];
    const name = text(find(cell, (n) => n.tagName === "b", "a bold name in a table row"));
    return { name, detail: text(cell).slice(name.length).trim() };
  });
}

export function publicEntries(folder) {
  const dir = new URL(`src/content/${folder}/`, ROOT);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => {
      const m = readFileSync(new URL(f, dir), "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
      if (!m) throw new Error(`build-knowledge: ${folder}/${f} has no frontmatter`);
      return { slug: f.slice(0, -3), data: parseYaml(m[1]), body: m[2].replace(/<!--[\s\S]*?-->/g, "").trim() };
    })
    .filter((p) => p.data.draft !== true && !HELD_BACK[p.slug]);
}

export function buildKnowledge() {
  const html = read("site/index.html");
  const tree = fromHtml(html);
  const sheet = (id) => find(tree, (n) => n.properties?.id === `sheet-${id}`, `#sheet-${id}`);
  const out = [];
  const section = (title, source, lines) => out.push(`## ${title}\nSource: ${source}\n\n${lines.join("\n")}`);

  const lead = text(find(tree, (n) => n.tagName === "p" && n.properties?.className?.includes("lead"), "the homepage sentence"));
  section("Summary", "/", [`Ricardo Herrera. ${lead}`]);

  const notes = all(find(sheet("about"), (n) => n.tagName === "ol", "the About notes"), "li").map(text)
    .filter((n) => !/Do not scale from drawing/.test(n));
  section("About", "/#about", atLeast(notes, 4, "About notes").map((n) => `- ${n}`));

  section("Selected work", "/#work",
    atLeast(parts(sheet("work")), 4, "projects").map((p) => `- ${p.name}: ${p.detail}`));

  const logSource = html.match(/const LOG = (\[[\s\S]*?\n\]);/);
  if (!logSource) throw new Error("build-knowledge: can't find the terminal's work history (LOG)");
  const log = vm.runInNewContext(logSource[1]);
  section("Work history, newest first", "/#terminal", atLeast([...log], 5, "roles").map((r) =>
    `- ${r.date}${r.end ? ` to ${r.end}` : ""}: ${sentence(r.msg)} ${r.body.replace(/\n/g, " ")}`));

  section("Things Ricardo uses", "/#archive",
    atLeast(parts(sheet("archive")), 4, "archive items").map((p) => `- ${p.name}: ${p.detail}`));

  const contact = sheet("contact");
  const links = all(contact, "a").map((a) => [text(a), a.properties.href])
    .filter(([, href]) => href.startsWith("https://"));
  const invite = text(find(contact, (n) => n.tagName === "p", "the contact sentence"));
  section("Contact", "/#contact", [
    `- ${invite}`,
    "- Email: ricardo@ricardoherrera.co",
    ...atLeast(links, 3, "contact links").map(([name, href]) => `- ${name}: ${href}`),
  ]);

  for (const w of publicEntries("work"))
    section(`Case study: ${w.data.title}`, `/work/${w.slug}/`, [w.data.dek ?? "", "", w.body]);
  for (const p of publicEntries("writing"))
    section(`Post: ${p.data.title}`, `/writing/${p.slug}/`, [p.data.dek ?? "", "", p.body]);

  return `# What ricardoherrera.co says about Ricardo Herrera\n\n"I" and "we" in this text are Ricardo and his team.\n\n${out.join("\n\n")}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const md = buildKnowledge();
  writeFileSync(new URL("agent/knowledge.md", ROOT), md);
  console.log(`agent/knowledge.md: ${md.split(/\s+/).length} words, ${(md.match(/^Source: /gm) ?? []).length} sources`);
}
