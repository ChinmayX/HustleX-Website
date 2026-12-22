// Runs after every install (package.json "postinstall").
//
// Google Fonts has started serving some font files at extensionless /l/font?kit= URLs. next/font in Next 15.5 reads
// the file extension from the URL and crashes the build with "Cannot read properties of null (reading '1')"
// (vercel/next.js#99114; fixed upstream in 16.4.3 only). This makes it fall back to woff2, as 16.4.3 does.
// Delete this script and the postinstall entry once the site is on Next 16.4.3 or later.
const fs = require("fs");
const path = require("path");

let file;
try {
	file = path.join(path.dirname(require.resolve("next/package.json")), "dist/compiled/@next/font/dist/google/loader.js");
} catch {
	process.exit(0); // next isn't installed (yet)
}
const from = "const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];";
const to = "const ext = (/\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl) || [, 'woff2'])[1];";
const src = fs.readFileSync(file, "utf8");
if (src.includes(to)) process.exit(0);
if (!src.includes(from)) {
	console.warn("patch-next-font: next/font's loader has changed, patch not applied; check if it's still needed");
	process.exit(0);
}
// Write a new file instead of editing in place: pnpm hard-links node_modules to its global store.
fs.unlinkSync(file);
fs.writeFileSync(file, src.replace(from, to));
console.log("patch-next-font: next/font falls back to woff2 for extensionless Google font URLs");
