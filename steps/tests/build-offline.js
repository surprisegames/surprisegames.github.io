/* Secret Steps: the offline copy for buyers, the whole game (fonts, art, film) in one HTML file. node steps/tests/build-offline.js <out.html> */
const fs = require("fs"), path = require("path"), dir = path.join(__dirname, ".."), out = process.argv[2];
const b64 = f => fs.readFileSync(path.join(dir, f)).toString("base64"), js = f => fs.readFileSync(path.join(dir, f), "utf8").replace(/<\/script/gi, "<\\/script");
const css = fs.readFileSync(path.join(dir, "steps.css"), "utf8").replace(/url\((fonts\/[^)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
let h = fs.readFileSync(path.join(dir, "index.html"), "utf8")
  .replace(/<link rel="manifest"[^>]*>\n?/, "").replace(/<link rel="apple-touch-icon"[^>]*>\n?/, "").replace(/<link rel="preload"[^>]*>\n?/g, "")
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="data:image/svg+xml;base64,${b64("icon.svg")}">`)
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>\n${css}\n</style>`)
  .replace(/<script src="\.\.\/core\/app\.js[^"]*"><\/script>/, () => `<script>window.STEPS_FILM="data:video/mp4;base64,${b64("how-to-play.mp4")}"</script>\n<script>\n${js("../core/app.js")}\n</script>`)
  .replace(/<script src="(art\.js|steps-engine\.js|game\.js)[^"]*"><\/script>/g, (_, f) => `<script>\n${js(f).replace(/poster="how-to-play\.jpg"/, "")}\n</script>`)
  .replace("Pirate Crew · SurpriseGames</title>", "Pirate Crew · offline copy · SurpriseGames</title>");
if (/src="(?!data:)[^"$]+\.(js|css)/.test(h) || /href="(?!data:)[^"#]+\.(css|woff2)/.test(h)) throw new Error("a file is still linked, not inside");
fs.writeFileSync(out, h); console.log("offline copy", Math.round(h.length / 1024) + " KB");
