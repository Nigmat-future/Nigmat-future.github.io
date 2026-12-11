// Bundle local assets so the preview can be opened directly from the filesystem.
import { build } from "vite";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const { output } = await build({
  build: { write: false, cssCodeSplit: false, rollupOptions: { output: { inlineDynamicImports: true } } },
});
const data = (path, type) => "data:" + type + ";base64," + readFileSync("public" + path).toString("base64");
const css = output
  .find((x) => x.fileName.endsWith(".css"))
  .source.replace(/\/fonts\/[\w-]+\.woff2/g, (m) => data(m, "font/woff2"));
const icon = data("/favicon.svg", "image/svg+xml");
const cv = readFileSync("public/Nigmat-Rahim-CV.pdf").toString("base64");
const script = output
  .find((x) => x.type === "chunk")
  .code.replaceAll('"/favicon.svg"', '"' + icon + '"')
  .replaceAll('"/Nigmat-Rahim-CV.pdf"', "cvPreview");
const licenses = ["newsreader", "geist"]
  .map((f) => readFileSync("public/fonts/" + f + "-LICENSE.txt", "utf8"))
  .join("\n");
const page = readFileSync("index.html", "utf8")
  .replace(/<link rel="preload"[^>]+>/, "")
  .replace("/favicon.svg", icon)
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () =>
      '<script type="module">const cvPreview=URL.createObjectURL(new Blob([Uint8Array.from(atob("' +
      cv +
      '"),c=>c.charCodeAt(0))],{type:"application/pdf"}));\n' +
      script.replace(/<\/script/gi, "<\\/script") +
      "<\/script>",
  )
  .replace("</body>", () => "<template>" + licenses + "</template></body>");
assert.ok(script.includes("cvPreview") && !script.includes('"/favicon.svg"'));
assert.ok(!page.includes('src="/') && !css.includes("/fonts/"));
const js = page.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
assert.equal((page.match(/data:font\/woff2;base64,/g) ?? []).length, 4);
assert.ok(!/\bimport\s*\(/.test(js) && js.includes(cv));
const syntax = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: js });
assert.equal(syntax.status, 0, syntax.stderr?.toString());
writeFileSync("Nigmat-Rahim.html", page);
console.log("Local file ready · Nigmat-Rahim.html");
