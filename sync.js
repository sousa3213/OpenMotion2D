const fs = require("node:fs");
const html = fs.readFileSync("demo.html", "utf8");
const engine = fs.readFileSync("motion.js", "utf8");
const block = /<script id="engine">[\s\S]*?<\/script>/;
if (!block.test(html)) throw Error("Engine block missing");
fs.writeFileSync("demo.html", html.replace(block, () => '<script id="engine">\n' + engine + '\n</script>'));
