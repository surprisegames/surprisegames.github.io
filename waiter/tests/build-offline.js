/* Wobbly Waiter: the offline copy for buyers, the whole game in one HTML file (fonts, art, code inside).
   node waiter/tests/build-offline.js <out.html>
   Opened from a computer (file://) there is no motion sensor, so the game shows a note and plays with the mouse. */
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, ".."), out = process.argv[2] || path.join(dir, "4-Wobbly-Waiter-Offline-copy.html");
let html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const b64 = f => fs.readFileSync(path.join(dir, f)).toString("base64");
let css = fs.readFileSync(path.join(dir, "waiter.css"), "utf8").replace(/url\((fonts\/[^)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
const js = f => fs.readFileSync(path.join(dir, f), "utf8").replace(/<\/script/gi, "<\\/script");
html = html
  .replace(/<link rel="manifest"[^>]*>\n?/, "").replace(/<link rel="apple-touch-icon"[^>]*>\n?/, "").replace(/<link rel="preload"[^>]*>\n?/g, "")
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="data:image/svg+xml;base64,${b64("icon.svg")}">`)
  .replace(/<link rel="stylesheet" href="waiter.css[^"]*">/, () => `<style>\n${css}\n</style>`)
  .replace(/<script src="\.\.\/core\/app\.js[^"]*"><\/script>/, () => `<script>\n${js("../core/app.js")}\n</script>`)
  .replace(/<script src="(art\.js|ww-engine\.js|game\.js)[^"]*"><\/script>/g, (_, f) => `<script>\n${js(f)}\n</script>`)
  .replace("<title>Wobbly Waiter · SurpriseGames</title>", "<title>Wobbly Waiter · offline copy · SurpriseGames</title>");
if (/src="(?!data:)[^"]+\.(js|css)/.test(html) || /href="(?!data:)[^"#]+\.(css|woff2)/.test(html)) throw new Error("a file is still linked, not inside");
fs.writeFileSync(out, html);
console.log("offline copy:", out, Math.round(html.length / 1024) + " KB");
