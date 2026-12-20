#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

export STATE
STATE=$(mktemp -d)
trap 'rm -rf "$STATE"' EXIT
export PORT=8084 DEPLOYMENT=candidate RUN_NUMBER=2 OPERATION=activate
repository=ghcr.io/example/app
old_digest=$(printf 'sha256:%064d' 1)
export OLD_IMAGE="$repository@$old_digest"
export IMAGE="$repository@$(printf 'sha256:%064d' 2)"
export DEPLOY_OUTPUT="previous=$old_digest"
export FAIL_TAG=

docker() {
    case "$1 $2" in
        'ps --format') echo "old 0.0.0.0:8084->8080/tcp" ;;
        'ps -aq') if [[ -f "$STATE/candidate" ]]; then echo candidate; fi ;;
        'inspect -f')
            case "$4" in
                old) if [[ "$3" == *Config.Image* ]]; then echo "$OLD_IMAGE"; else echo 1; fi ;;
                candidate) echo old ;;
            esac ;;
        'run -d') touch "$STATE/candidate" ;;
        'rm candidate') rm "$STATE/candidate" ;;
        'start old') touch "$STATE/restored" ;;
        'pull '*|'update '*|'stop '*) ;;
        'buildx imagetools')
            printf '%s %s\n' "$6" "$7" >> "$STATE/tags"
            [[ "$6" != "$repository:$FAIL_TAG" ]] ;;
        *) echo "Unexpected Docker arguments: $*" >&2; return 1 ;;
    esac
}
curl() { :; }
export -f docker curl
export repository

# The remote activation completed, but its caller received no success acknowledgment.
OPERATION=activate bash container.sh > /dev/null
test -f "$STATE/candidate"
OPERATION=rollback bash container.sh
test -f "$STATE/restored"
test ! -f "$STATE/candidate"
OPERATION=rollback bash container.sh

if FAIL_TAG=latest bash promote.sh; then
    echo "Expected latest promotion to fail." >&2
    exit 1
fi
[[ $(< "$STATE/tags") == "$repository:latest $IMAGE" ]]

: > "$STATE/tags"
if FAIL_TAG=previous bash promote.sh; then
    echo "Expected previous promotion to fail." >&2
    exit 1
fi
[[ $(< "$STATE/tags") == "$repository:latest $IMAGE"$'\n'"$repository:previous $OLD_IMAGE"$'\n'"$repository:latest $OLD_IMAGE" ]]
