#!/usr/bin/env bash
name=$(printf '%s' "$1" | jq -Rs .)
agent-browser eval "(() => { const wanted = $name; const button = [...document.querySelectorAll('button')].findLast((entry) => (entry.ariaLabel ?? entry.textContent).trim() === wanted || entry.textContent.trim() === wanted); button?.click(); return (button ? 'pressed ' : 'missing ') + wanted + (button?.disabled ? ' (disabled)' : ''); })()"
