/* The Night Train: the offline copy for buyers, the whole game in one HTML file (fonts, pictures, story, code inside).
   node nighttrain-test/tests/build-offline.js [<game folder>] [<out.html>]
   Built from the release folder (nighttrain/) by default. Progress is kept by the browser for this file. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "..");
const dir = path.resolve(process.argv[2] || path.join(root, "nighttrain"));
const out = process.argv[3] || path.join(dir, "..", "4-The-Night-Train-Offline-copy.html");
let html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const b64 = f => fs.readFileSync(path.join(dir, f)).toString("base64");
const css = fs.readFileSync(path.join(dir, "nt.css"), "utf8").replace(/url\((fonts\/[^)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
const js = f => fs.readFileSync(path.join(dir, f), "utf8").replace(/<\/script/gi, "<\\/script");
html = html
  .replace(/<link rel="manifest"[^>]*>\n?/, "").replace(/<link rel="apple-touch-icon"[^>]*>\n?/, "").replace(/<link rel="preload"[^>]*>\n?/g, "")
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="data:image/svg+xml;base64,${b64("icon.svg")}">`)
  .replace(/<link rel="stylesheet" href="nt\.css[^"]*">/, () => `<style>\n${css}\n</style>`)
  .replace(/<script src="\.\.\/core\/(engine|app)\.js[^"]*"><\/script>/g, (_, f) => `<script>\n${js("../core/" + f + ".js")}\n</script>`)
  .replace(/<script src="(nt-engine|story|cities|pics|tstory|tcities|tpics|game)\.js[^"]*"><\/script>/g, (_, f) => `<script>\n${js(f + ".js")}\n</script>`)
  .replace("<title>The Night Train · SurpriseGames</title>", "<title>The Night Train · offline copy · SurpriseGames</title>");
if (/<script src=/.test(html) || /href="(?!data:)[^"#]+\.(css|woff2)/.test(html) || /url\(fonts\//.test(html)) throw new Error("a file is still linked, not inside");
fs.writeFileSync(out, html);
console.log("offline copy:", out, Math.round(html.length / 1024) + " KB");
