#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
DIST_DIR="$PROJECT_DIR/dist"
PORT="${PORT:-3000}"
META_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"

[[ "$PORT" =~ ^[0-9]+$ ]] && (( PORT > 0 && PORT < 65536 )) || { echo "PORT must be between 1 and 65535." >&2; exit 1; }

# This project is dependency-free static HTML/CSS/JS. If a package manifest is
# introduced later, install its dependencies and run its declared build first.
BUILT=false
if [[ -f "$PROJECT_DIR/package.json" ]]; then
  if [[ -f "$PROJECT_DIR/package-lock.json" ]]; then
    /usr/bin/time -p npm ci --prefix "$PROJECT_DIR"
  else
    /usr/bin/time -p npm install --prefix "$PROJECT_DIR"
  fi
  if /usr/bin/time -p node -e 'const p=require(process.argv[1]); process.exit(p.scripts?.build ? 0 : 1)' "$PROJECT_DIR/package.json"; then
    /usr/bin/time -p npm --prefix "$PROJECT_DIR" run build
    BUILT=true
  fi
else
  echo 'No package manifest: dependency installation is not needed for this static app.'
fi

if [[ "$BUILT" == true && -s "$DIST_DIR/index.html" ]]; then
  echo "Using package build output at $DIST_DIR."
else
  /usr/bin/time -p rm -rf "$DIST_DIR"
  /usr/bin/time -p mkdir -p "$DIST_DIR"
  if [[ -f "$PROJECT_DIR/app/index.html" ]]; then
    /usr/bin/time -p cp -a "$PROJECT_DIR/app/." "$DIST_DIR/"
  elif [[ -f "$PROJECT_DIR/index.html" ]]; then
    /usr/bin/time -p cp -a "$PROJECT_DIR/index.html" "$DIST_DIR/"
    for asset_dir in assets; do
      if [[ -d "$PROJECT_DIR/$asset_dir" ]]; then /usr/bin/time -p cp -a "$PROJECT_DIR/$asset_dir" "$DIST_DIR/"; fi
    done
  else
    echo "No static app source found (expected app/index.html or index.html)." >&2
    exit 1
  fi
fi
/usr/bin/time -p test -s "$DIST_DIR/index.html"
/usr/bin/time -p mkdir -p "$META_DIR"
/usr/bin/time -p node -e 'const fs=require("node:fs"); const [project,directory,file]=process.argv.slice(1); fs.writeFileSync(file, JSON.stringify({project,directory}, null, 2)+"\n")' "$PROJECT_DIR" "$DIST_DIR" "$META_DIR/deployment-output.json"

echo "Serving $DIST_DIR on 0.0.0.0:$PORT (foreground)."
/usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$DIST_DIR"
