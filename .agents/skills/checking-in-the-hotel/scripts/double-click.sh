#!/usr/bin/env bash
agent-browser eval "document.querySelector('canvas').dispatchEvent(new MouseEvent('dblclick', { clientX: $1, clientY: $2, bubbles: true }))" >/dev/null; sleep "${3:-1.2}"
