#!/usr/bin/env node
"use strict";

// Downloads the platform binary from GitHub Releases during npm install.
// Skipped entirely when AIMEE_SKIP_DOWNLOAD is set (e.g. offline mirrors).

const fs = require("fs");
const path = require("path");

const REPO = "swcstudiospace/aimeecodes";
const VERSION = require("../package.json").version;

function targetTriple(platform, arch) {
  const pair = `${arch}-${platform}`;
  switch (pair) {
    case "x64-linux":
      return "x86_64-unknown-linux-gnu";
    case "arm64-linux":
      return "aarch64-unknown-linux-gnu";
    case "x64-darwin":
      return "x86_64-apple-darwin";
    case "arm64-darwin":
      return "aarch64-apple-darwin";
    case "x64-win32":
      return "x86_64-pc-windows-msvc";
    default:
      throw new Error(`Unsupported platform: ${pair}`);
  }
}

async function main() {
  if (process.env.AIMEE_SKIP_DOWNLOAD) {
    console.log("AIMEE_SKIP_DOWNLOAD set — skipping binary download");
    return;
  }

  const triple = targetTriple(process.platform, process.arch);
  const suffix = process.platform === "win32" ? ".exe" : "";
  const dest = path.join(__dirname, "..", "bin", `aimee-${triple}${suffix}`);
  const url =
    `https://github.com/${REPO}/releases/download/v${VERSION}/` +
    `aimee-${triple}${suffix}`;

  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok || !res.body) {
    throw new Error(`Download failed (${res.status}): ${url}`);
  }
  const body = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, body);
  if (suffix !== ".exe") {
    fs.chmodSync(dest, 0o755);
  }
  console.log(`installed ${path.basename(dest)}`);
}

main().catch((error) => {
  console.error(String(error));
  process.exit(1);
});
