#!/usr/bin/env bash
agent-browser find placeholder "Click here to chat…" fill "$1" >/dev/null; agent-browser press Enter >/dev/null; sleep 1.5
