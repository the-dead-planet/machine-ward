#!/bin/sh
set -eu

repository=${IMAGE%@*}
matches_repository() {
    case "$1" in
        "$repository"@sha256:*|"${PREVIOUS_REPOSITORY:-$repository}"@sha256:*) return 0 ;;
        *) return 1 ;;
    esac
}

ready() {
    # Docker can accept connections before the HTTP server can answer them.
    retries=10
    until curl -fsS --max-time 5 "http://127.0.0.1:$PORT/index.html" -o /dev/null; do
        [ "$retries" -gt 0 ] || return 1
        retries=$((retries - 1))
        sleep 1
    done
}

rollback() {
    candidate=$(docker ps -aq --filter "name=^/$DEPLOYMENT$") || return 1
    if [ -n "$candidate" ]; then
        docker stop "$candidate" || return 1
    fi
    if [ -n "$previous" ]; then
        docker start "$previous" || return 1
        ready || return 1
    fi
    if [ -n "$candidate" ]; then
        docker rm "$candidate"
    fi
}

case "$OPERATION" in
    activate)
        command -v curl >/dev/null
        docker pull "$IMAGE"
        # Match the published host port, including containers predating named deployments.
        running=$(docker ps --format '{{.ID}} {{.Ports}}')
        previous=$(printf '%s\n' "$running" | awk -v binding=":$PORT->8080/tcp" 'index($0, binding) {print $1}')
        digest=none
        if [ -n "$previous" ]; then
            current=$(docker inspect -f '{{.Config.Image}}' "$previous")
            if ! matches_repository "$current"; then
                echo "Unexpected container on port $PORT: $current" >&2
                exit 1
            fi
            digest=${current#*@}
            # A slower workflow for an older push can finish validation later.
            number=$(docker inspect -f '{{with index .Config.Labels "ward.run"}}{{.}}{{end}}' "$previous")
            if [ -n "$number" ] && [ "$number" -gt "$RUN_NUMBER" ]; then
                echo "A newer deployment is already running." >&2
                exit 1
            fi
            docker update --restart=unless-stopped "$previous"
        fi
        trap 'rollback || echo "Rollback failed on port $PORT." >&2' EXIT
        if [ -n "$previous" ]; then
            docker stop "$previous"
        fi
        docker run -d --name "$DEPLOYMENT" --restart=unless-stopped -p "$PORT:8080" \
            --label "ward.run=$RUN_NUMBER" --label "ward.previous=$previous" "$IMAGE"
        ready
        echo "previous=$digest"
        trap - EXIT
        ;;
    rollback)
        candidate=$(docker ps -aq --filter "name=^/$DEPLOYMENT$")
        if [ -n "$candidate" ]; then
            previous=$(docker inspect -f '{{index .Config.Labels "ward.previous"}}' "$candidate")
            rollback
        fi
        ;;
    finish)
        previous=$(docker inspect -f '{{index .Config.Labels "ward.previous"}}' "$DEPLOYMENT")
        if [ -n "$previous" ]; then
            older=$(docker inspect -f '{{with index .Config.Labels "ward.previous"}}{{.}}{{end}}' "$previous")
            if [ -n "$older" ]; then
                old_image=$(docker inspect -f '{{.Config.Image}}' "$older")
                if matches_repository "$old_image"; then
                    docker rm "$older"
                    docker image rm "$old_image"
                fi
            fi
        fi
        ;;
    *) exit 1 ;;
esac
