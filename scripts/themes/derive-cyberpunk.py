# Writes cyberpunk-derived.css from liquid-glass.css. Run it again when liquid-glass.css changes.
# - Every line icon that liquid glass draws as an inline SVG in a dark ink gets the same rule again with a light ink,
#   in the same layer, rule and order.
# - Every part that liquid glass fills with the accent colour gets dark text pictures, because the lime accent of
#   the neon theme needs dark text.
# Usage: yarn themes:derive   (or: python3 -I scripts/themes/derive-cyberpunk.py <liquid-glass.css> <cyberpunk-derived.css>)
import re, sys
source, target = sys.argv[1], sys.argv[2]
INKS = {
    '%2320242d': '%23e6e9f2',
    '%231c2234': '%23e6e9f2',
    '%233b4150': '%23c0c6d8',
    '%235f6673': '%239aa2ba',
    '%236b7280': '%239aa2ba',
}
ink = re.compile('|'.join(INKS))
text = open(source).read()
text = re.sub(r'/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), text, flags=re.S)
out, accent, stack, i, count = [], [], [], 0, 0
header_start = 0
while i < len(text):
    c = text[i]
    if c == '{':
        stack.append(text[header_start:i].strip())
        header_start = i + 1
    elif c == '}':
        stack.pop()
        header_start = i + 1
    elif c == ';':
        declaration = text[header_start:i].strip()
        header_start = i + 1
        if 'data:image/svg' in declaration and ink.search(declaration) and not declaration.startswith('--'):
            light = ink.sub(lambda m: INKS[m.group(0)], declaration)
            block = light + ';'
            lines, pad = [], ''
            for header in stack:
                lines.append(f'{pad}{header} {{'); pad += '    '
            lines.append(f'{pad}{block}')
            for _ in stack:
                pad = pad[:-4]; lines.append(f'{pad}}}')
            out.append('\n'.join(lines))
            count += 1
        if re.match(r'background(-color)?: var\(--lg-accent\)', declaration) and stack:
            depth, start_at, parts = 0, 0, []
            for j, ch in enumerate(stack[-1]):
                if ch in '([': depth += 1
                elif ch in ')]': depth -= 1
                elif ch == ',' and depth == 0: parts.append(stack[-1][start_at:j]); start_at = j + 1
            parts.append(stack[-1][start_at:])
            selectors = [re.sub(r'::?(before|after)\b', '', part.strip()) for part in parts]
            if all(not part.startswith('&') for part in selectors):
                accent.append(',\n'.join(f'{part} :is([data-native-text] > canvas, span > canvas[aria-hidden="true"])' for part in selectors) + ' {\n    filter: var(--cp-picture-dark);\n}')
    elif c == '"' or c == "'":
        end = text.index(c, i + 1)
        i = end
    i += 1
head = ('/* Made from liquid-glass.css by a script: change the rules there or in cyberpunk.css, not here.\n'
        '   The line icons of liquid glass in a light ink, then dark text pictures on every lime accent fill. */\n\n')
open(target, 'w').write(head + '\n\n'.join(out + accent) + '\n')
print(count, 'icon rules,', len(accent), 'accent rules')
