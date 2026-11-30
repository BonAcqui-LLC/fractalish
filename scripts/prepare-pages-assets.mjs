import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fs.realpathSync(fileURLToPath(new URL("..", import.meta.url)));
const cache = path.join(root, ".wrangler");
const output = path.join(cache, "pages-assets");
const files = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
  .split("\0")
  .filter((file) => file && !file.startsWith("docs/visual-audit/") && !file.startsWith("functions/"));

fs.mkdirSync(cache, { recursive: true });
if (fs.realpathSync(cache) !== cache || fs.lstatSync(output, { throwIfNoEntry: false })?.isSymbolicLink()) {
  throw new Error("The Pages staging directory must be inside the checkout.");
}
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output);

for (const file of files) {
  const source = path.join(root, file);
  if (!fs.lstatSync(source).isFile()) throw new Error(`Expected a tracked file at ${file}`);
  const target = path.join(output, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}

console.log(`Cloudflare Pages: staged ${files.length} files in .wrangler/pages-assets.`);
