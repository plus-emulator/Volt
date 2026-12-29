import sys
import xml.etree.ElementTree as tree
from pathlib import Path
from urllib.parse import unquote

def show(node, depth):
    if node.get('x') is not None:
        caption = unquote(node.get('caption') or '')[:50]
        print('  ' * depth + f"{node.tag} {node.get('name') or ''} {node.get('x')},{node.get('y')} {node.get('width')}x{node.get('height')} {caption} {node.get('color') or ''}")
        depth += 1
    for child in node:
        if child.get('key') in ('asset_uri', 'widget_type', 'text_style'):
            print('  ' * depth + f"= {child.get('key')} {unquote(child.get('value') or '')}")
        show(child, depth)

for path in sys.argv[1:]:
    print('=====', Path(path).name)
    show(tree.fromstring(Path(path).read_text()), 0)
