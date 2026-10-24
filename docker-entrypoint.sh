#!/bin/sh

set -eu

: "${API_BASE_URL:?API_BASE_URL is required}"

APP_NAME="${APP_NAME:-TT Portal}"
DEFAULT_PAGE_SIZE="${DEFAULT_PAGE_SIZE:-20}"
ENABLE_DOUBLE_MODE="${ENABLE_DOUBLE_MODE:-true}"

escape_sed_replacement() {
    printf '%s' "$1" | sed \
        -e 's/[\/&]/\\&/g' \
        -e 's/|/\\|/g'
}

API_BASE_URL_ESCAPED="$(escape_sed_replacement "$API_BASE_URL")"
APP_NAME_ESCAPED="$(escape_sed_replacement "$APP_NAME")"
DEFAULT_PAGE_SIZE_ESCAPED="$(escape_sed_replacement "$DEFAULT_PAGE_SIZE")"
ENABLE_DOUBLE_MODE_ESCAPED="$(escape_sed_replacement "$ENABLE_DOUBLE_MODE")"

sed \
    -e "s|__API_BASE_URL__|${API_BASE_URL_ESCAPED}|g" \
    -e "s|__APP_NAME__|${APP_NAME_ESCAPED}|g" \
    -e "s|__DEFAULT_PAGE_SIZE__|${DEFAULT_PAGE_SIZE_ESCAPED}|g" \
    -e "s|__ENABLE_DOUBLE_MODE__|${ENABLE_DOUBLE_MODE_ESCAPED}|g" \
    /usr/share/nginx/html/env.js \
    > /tmp/env.js

mv /tmp/env.js /usr/share/nginx/html/env.js

exec "$@"