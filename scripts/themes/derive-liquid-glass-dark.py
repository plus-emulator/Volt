# Writes liquid-glass-dark-icons.css from liquid-glass.css. Run it again when liquid-glass.css changes.
# Every line icon and every text picture colour filter that liquid glass draws as an inline SVG in a dark ink gets the same rule again with a light ink, in the
# same layer and order, scoped to the dark mode with :where(), so each rule keeps the weight of the light rule.
# Usage: yarn themes:derive   (or: python3 -I scripts/themes/derive-liquid-glass-dark.py <liquid-glass.css> <liquid-glass-dark-icons.css>)
import re, sys
source, target = sys.argv[1], sys.argv[2]
INKS = {
    '%2320242d': '%23e8ebf2',
    '%231c2234': '%23e8ebf2',
    '%233b4150': '%23c3c9d6',
    '%235f6673': '%23a6adbd',
    '%236b7280': '%23a6adbd',
    # Colour matrices that paint a text picture in the text tones: dark text becomes light text.
    '.125 0 0 0 0 .141 0 0 0 0 .176': '.91 0 0 0 0 .922 0 0 0 0 .949',
    '.231 0 0 0 0 .255 0 0 0 0 .314': '.765 0 0 0 0 .788 0 0 0 0 .839',
}
DARK = "[data-volt-color-scheme='dark']"
ink = re.compile('|'.join(re.escape(k) for k in INKS))

def split_selectors(header):
    parts, depth, start = [], 0, 0
    for i, c in enumerate(header):
        if c in '([': depth += 1
        elif c in ')]': depth -= 1
        elif c == ',' and depth == 0:
            parts.append(header[start:i].strip()); start = i + 1
    parts.append(header[start:].strip())
    return parts

def scope(selector):
    if selector.startswith(':root'): return f':root:where({DARK})' + selector[5:]
    if re.match(r'html(?![\w-])', selector): return f'html:where({DARK})' + selector[4:]
    return f':where(html{DARK}) {selector}'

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
        if 'data:image/svg' in declaration and ink.search(declaration):
            light = ink.sub(lambda m: INKS[m.group(0)], declaration)
            # The first header that is a selector (not an at-rule) is scoped; nested & headers follow it as they are.
            headers, scoped = [], False
            for header in stack:
                if not scoped and not header.startswith('@'):
                    header = ',\n'.join(scope(part) for part in split_selectors(header)); scoped = True
                headers.append(header)
            lines, pad = [], ''
            for header in headers:
                lines.append(f'{pad}{header} {{'); pad += '    '
            lines.append(f'{pad}{light};')
            for _ in headers:
                pad = pad[:-4]; lines.append(f'{pad}}}')
            out.append('\n'.join(lines))
            count += 1
        if re.match(r'background(-color)?: var\(--lg-accent', declaration) and stack and not stack[-1].startswith('@'):
            selectors = [re.sub(r'::?(before|after)\b', '', part) for part in split_selectors(stack[-1])]
            if all(not part.startswith('&') for part in selectors):
                accent.append(',\n'.join(f'{scope(part)}:not(:disabled, .is-disabled) canvas' for part in dict.fromkeys(selectors)) + ' {\n    filter: brightness(0.15);\n}')
    elif c == '"' or c == "'":
        i = text.index(c, i + 1)
    i += 1
head = ('/* Made from liquid-glass.css by a script: change the rules there or in liquid-glass-dark.css, not here.\n'
        '   The line icons and text picture colours of liquid glass in a light ink for the dark mode, then dark text\n'
        '   pictures on every yellow accent fill, which keeps its dark text. */\n\n')
open(target, 'w').write(head + '\n\n'.join(out + accent) + '\n')
print(count, 'icon rules,', len(accent), 'accent rules')
