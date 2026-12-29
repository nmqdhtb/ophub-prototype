#!/bin/zsh
cd "${0:A:h}" || exit 1
if /usr/bin/curl --silent --fail --max-time 2 http://127.0.0.1:4179/api/theme > /dev/null; then
  /usr/bin/open http://127.0.0.1:4179/design-system/editor.html
else
  exec python3 -B editor.py --open
fi
