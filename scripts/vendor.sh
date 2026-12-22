#!/bin/sh
# Refresh the project code the live demos run, from sibling checkouts.
set -e
cd "$(dirname "$0")/.."
cp ../dynamo/src/shared/js.js ../dynamo/LICENSE public/vendor/dynamo/
cp ../abhi/src/shared/pow.js ../abhi/src/shared/wasm.js ../abhi/LICENSE public/vendor/abhi/
