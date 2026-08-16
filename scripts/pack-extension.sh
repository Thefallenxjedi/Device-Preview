#!/usr/bin/env bash
# Thin wrapper — prefer: npm run pack:extension
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
exec python3 "$ROOT/scripts/pack_extension.py"
