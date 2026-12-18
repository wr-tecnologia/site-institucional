#!/usr/bin/env bash
# Syncs out/ to the site bucket in three categories, each with its own Cache-Control.
#   sync-site.sh upload   upload new and changed files, delete nothing
#   sync-site.sh delete   same syncs with --delete (run after the CDN refresh)
# Needs AWS_S3_BUCKET and AWS credentials in the environment. See specs/002-aws-deploy research R6.
set -euo pipefail

mode="${1:?usage: sync-site.sh upload|delete}"
case "$mode" in
  upload | delete) ;;
  *)
    echo "unknown mode: $mode (expected upload or delete)" >&2
    exit 2
    ;;
esac
bucket="s3://${AWS_S3_BUCKET:?AWS_S3_BUCKET is not set}/"
delete_flag=()
[ "$mode" = "delete" ] && delete_flag=(--delete)

# The static export also writes the 404 page under these folders; they are never published.
never=(--exclude "404/*" --exclude "_not-found/*")

sync_category() {
  local category="$1"
  local filters=() cache
  case "$category" in
    static)
      filters=(--exclude "*" --include "_next/static/*")
      cache="public, max-age=31536000, immutable"
      ;;
    assets)
      filters=(--exclude "_next/static/*" --exclude "*.html" --exclude "*.txt"
        --exclude "sitemap.xml" --exclude "robots.txt")
      cache="public, max-age=86400"
      ;;
    pages)
      filters=(--exclude "*" --include "*.html" --include "*.txt"
        --include "sitemap.xml" --include "robots.txt")
      cache="public, max-age=0, must-revalidate"
      ;;
  esac
  echo "::group::sync $category ($mode)"
  aws s3 sync out/ "$bucket" "${filters[@]}" "${never[@]}" \
    --cache-control "$cache" --no-progress ${delete_flag[@]+"${delete_flag[@]}"}
  echo "::endgroup::"
}

for category in static assets pages; do
  sync_category "$category"
done
