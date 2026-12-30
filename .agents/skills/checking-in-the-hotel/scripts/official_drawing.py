import base64
import json
import os
import re
import subprocess
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from queue import Empty, Queue
from threading import Thread

OFFICIAL_CLIENT = Path(os.environ.get('OFFICIAL_CLIENT', '/tmp/habbo-official/files'))
AIR_ASSETS = Path(os.environ.get('AIR_ASSETS', '/tmp/research/habbo-intelligence/index/WIN63-202612281813-922029754/assets.jsonl'))
HOTEL_TEXTS = Path(os.environ.get('HOTEL_TEXTS', '/home/user/hotel/assets/gamedata/ExternalTexts.json'))
SESSION = f'official-layout-{os.getpid()}'
KNOWN_VERSION = '149_classic-js-0e4320313ac1'
START_CALL = 'Fzr().catch('
SECURITY_POLICY = "default-src 'none'; script-src 'self' blob:; connect-src 'self' data:; img-src 'self' data: blob:; font-src 'self' data:; style-src 'unsafe-inline'; worker-src blob:"

ADAPTER = r'''
import { drawOfficialWindow } from '/draw-official-window.js';

const readJson = async (address) => (await fetch(address)).json();

const createClient = async ({ bundle, layout, layoutText }) => {
  const texts = await readJson('/texts.json');
  const translate = (text) => text.replaceAll(/\$\{([^}]*)\}/g, (_, key) => texts[key] ?? key).replaceAll('\\n', '\n');
  const localization = {
    events: { addEventListener() {}, removeEventListener() {} },
    release() {},
    removeListener: () => true,
    _re593566d8674c4: (key, listener) => { listener.localization = translate(texts[key] ?? key); return true; },
    _r5f7c44541d94c8: (key) => texts[key] ?? key,
    getLocalization: (key, fallback = '') => texts[key] ?? fallback,
    _rd2402ddb93b492: (key, fallback, name, value) => (texts[key] ?? fallback).replaceAll(`%${name}%`, value),
    interpolate: translate,
  };
  const size = 2000;
  const application = await j0t({ width: size, height: size, backgroundAlpha: 0, antialias: false, resolution: 1, roundPixels: true });
  aot(application.renderer);
  k0t({ baseUrl: location.origin, versionNumber: null, localFiles: [] });
  const stage = new fVe(size, size);
  application.stage.addChild(stage._rbf6be15640d9e2());
  const context = {
    _r1790edc06476be: stage,
    _r889e40affe6844: [],
    _r44bc26e2d12005() {},
    registerUpdateReceiver() {},
    removeUpdateReceiver() {},
    configuration: {
      propertyExists: () => false,
      getProperty: () => '',
      getBoolean: () => false,
      getInteger: (_, fallback) => fallback,
      interpolate: (text) => text,
      updateUrlProtocol: (address) => address,
    },
    queueInterface(key, deliver) {
      if (key instanceof vt) deliver?.(key, localization);
      return null;
    },
  };
  await q_t();
  const libraries = new Map();
  const loading = new Map();
  const loadLibrary = (name) => {
    const load = async () => {
      const library = await Zr(name, `/generated/${name}.hab`).load();
      libraries.set(name, library);
      return library;
    };
    if (!loading.has(name)) loading.set(name, load());
    return loading.get(name);
  };
  const library = await loadLibrary(bundle);
  const manager = new $6e(context, 0, wae.get());
  const kinds = {};
  DB._rc655245dc262f8({}, kinds);
  const findPicture = (name) => [...libraries.values(), wae.get()]
    .flatMap((assets) => [assets.getAssetByName(name), assets.getAssetByName(`${name}_png`)])
    .find((asset) => asset?.content instanceof A)?.content.clone();
  const build = async (bundleName, name) => {
    const content = (await loadLibrary(bundleName)).getAssetByName(name)?.content;
    if (!content) throw new Error(`${bundleName} has no layout ${name}`);
    return manager.buildFromXML(content);
  };
  const readPicture = async (address) => {
    const source = await createImageBitmap(await (await fetch(address)).blob());
    const context = new OffscreenCanvas(source.width, source.height).getContext('2d');
    context.drawImage(source, 0, 0);
    return A._r2cc4a0210c5ba7(source.width, source.height, context.getImageData(0, 0, source.width, source.height).data);
  };
  return {
    translate,
    openWindow: async () => {
      const root = layoutText ? manager.buildFromXML(coe(layoutText)) : await build(bundle, layout);
      manager.createWindow('', '', q._r31e1d28a9f54a3, 0, 0, new L(0, 0, size, size)).addChild(root);
      return root;
    },
    render: () => {
      manager.update(16);
      for (const type of [M._r6af8f371d712a3, M._r4b8a82f9d2cbf0]) soe(stage, type);
      application.renderer.render(application.stage);
      return application.canvas;
    },
    resize: (root, [width, height]) => {
      if (width) Object.assign(root.limits, { minWidth: width, maxWidth: width });
      if (height) Object.assign(root.limits, { minHeight: height, maxHeight: height });
      root.setRectangle(40, 40, width ?? root.width, height ?? root.height);
    },
    listChildren: (element) => Array.from({ length: element.numChildren }, (_, index) => element.getChildAt(index)),
    nameKind: (element) => kinds[element.type] ?? String(element.type),
    measure: (element) => {
      const { x, y, width, height } = (element.getGlobalRectangle(L.shared ??= new L()), L.shared);
      return { x, y, width, height };
    },
    measureText: (element) => {
      if (element.textWidth === undefined || !element.textField) return null;
      const { textField, textWidth, textHeight, margins } = element;
      const free = textField.width - 4 - textWidth;
      const { align } = textField.defaultTextFormat;
      const starts = {
        [tt._r9b27b27c8994b0]: element.width - textField.width - margins.right,
        [tt._r21e16ada2bd1ff]: (element.width - textField.width) / 2,
      };
      const indent = align === 'center' ? free / 2 : align === 'right' ? free : 0;
      return {
        x: Math.floor(starts[element.autoSize] ?? margins.left) + Math.max(0, indent) + 2,
        y: margins.top + 2,
        width: textWidth,
        height: textHeight,
      };
    },
    isShown: (element) => element.visible,
    show: (element, isShown) => { element.visible = isShown; },
    isEmptyPicture: (element) => 'bitmapData' in element && !element.bitmapData,
    fillPicture: (element) => {
      const picture = 'bitmap' in element && findPicture(element.name);
      if (!picture) return false;
      element.bitmap = picture;
      element.setRectangle(element.x, element.y, picture.width, picture.height);
      return true;
    },
    setPicture: async (element, name) => {
      const picture = name.startsWith('data:') ? await readPicture(name) : findPicture(name);
      if (!picture) throw new Error(`No picture ${name}`);
      if ('bitmap' in element) {
        element.bitmap = picture;
        return;
      }
      Object.assign(element, { _r27d3a97c8ad1ae: '', _raf7a758d210e01: picture, _rfb6b4948e04635: true });
      element.invalidate();
    },
    setColour: (element, colour) => {
      const isText = 'textColor' in element;
      element[isText ? 'textColor' : 'color'] = (isText ? 0 : 0xff000000) + Number.parseInt(colour.slice(1), 16);
    },
    setWidget: (element, { messages = [], ...values }) => {
      for (const message of messages) element.widget._r08adfa02e6a565(Uo.text(message));
      Object.assign(element.widget, values);
    },
    setBox: (element, [x, y, width, height]) =>
      element.setRectangle(x ?? element.x, y ?? element.y, width ?? element.width, height ?? element.height),
    setSpacing: (element, spacing) => { element.spacing = spacing; },
    select: (element) => element.selector.setSelected(element),
    disable: (element) => element.disable(),
    copy: (element) => element.clone(),
    buildLayout: (place) => build(...place.split('/')),
    addRows: (list, rows) => {
      if ('_r271f4a0b34d92b' in list) {
        while (list._r7c2a1fb161bff1 > 0) list._rb989ec808fdfce(list.getTabItemAt(0));
        for (const row of rows) list._r271f4a0b34d92b(row);
      } else if ('_r333f3417d21cca' in list) {
        list._r09527ea3a6a1e5();
        for (const row of rows) list._r333f3417d21cca(row);
      } else if ('addListItem' in list) {
        list.destroyListItems();
        for (const row of rows) list.addListItem(row);
      } else {
        for (const row of rows) list.addChild(row);
      }
    },
  };
};

const report = (result) => fetch('/result', { method: 'POST', body: JSON.stringify(result) });
const request = await readJson('/request.json');
createClient(request).then((client) => drawOfficialWindow(client, request)).then(report, (error) => report({ error: `${error.message}\n${error.stack}` }));
'''


def browse(session, *command):
    environment = {**os.environ, 'AGENT_BROWSER_SESSION': session}
    result = subprocess.run(['agent-browser', *command], env=environment, capture_output=True, text=True)
    if result.returncode != 0:
        raise SystemExit(f"agent-browser {command[0]}: {result.stderr or result.stdout}")
    return result.stdout.strip()


def read_script(name):
    strip = 'process.stdout.write(require("node:module").stripTypeScriptTypes(require("node:fs").readFileSync(process.argv[1], "utf8")))'
    return subprocess.run(['node', '--no-warnings', '-e', strip, str(Path(__file__).with_name(name))], check=True, capture_output=True, text=True).stdout


def read_engine():
    client = OFFICIAL_CLIENT / 'habbo-air'
    version = json.loads((client / 'launcher-config.json').read_text())['versionNumber']
    if version != KNOWN_VERSION:
        raise SystemExit(f'The adapter knows the names of {KNOWN_VERSION}, not of {version}')
    script = (client / 'HabboAirLauncher.app.js').read_text()
    if START_CALL not in script:
        raise SystemExit('The official script does not end with its start call')
    return script[:script.rindex(START_CALL)] + ADAPTER


def find_bundle(name):
    for wanted in (name, f'habbo-{name}-com', f'habbo-{name}'):
        if (OFFICIAL_CLIENT / 'generated' / f'{wanted}.hab').exists():
            return wanted
    raise SystemExit(f"No bundle {name} in {OFFICIAL_CLIENT / 'generated'}")


def create_handler(answers, results):
    class Handler(BaseHTTPRequestHandler):
        def answer(self, status, kind, body):
            self.send_response(status)
            self.send_header('content-type', kind)
            self.send_header('content-length', str(len(body)))
            self.send_header('content-security-policy', SECURITY_POLICY)
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            bundle = re.fullmatch(r'/generated/([a-z0-9-]+\.hab)', self.path)
            if bundle:
                self.answer(200, 'application/octet-stream', (OFFICIAL_CLIENT / 'generated' / bundle[1]).read_bytes())
            elif self.path in answers:
                self.answer(200, *answers[self.path])
            else:
                self.answer(404, 'text/plain', b'')

        def do_POST(self):
            results.put(json.loads(self.rfile.read(int(self.headers['content-length']))))
            self.answer(200, 'text/plain', b'')

        def log_message(self, *_):
            pass

    return Handler


def split_names(names):
    return [name for name in names.split(',') if name]


def find_air_layout(name):
    wanted = name.split('/')
    records = (json.loads(line) for line in AIR_ASSETS.open())
    found = {}
    for record in records:
        if '<layout' not in (record.get('text') or '')[:1500]:
            continue
        bindings = record['bindings'] or [{'component': 'unbound', 'name': record['name']}]
        for binding in bindings:
            names = {f"{alias.removesuffix('_xml')}{ending}" for alias in (record['name'], binding['name']) for ending in ('', '_xml')}
            if wanted[-1] in names and wanted[:-1] in ([], [binding['component']]):
                found[f"air:{binding['component']}/{binding['name']}"] = (binding['component'], record['text'].strip())
    if f'air:{name}' in found:
        return found[f'air:{name}']
    if len(found) != 1:
        raise SystemExit(f"{len(found)} AIR layouts are called {name}: {', '.join(sorted(found))}")
    return next(iter(found.values()))


def find_component_bundle(component):
    words = '-'.join(re.findall('[A-Z]+(?![a-z])|[A-Z][a-z]+', component)).lower()
    return next((name for name in (words, words.removesuffix('-com')) if (OFFICIAL_CLIENT / 'generated' / f'{name}.hab').exists()), 'habbo-window-manager-com')


def find_layout(name):
    if name.startswith('air:'):
        component, text = find_air_layout(name.removeprefix('air:'))
        return {'bundle': find_component_bundle(component), 'layoutText': text}
    bundle, layout = name.split('/')[-2:]
    return {'bundle': find_bundle(bundle), 'layout': layout}


def read_picture(name):
    if not name.startswith('/'):
        return name
    return f"data:image/png;base64,{base64.b64encode(Path(name).read_bytes()).decode()}"


def complete_state(state):
    pictures = {name: read_picture(picture) for name, picture in state.get('pictures', {}).items()}
    rows = [{**rows, 'items': [complete_state(item) for item in rows['items']]} for rows in state.get('rows', [])]
    if 'layout' not in state:
        return {**state, 'pictures': pictures, 'rows': rows}
    bundle, layout = state['layout'].split('/')
    return {**state, 'pictures': pictures, 'rows': rows, 'layout': f'{find_bundle(bundle)}/{layout}'}


def read_state(arguments):
    state = json.loads(arguments.state.read_text()) if arguments.state else {}
    captions = dict(pair.split('=', 1) for pair in arguments.caption)
    return complete_state({
        **state,
        'captions': {**state.get('captions', {}), **captions},
        'hidden': [*state.get('hidden', []), *split_names(arguments.hide)],
        'shown': [*state.get('shown', []), *split_names(arguments.show)],
        'only': [*state.get('only', []), *split_names(arguments.only)],
    })


def draw(arguments):
    width, height = map(int, arguments.size.split('x')) if arguments.size else (None, None)
    request = {**find_layout(arguments.layout), 'size': [width, height], 'state': read_state(arguments), 'part': arguments.part}
    results = Queue()
    answers = {
        '/': ('text/html', b'<!doctype html><body><script type="module" src="/habbo-air/engine.js"></script>'),
        '/habbo-air/engine.js': ('text/javascript', read_engine().encode()),
        '/draw-official-window.js': ('text/javascript', read_script('draw-official-window.ts').encode()),
        '/request.json': ('application/json', json.dumps(request).encode()),
        '/texts.json': ('application/json', HOTEL_TEXTS.read_bytes()),
    }
    server = ThreadingHTTPServer(('127.0.0.1', 0), create_handler(answers, results))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        browse(SESSION, 'open', f'http://127.0.0.1:{server.server_port}/')
        drawing = results.get(timeout=40)
    except Empty:
        raise SystemExit(f"{arguments.layout} was not drawn: {browse(SESSION, 'errors')}")
    finally:
        browse(SESSION, 'close')
        server.shutdown()
    if 'error' in drawing:
        raise SystemExit(f"{arguments.layout}: {drawing['error']}")
    drawing['picture'] = base64.b64decode(drawing['picture'].split(',')[1])
    return drawing


def add_state_arguments(parser):
    parser.add_argument('--size', help='for example 230x350; default the size in the layout')
    parser.add_argument('--hide', default='', help='names or paths (parent/child) of elements, with commas')
    parser.add_argument('--show', default='', help='names or paths (parent/child) of elements, with commas')
    parser.add_argument('--only', default='', help='names of elements, with commas; hides the other children of their parents')
    parser.add_argument('--part', help='name of the element that is the window, when the layout holds more')
    parser.add_argument('--state', type=Path, help='a JSON file with captions, pictures, colours, boxes, chosen tabs and rows')
    parser.add_argument('--caption', action='append', default=[], help='name=text, once per element')
    parser.add_argument('layout', help='<bundle>/<layout>, for example friend-list/main_window_xml, or air:<asset> for a layout of the AIR client')
