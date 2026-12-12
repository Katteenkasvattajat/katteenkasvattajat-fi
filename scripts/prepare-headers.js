/**
 * [[headers]] in netlify.toml is global and cannot vary by deploy context.
 * On deploy previews and branch deploys, write X-Robots-Tag into _headers
 * so non-production URLs stay out of search indexes. Production does not
 * receive that header.
 */
const fs = require("fs");
const path = require("path");

const context = process.env.CONTEXT || "";
const nonProduction = context === "deploy-preview" || context === "branch-deploy";

if (!nonProduction) {
  process.exit(0);
}

const file = path.join(__dirname, "..", "_headers");
const block = "/*\n  X-Robots-Tag: noindex\n";
const prefix = fs.existsSync(file) && fs.statSync(file).size > 0 ? "\n" : "";
fs.appendFileSync(file, prefix + block);
console.log("Added X-Robots-Tag: noindex for context " + context);
