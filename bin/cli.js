#!/usr/bin/env node
"use strict";

// Launcher: execs the platform binary downloaded by scripts/install.js.

const { spawnSync } = require("child_process");
const path = require("path");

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

const suffix = process.platform === "win32" ? ".exe" : "";
const bin = path.join(
  __dirname,
  "..",
  "bin",
  `aimee-${targetTriple(process.platform, process.arch)}${suffix}`,
);

const result = spawnSync(bin, process.argv.slice(2), { stdio: "inherit" });

if (result.error && result.error.code === "ENOENT") {
  console.error(
    "aimee binary not found — run `npm rebuild @swcstudiospace/aimee` to download it.",
  );
  process.exit(1);
}

process.exit(result.status ?? 1);
