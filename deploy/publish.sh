#!/usr/bin/env bash
set -euo pipefail
umask 077

build=${1:?Usage: publish.sh build release [--first-cutover]}
release=${2:?Missing release identifier}
mode=${3:-}
: "${BLUEHOST_SSH_HOST:?Set the Bluehost SSH host}"
: "${BLUEHOST_SSH_USER:?Set the Bluehost SSH user}"
: "${BLUEHOST_KNOWN_HOSTS:?Set the pinned Bluehost host key}"
: "${BLUEHOST_DEPLOY_KEY:?Set the restricted deployment private key}"
[[ "$BLUEHOST_SSH_HOST" =~ ^[A-Za-z0-9][A-Za-z0-9.-]*$ && "$BLUEHOST_SSH_USER" =~ ^[A-Za-z0-9_][A-Za-z0-9_-]*$ ]]
[[ "$release" =~ ^[a-f0-9]{40}(-[0-9]+-[0-9]+)?$ ]]
[[ -z "$mode" || "$mode" = --first-cutover ]]
here=$(cd "$(dirname "$0")" && pwd)
secrets=$(mktemp -d)
trap 'rm -rf "$secrets"' EXIT
printf '%s\n' "$BLUEHOST_DEPLOY_KEY" > "$secrets/key"
unset BLUEHOST_DEPLOY_KEY
printf '%s\n' "$BLUEHOST_KNOWN_HOSTS" > "$secrets/known_hosts"
remote() {
  ssh -F /dev/null -T -i "$secrets/key" -o BatchMode=yes -o IdentitiesOnly=yes \
    -o PreferredAuthentications=publickey -o PasswordAuthentication=no \
    -o KbdInteractiveAuthentication=no -o StrictHostKeyChecking=yes \
    -o GlobalKnownHostsFile=/dev/null -o "UserKnownHostsFile=$secrets/known_hosts" \
    -o ClearAllForwardings=yes -o ForwardAgent=no -o ConnectTimeout=12 \
    -o ServerAliveInterval=15 -o ServerAliveCountMax=3 "$BLUEHOST_SSH_USER@$BLUEHOST_SSH_HOST" "$@"
}

previous=$(remote current)
if [[ "$mode" = --first-cutover ]]; then
  [[ "$previous" = none ]] || { echo "A release is already active." >&2; exit 1; }
elif ! [[ "$previous" =~ ^[a-f0-9]{40}(-[0-9]+-[0-9]+)?$ ]]; then
  echo "Complete the initial Bluehost cutover before automatic publication." >&2
  exit 1
fi
python3 "$here/prepare.py" "$build" "$release" | remote stage "$release"
if [[ "$mode" = --first-cutover ]]; then
  echo "Staged $release. Activate it with expected revision 'none' when ready for cutover."
  exit 0
fi
remote activate "$release" "$previous"
for attempt in 1 2 3; do
  if python3 "$here/check.py" "$release"; then
    # The host keeps cached pages across releases. Until they are cleared, browsers go on receiving the previous one.
    python3 "$here/refresh.py" "$build"
    exit 0
  fi
  if [[ "$attempt" != 3 ]]; then sleep 10; fi
done
remote activate "$previous" "$release"
python3 "$here/refresh.py" || echo "The host cache could not be cleared after restoring the previous revision." >&2
echo "Public verification failed. Restored the previous revision." >&2
exit 1
