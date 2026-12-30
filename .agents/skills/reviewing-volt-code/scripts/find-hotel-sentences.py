import json
import re
import subprocess
import sys

USAGE = "find-hotel-sentences.py <the hotel's ExternalTexts.json> [<git range>]"
FEWEST_WORDS = 4
QUOTED = re.compile(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"|`([^`]*)`|>([^<>{}]+)<")
PLACEHOLDER = re.compile(r"%\w+%|\$\{[^}]*\}")


def normalise(text):
    return re.sub(r"\s+", " ", PLACEHOLDER.sub("%", text)).strip().lower()


def read_hotel_sentences(path):
    with open(path, encoding="utf-8") as file:
        texts = json.load(file)
    sentences = {}
    for key, value in texts.items():
        if isinstance(value, str) and len(value.split()) >= FEWEST_WORDS:
            sentences.setdefault(normalise(value), key)
    return sentences


def list_changed_lines(span):
    diff = subprocess.run(
        ["git", "diff", span, "--", "*.ts", "*.tsx"], capture_output=True, text=True, check=True
    ).stdout
    path = ""
    for line in diff.splitlines():
        if line.startswith("+++ b/"):
            path = line[6:]
        elif line.startswith("+") and not line.startswith("+++"):
            yield path, line[1:]


def list_tracked_lines():
    paths = subprocess.run(
        ["git", "ls-files", "*.ts", "*.tsx"], capture_output=True, text=True, check=True
    ).stdout.split()
    for path in paths:
        with open(path, encoding="utf-8") as file:
            for line in file:
                yield path, line


def find_hotel_sentences(lines, sentences):
    for path, line in lines:
        quoted = [part for parts in QUOTED.findall(line) for part in parts if part]
        for candidate in [*quoted, line.strip()]:
            key = sentences.get(normalise(candidate)) if len(candidate.split()) >= FEWEST_WORDS else None
            if key:
                yield f'{path}: "{candidate}" is the hotel text {key}'


if len(sys.argv) < 2:
    sys.exit(USAGE)
lines = list_changed_lines(sys.argv[2]) if len(sys.argv) > 2 else list_tracked_lines()
found = sorted(set(find_hotel_sentences(lines, read_hotel_sentences(sys.argv[1]))))
print("\n".join(found))
sys.exit(1 if found else 0)
