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
                old) if [[ "$3" == *Config.Image* ]]; then echo "$OLD_IMAGE"; elif [[ "$3" == *ward.previous* ]]; then echo older; else echo 1; fi ;;
                older) echo "$OLDER_IMAGE" ;;
                candidate) echo old ;;
            esac ;;
        'run -d') touch "$STATE/candidate" ;;
        'rm candidate') rm "$STATE/candidate" ;;
        'rm '*|'image rm') printf '%s\n' "$*" >> "$STATE/removed" ;;
        'start old') touch "$STATE/restored" ;;
        'pull '*|'update '*|'stop '*) ;;
        'buildx imagetools')
            printf '%s %s\n' "$6" "$7" >> "$STATE/tags"
            [[ "$6" != "$repository:$FAIL_TAG" ]] ;;
        *) echo "Unexpected Docker arguments: $*" >&2; return 1 ;;
    esac
}
curl() {
    if [[ -f "$STATE/restored" && ! -f "$STATE/reset" ]]; then
        touch "$STATE/reset"
        return 56
    fi
    if [[ ! -f "$STATE/empty" ]]; then
        touch "$STATE/empty"
        return 52
    fi
    if [[ ! -f "$STATE/restored" && ${FAIL_READY:-} == yes ]]; then
        return 22
    fi
    touch "$STATE/ready"
}
sleep() { :; }
export -f docker curl sleep
export repository

# The daemon retains the original image name after a repository rename.
export PREVIOUS_REPOSITORY=ghcr.io/former/app
export OLDER_IMAGE="$PREVIOUS_REPOSITORY@$old_digest"
OPERATION=finish bash container.sh
[[ $(< "$STATE/removed") == "rm older"$'\n'"image rm $OLDER_IMAGE" ]]
rm "$STATE/removed"
OLDER_IMAGE="ghcr.io/former/other@$old_digest" OPERATION=finish bash container.sh
test ! -f "$STATE/removed"
if OLD_IMAGE="ghcr.io/former/other@$old_digest" bash container.sh 2>"$STATE/error"; then
    echo "Expected an unrelated package to be rejected." >&2
    exit 1
fi
grep -q "Unexpected container on port $PORT" "$STATE/error"
test ! -f "$STATE/candidate"
OLD_IMAGE="$PREVIOUS_REPOSITORY@$old_digest" bash container.sh > "$STATE/output"
grep -Fxq "previous=$old_digest" "$STATE/output"
OPERATION=rollback bash container.sh
test -f "$STATE/restored"
rm "$STATE/restored" "$STATE/ready" "$STATE/reset" "$STATE/empty"
unset PREVIOUS_REPOSITORY

# The remote activation completed, but its caller received no success acknowledgment.
OPERATION=activate bash container.sh > /dev/null
test -f "$STATE/candidate"
test -f "$STATE/ready"
rm "$STATE/ready"
OPERATION=rollback bash container.sh
test -f "$STATE/restored"
test -f "$STATE/ready"
test ! -f "$STATE/candidate"
OPERATION=rollback bash container.sh

rm "$STATE/restored" "$STATE/ready"
if FAIL_READY=yes OPERATION=activate bash container.sh; then
    echo "Expected an unhealthy deployment to fail." >&2
    exit 1
fi
test -f "$STATE/restored"
test -f "$STATE/ready"
test ! -f "$STATE/candidate"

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
