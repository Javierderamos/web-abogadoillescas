import { readdir, mkdir, cp, rm, writeFile, stat } from "node:fs/promises";
import { dirname, join, relative, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, ".cloudflare-dist");
const dirs = new Set(["fonts", "img", "publicaciones"]);
const extensions = new Set([".html", ".css", ".js", ".xml", ".txt", ".svg", ".webp", ".png", ".jpg", ".jpeg", ".gif", ".ico", ".avif", ".woff", ".woff2", ".pdf", ".json", ".webmanifest"]);
let count = 0;
// Only publish known web assets, not repository metadata, source configs or credentials.
async function copyAssets(dir, topLevel = false) {
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    if (entry.name.startsWith(".")) continue;
    const source = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!topLevel || dirs.has(entry.name)) await copyAssets(source);
    } else if (entry.isFile() && extensions.has(extname(entry.name).toLowerCase())) {
      const target = join(out, relative(root, source));
      await mkdir(dirname(target), {recursive: true});
      await cp(source, target);
      count++;
    }
  }
}
await rm(out, {recursive: true, force: true});
await mkdir(out, {recursive:true});
await copyAssets(root, true);
for (const required of ["index.html", "sitemap.xml", "robots.txt", "estilos.css"]) {
  if (!(await stat(join(out, required))).isFile()) throw new Error("Missing required asset: " + required);
}
// The preview domain must never compete with the production domain in search.
await writeFile(join(out, "_headers"), "https://:version.:subdomain.workers.dev/*\n  X-Robots-Tag: noindex\n");
console.log("Prepared " + count + " public assets for Cloudflare");
