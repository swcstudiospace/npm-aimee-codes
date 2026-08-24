#!/usr/bin/env bash
# Bumps package.json to the released version and publishes to npm.
#
# Usage: ./update-package.sh v0.1.0
# Env:   AUTO_PUSH=true commits/pushes the bump; NPM_TOKEN authenticates
#        the publish to the npm registry.
set -euo pipefail

TAG="${1:?usage: update-package.sh <tag>}"
VERSION="${TAG#v}"

node -e '
  const fs = require("fs");
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  pkg.version = process.argv[1];
  fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
' "$VERSION"
echo "package.json updated to ${VERSION}"

if [[ "${AUTO_PUSH:-false}" == "true" ]]; then
  git config user.name "aimee-release-bot"
  git config user.email "noreply@aimeecodes.dev"
  git add package.json
  [[ -f package-lock.json ]] && git add package-lock.json
  git diff --cached --quiet ||
    git commit -m "chore(release): v${VERSION}" \
      -m "Co-Authored-By: AimeeCodes <noreply@aimeecodes.dev>"
  git push origin main
fi

if [[ -n "${NPM_TOKEN:-}" ]]; then
  echo "//registry.npmjs.org/:_authToken=${NPM_TOKEN}" > "$HOME/.npmrc"
  npm publish --access public
fi
