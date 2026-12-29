#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ ! -f "$1" ] || [ ! -x "$1" ]; then
    if [ -f neoload.log ]; then
        echo "[NeoLoad] Select Java 21 in Prism before launching." >&2
        exit 1
    fi
    echo "[NeoLoad] Waiting for Prism to select Java. Using bundled profile on first launch."
    exit 0
fi
exec "$1" -jar ./statech-neoload.jar https://raw.githubusercontent.com/RamzesBul/StaTech-Packwiz/main/pack.toml
