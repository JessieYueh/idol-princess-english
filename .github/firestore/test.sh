#!/usr/bin/env bash
set -euo pipefail
work=$(mktemp -d)
trap 'if [[ -n ${pid:-} ]]; then kill "$pid" 2>/dev/null || true; fi; rm -f "$work/emulator.jar" "$work/emulator.log"; rmdir "$work"' EXIT
jar=cloud-firestore-emulator-v1.22.0.jar
if [[ -f "$HOME/.cache/firebase/emulators/$jar" ]]; then
  cp "$HOME/.cache/firebase/emulators/$jar" "$work/emulator.jar"
else
  curl -fsSL --retry 3 "https://storage.googleapis.com/firebase-preview-drop/emulator/$jar" -o "$work/emulator.jar"
fi
echo "9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c  $work/emulator.jar" | sha256sum --check
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8197
export NODE_PATH="$PWD/.github/firestore/node_modules"
java -jar "$work/emulator.jar" --host 127.0.0.1 --port 8197 --project_id demo-homework-qa >"$work/emulator.log" 2>&1 &
pid=$!
for i in {1..30}; do
  kill -0 "$pid"
  if curl -fs "http://$FIRESTORE_EMULATOR_HOST/" >/dev/null; then
    node --test --test-concurrency=1 tests/homework-rules.cjs tests/english-ink-rules.cjs tests/weekly-review-rules.cjs
    exit 0
  fi
  sleep 1
done
exit 1
