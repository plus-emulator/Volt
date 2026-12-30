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
HOTEL_TEXTS = Path(os.environ.get('HOTEL_TEXTS', '/home/user/hotel/assets/gamedata/ExternalTexts.json'))
SESSION = f'official-layout-{os.getpid()}'
KNOWN_VERSION = '149_classic-js-0e4320313ac1'
START_CALL = 'Fzr().catch('
SECURITY_POLICY = "default-src 'none'; script-src 'self' blob:; connect-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'unsafe-inline'; worker-src blob:"

ADAPTER = r'''
import { drawOfficialWindow } from '/draw-official-window.js';

const readJson = async (address) => (await fetch(address)).json();

const createClient = async ({ bundle, layout }) => {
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
  const library = await Zr(bundle, `/generated/${bundle}.hab`).load();
  const manager = new $6e(context, 0, wae.get());
  const kinds = {};
  DB._rc655245dc262f8({}, kinds);
  const findPicture = (name) => [library, wae.get()]
    .flatMap((assets) => [assets.getAssetByName(name), assets.getAssetByName(`${name}_png`)])
    .find((asset) => asset?.content instanceof A)?.content.clone();
  return {
    translate,
    openWindow: async () => {
      const content = library.getAssetByName(layout)?.content;
      if (!content) throw new Error(`${bundle} has no layout ${layout}`);
      const root = manager.buildFromXML(content);
      manager.createWindow('', '', q._r31e1d28a9f54a3, 0, 0, new L(0, 0, size, size)).addChild(root);
      return root;
    },
    render: () => {
      manager.update(16);
      for (const type of [M._r6af8f371d712a3, M._r4b8a82f9d2cbf0]) soe(stage, type);
      application.renderer.render(application.stage);
      return application.canvas;
    },
    resize: (root, [width, height]) => root.setRectangle(40, 40, width ?? root.width, height ?? root.height),
    listChildren: (element) => Array.from({ length: element.numChildren }, (_, index) => element.getChildAt(index)),
    nameKind: (element) => kinds[element.type] ?? String(element.type),
    measure: (element) => {
      const { x, y, width, height } = (element.getGlobalRectangle(L.shared ??= new L()), L.shared);
      return { x, y, width, height };
    },
    isShown: (element) => element.visible,
    show: (element, isShown) => { element.visible = isShown; },
    isEmptyPicture: (element) => 'bitmapData' in element && !element.bitmapData,
    fillPicture: (element) => {
      const picture = 'bitmap' in element && findPicture(element.name);
      if (picture) element.bitmap = picture;
      return Boolean(picture);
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


def draw(arguments):
    bundle, layout = arguments.layout.split('/')[-2:]
    width, height = map(int, arguments.size.split('x')) if arguments.size else (None, None)
    request = {
        'bundle': find_bundle(bundle),
        'layout': layout,
        'size': [width, height],
        'captions': dict(pair.split('=', 1) for pair in arguments.caption),
        'hidden': split_names(arguments.hide),
        'shown': split_names(arguments.show),
        'only': split_names(arguments.only),
        'part': arguments.part,
    }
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
    parser.add_argument('--caption', action='append', default=[], help='name=text, once per element')
    parser.add_argument('layout', help='<bundle>/<layout>, for example friend-list/main_window_xml')
