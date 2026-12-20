#!/usr/bin/env bash
set -euo pipefail

repository=${IMAGE%@*}
previous=$(grep -E '^previous=(none|sha256:[a-f0-9]{64})$' <<< "$DEPLOY_OUTPUT")
previous=${previous#previous=}

tag_image() {
    docker buildx imagetools create --prefer-index=false -t "$repository:$1" "$2"
}

# Leave the rollback tag untouched if updating latest fails.
tag_image latest "$IMAGE"
if [[ "$previous" != none ]] && ! tag_image previous "$repository@$previous"; then
    if ! tag_image latest "$repository@$previous"; then
        echo "::error::Failed to restore $repository:latest to $previous." >&2
    fi
    exit 1
fi
