"""Compares an open window of ours with its official layout, pixel by pixel and box by box."""
import argparse
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

sys.dont_write_bytecode = True
from official_drawing import add_state_arguments, browse, draw, read_script

SIDES = ('x', 'y', 'width', 'height')
DRAWS_NOTHING = {
    'background', 'container', 'itemgrid', 'itemgrid_horizontal', 'itemgrid_vertical', 'itemlist', 'itemlist_horizontal',
    'itemlist_vertical', 'null', 'region', 'scrollable_itemgrid_vertical', 'scrollable_itemlist_vertical', 'selector',
    'selector_list', 'tab_context', 'widget',
}


def run_in_page(session, call):
    script = read_script('isolate-window.ts').replace('export const', 'const')
    return json.loads(json.loads(browse(session, 'eval', f'(() => {{ {script}; return JSON.stringify({call} ?? null); }})()')))


def capture_ours(session, selector, picture):
    width, height, scale = run_in_page(session, '[innerWidth, innerHeight, devicePixelRatio]')
    browse(session, 'set', 'viewport', str(width), str(height), '1')
    try:
        ours = run_in_page(session, f'isolateWindow({json.dumps(selector)})')
        if ours is None:
            raise SystemExit(f'Nothing matches {selector}')
        browse(session, 'screenshot', str(picture))
    finally:
        run_in_page(session, 'releaseWindow()')
        browse(session, 'set', 'viewport', str(width), str(height), str(scale))
    ours['isCut'] = ours['x'] < 0 or ours['y'] < 0 or ours['x'] + ours['width'] > width or ours['y'] + ours['height'] > height
    return ours


def draw_picture(*command):
    subprocess.run(['magick', *map(str, command)], check=True)


def count_differences(first, second, marked='null:'):
    result = subprocess.run(['magick', 'compare', '-metric', 'AE', '-highlight-color', 'red', first, second, marked], capture_output=True, text=True)
    if result.returncode > 1:
        raise SystemExit(result.stderr)
    return int(float(result.stderr.split()[0]))


def describe(box):
    return '{:g},{:g} {:g}x{:g}'.format(*(round(box[side], 1) for side in SIDES))


def find_nearest(element, boxes):
    words = element['caption'].strip() if element['textSize'] else None
    alike = [box for box in boxes if box['text'] == words]
    return min(alike, key=lambda box: sum(abs(box[side] - element[side]) for side in SIDES), default=None)


def list_differences(official, ours):
    for index, element in enumerate(official):
        if element['kind'] in DRAWS_NOTHING or (element['textSize'] and not element['caption'].strip()):
            continue
        nearest = ours[0] if index == 0 else find_nearest(element, ours)
        off = [round(nearest[side] - element[side], 1) for side in SIDES] if nearest else ['missing']
        if any(off):
            words = f" \"{element['caption'][:30]}\"" if element['textSize'] else ''
            label = f"{nearest['label']} | {describe(nearest)}" if nearest else 'nothing alike | '
            yield f"| {element['name'] or element['kind']}{words} | {describe(element)} | {label} | {', '.join(map(str, off))} |".replace('\n', ' ')


def measure_words(element):
    if element['textSize']:
        element['x'] += 2
        element['y'] += 2
        element['width'], element['height'] = element['textSize']
    return element


def cover_words(elements):
    boxes = [f"rectangle {e['x'] - 1},{e['y'] - 1} {e['x'] + e['width'] + 1},{e['y'] + e['height'] + 1}" for e in elements if e['textSize']]
    return ['-fill', 'white', '-draw', ' '.join(boxes)] if boxes else []


parser = argparse.ArgumentParser(description=__doc__)
add_state_arguments(parser)
parser.add_argument('session', help='the browser session that shows our window')
parser.add_argument('selector', help='the CSS selector of our window')
parser.add_argument('picture', type=Path)
arguments = parser.parse_args()

official = draw(arguments)
with TemporaryDirectory() as name:
    folder = Path(name)
    (folder / 'drawing.png').write_bytes(official['picture'])
    ours = capture_ours(arguments.session, arguments.selector, folder / 'screen.png')
    x, y, our_width, our_height = (round(ours[side]) for side in SIDES)
    width, height = max(official['width'], our_width), max(official['height'], our_height)
    canvas = ['-background', 'white', '-gravity', 'northwest', '-extent', f'{width}x{height}', '-alpha', 'remove', '+repage', '-type', 'TrueColor', '-define', 'png:color-type=2']
    draw_picture(folder / 'drawing.png', *canvas, folder / 'official.png')
    draw_picture(folder / 'screen.png', '-crop', f'{our_width}x{our_height}{x:+}{y:+}', '+repage', *canvas, folder / 'ours.png')
    differing = count_differences(folder / 'official.png', folder / 'ours.png', folder / 'marked.png')
    elements = [measure_words(element) for element in official['elements'] if element['isVisible']]
    for side in ('official', 'ours'):
        draw_picture(folder / f'{side}.png', *cover_words(elements), folder / f'{side}-wordless.png')
    wordless = count_differences(folder / 'official-wordless.png', folder / 'ours-wordless.png')
    draw_picture(folder / 'official.png', folder / 'ours.png', folder / 'marked.png', '-bordercolor', '#888', '-border', '4', '+append', arguments.picture)

print(f"{arguments.layout}: official {official['width']}x{official['height']}, ours {our_width}x{our_height}{', cut by the edge of the screen' if ours['isCut'] else ''}")
print(f'differing pixels: {differing} of {width * height} ({100 * differing / (width * height):.1f}%), {wordless} outside the official text')
for place in official['missingPictures']:
    print('official picture not drawn:', place)
print('\n| official element | official box | nearest of ours | our box | off by |\n| --- | --- | --- | --- | --- |')
for line in list_differences(elements, ours['boxes']):
    print(line)
