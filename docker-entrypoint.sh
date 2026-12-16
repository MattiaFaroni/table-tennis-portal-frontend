#!/bin/sh

set -eu

: "${API_BASE_URL:?API_BASE_URL is required}"

escape_sed_replacement() {
    printf '%s' "$1" | sed \
        -e 's/[\/&]/\\&/g' \
        -e 's/|/\\|/g'
}

API_BASE_URL_ESCAPED="$(escape_sed_replacement "$API_BASE_URL")"

sed \
    -e "s|__API_BASE_URL__|${API_BASE_URL_ESCAPED}|g" \
    /usr/share/nginx/html/env.js \
    > /tmp/env.js

mv /tmp/env.js /usr/share/nginx/html/env.js

exec "$@"