#!/usr/bin/env bash
# Serves the built fixtures, starts Appium and runs the tests on the phone that
# is already running. MOBILE is ios or android.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=test-results/mobile
mkdir -p "$OUT"
trap 'kill $(jobs -p) 2>/dev/null || true' EXIT

if [ "$MOBILE" = android ]; then
  adb shell settings put global hide_error_dialogs 1 # "Pixel Launcher isn't responding"
  adb reverse tcp:6100 tcp:6100 # The phone reaches the page as localhost, too.
fi
python3 -m http.server 6100 --directory dist > "$OUT/serve.log" 2>&1 &
# Gets the driver that fits the version of Chrome on the phone.
appium --log-level error:debug --log "$OUT/appium.log" \
  --allow-insecure uiautomator2:chromedriver_autodownload > /dev/null &
for url in http://127.0.0.1:4723/status http://localhost:6100/react.html; do
  curl --silent --output /dev/null --retry 60 --retry-all-errors --retry-delay 1 "$url"
done
node --test mobile/touch.test.mjs
