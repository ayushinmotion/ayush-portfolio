#!/usr/bin/env bash
# Upload local videos/ and images/ to Cloudflare R2.
#
# Prerequisites:
#   npx wrangler login
#   npx wrangler r2 bucket create ayush-portfolio-media
#
# Usage:
#   R2_BUCKET=ayush-portfolio-media npm run media:upload
set -euo pipefail

BUCKET="${R2_BUCKET:-ayush-portfolio-media}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

upload_tree() {
  local prefix="$1"
  local dir="$2"
  [[ -d "$dir" ]] || return 0

  find "$dir" -type f ! -name '._*' ! -name '.DS_Store' | while read -r file; do
    local rel="${file#"$dir"/}"
    local key="${prefix}/${rel}"
    echo "→ $key"
    local ct=""
    case "${file##*.}" in
      mp4) ct="video/mp4" ;;
      webm) ct="video/webm" ;;
      jpg|jpeg) ct="image/jpeg" ;;
      png) ct="image/png" ;;
      webp) ct="image/webp" ;;
      gif) ct="image/gif" ;;
    esac
    local args=(r2 object put "${BUCKET}/${key}" --file "$file" --remote --cache-control "public, max-age=31536000, immutable")
    [[ -n "$ct" ]] && args+=(--content-type "$ct")
    npx wrangler "${args[@]}"
  done
}

echo "Bucket: $BUCKET"
upload_tree "videos" "$ROOT/videos"
upload_tree "images" "$ROOT/images"
echo "Upload complete."
echo "Next: attach a public/custom domain to the bucket, then set PUBLIC_MEDIA_URL on Vercel."
