// Zips extension/ into public/downloads/scrolltrack-extension.zip so it can
// be served as a plain static file at /downloads/scrolltrack-extension.zip
// (linked from the /download page's "Download Extension" button).
//
// Runs automatically before `npm run dev` and `npm run build` (see the
// "predev"/"prebuild" scripts in package.json), so the zip is always fresh
// against whatever is currently in extension/. You can also run it by hand:
//   npm run zip:extension
const fs = require("fs");
const path = require("path");
const archiver = require("archiver");

const src = path.join(__dirname, "..", "extension");
const outDir = path.join(__dirname, "..", "public", "downloads");
const outFile = path.join(outDir, "scrolltrack-extension.zip");

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const output = fs.createWriteStream(outFile);
const archive = archiver("zip", { zlib: { level: 9 } });

output.on("close", () => {
  console.log(`[zip-extension] wrote ${outFile} (${archive.pointer()} bytes)`);
});
archive.on("error", (err) => {
  throw err;
});

archive.pipe(output);
archive.directory(src, false);
archive.finalize();