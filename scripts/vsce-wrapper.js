"use strict";

const { Blob, File } = require("buffer");

// Polyfill global File and Blob for Node.js 18
if (typeof globalThis.Blob === "undefined") {
  globalThis.Blob = Blob;
}
if (typeof globalThis.File === "undefined") {
  globalThis.File = File;
}

// Now require vsce
const { execSync } = require("child_process");
const args = process.argv.slice(2);
execSync(`vsce ${args.join(" ")}`, { stdio: "inherit" });
