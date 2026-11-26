#!/bin/bash
# essai à blanc sous node (détecte erreurs et boucles sans fin)
cd "$(dirname "$0")"; cat /tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/kage-monde/stub.js lib.js props.js $(ls scenes$1*.js 2>/dev/null) monde-$1.js > /tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/kage-monde/t.js; timeout 40 node /tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/kage-monde/t.js 2>&1 | grep -v "^    at node:" | head -12; echo "exit ${PIPESTATUS[0]}"
