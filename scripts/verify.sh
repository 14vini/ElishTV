#!/usr/bin/env bash
set -euo pipefail

mode="${1:-hygiene}"
base_url="${VISUAL_URL:-http://127.0.0.1:3100}"

hygiene() {
  npm run typecheck
  git diff --check
}

all() {
  hygiene
  npm run build
}

visual() {
  local routes=("/" "/eras" "/tours" "/search" "/films/hit-me-hard-and-soft-the-tour"
    "/videos" "/videos?tab=canal" "/music" "/shows" "/shows/archive-2025-07-19-manchester" "/news" "/news?lang=en"
    "/api/films" "/api/eras" "/api/search?q=chihiro" "/api/youtube/videos"
    "/api/youtube/search?q=Billie+Eilish+London+2022+full+show" "/api/news?lang=pt"
    "/api/shows" "/api/shows/archive-2025-07-19-manchester" "/api/social")
  for route in "${routes[@]}"; do
    local status
    status="$(curl -sS -o /dev/null -w '%{http_code}' "${base_url}${route}")"
    if [[ "$status" != "200" ]]; then
      echo "FAIL ${route} -> ${status}" >&2
      exit 1
    fi
    echo "OK   ${route} -> ${status}"
  done
}

case "$mode" in
  hygiene) hygiene ;;
  all) all ;;
  visual) visual ;;
  *) echo "usage: $0 {hygiene|all|visual}" >&2; exit 2 ;;
esac
