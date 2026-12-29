"""Usage: list-hab.py <file.hab> <output folder>. Lists the files of a HAB bundle and unpacks them."""
import json, os, struct, sys, zlib
data = open(sys.argv[1], 'rb').read()
start = 20 + struct.unpack_from('<I', data, 8)[0]
index = json.loads(zlib.decompress(data[20:start]))
print({key: value for key, value in index.items() if key != 'entries'})
root = os.path.realpath(sys.argv[2])
for entry in index['entries']:
    body = data[start + int(entry['offset']):][:int(entry['storedLength'])]
    if entry['compression'] == 'deflate': body = zlib.decompress(body)
    path = os.path.realpath(os.path.join(root, entry['name']))
    assert path.startswith(root + os.sep), entry['name']
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'wb').write(body)
    print(len(body), entry['name'], entry.get('type', ''))
