"""Draws a layout of the official client as a picture and lists its elements."""
import argparse
import sys
from pathlib import Path

sys.dont_write_bytecode = True
from official_drawing import add_state_arguments, draw

parser = argparse.ArgumentParser(description=__doc__)
add_state_arguments(parser)
parser.add_argument('picture', type=Path)
arguments = parser.parse_args()

drawing = draw(arguments)
arguments.picture.write_bytes(drawing['picture'])
for element in drawing['elements']:
    box = '{x:g},{y:g} {width:g}x{height:g}'.format(**element)
    print(element['place'], f"{element['kind']}:{element['style']}", box, '' if element['isVisible'] else 'hidden', element['caption'].replace('\n', ' '))
for place in drawing['missingPictures']:
    print('no picture for', place)
