import { readFileSync, writeFileSync } from "node:fs";

const builtHtml = readFileSync("dist/index.html", "utf8");
const previewHtml = builtHtml.replaceAll('"/assets/', '"./dist/assets/');

writeFileSync("he-kaifeng-portfolio.html", previewHtml);
