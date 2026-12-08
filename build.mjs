import { cpSync, mkdirSync } from "node:fs";

mkdirSync("dist", { recursive: true });
for (const path of ["index.html", "style.css", "script.js", "assets", "public", "robots.txt", "sitemap.xml"]) {
  cpSync(path, `dist/${path}`, { recursive: true, force: true });
}
