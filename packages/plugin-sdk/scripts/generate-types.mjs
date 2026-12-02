// Writes the types of the open access into the SDK: the Renderer and the shared code of Volt (api, common, hooks, state).
// TypeScript writes the declarations of both repositories, then this script keeps the files the five entry points reach
// and turns the path names of Volt (`@volt/...`, `@/...`) into relative imports. A theme then type-checks against the SDK alone.
// Usage: node packages/plugin-sdk/scripts/generate-types.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { findRendererRoot } from '../../../scripts/renderer-folder.mjs';

const sdkRoot = resolve(import.meta.dirname, '..');
const voltRoot = realpathSync(resolve(sdkRoot, '../..'));
const rendererRoot = findRendererRoot(voltRoot);
const commonRoot = dirname(voltRoot) === dirname(rendererRoot) ? dirname(voltRoot) : null;
const work = join(sdkRoot, '.types-build');
const emitted = join(work, 'out');
const typesDir = join(sdkRoot, 'types');

if(!rendererRoot || !commonRoot) throw new Error('Volt-Renderer must be in the folder next to Volt');

const entries = {
    renderer: join(rendererRoot, 'index.ts'),
    api: join(voltRoot, 'src/api/index.ts'),
    common: join(voltRoot, 'src/common/index.ts'),
    hooks: join(voltRoot, 'src/hooks/index.ts'),
    state: join(voltRoot, 'src/state/index.ts')
};

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
writeFileSync(join(work, 'tsconfig.json'), JSON.stringify({
    extends: join(voltRoot, 'tsconfig.json'),
    compilerOptions: {
        noEmit: false,
        declaration: true,
        emitDeclarationOnly: true,
        outDir: emitted,
        rootDir: commonRoot,
        typeRoots: [ join(voltRoot, 'node_modules/@types') ],
        types: [ 'node' ]
    },
    include: [],
    files: [ ...Object.values(entries), join(voltRoot, 'src/react-app-env.d.ts') ]
}, null, 4));

// Errors in the source (for example in files a strict check would refuse) do not stop the declarations.
try
{
    execFileSync(join(voltRoot, 'node_modules/.bin/tsgo'), [ '-p', join(work, 'tsconfig.json') ], { stdio: 'pipe' });
}
catch(error)
{
    if(!existsSync(emitted)) throw new Error(`TypeScript wrote no declarations:\n${ error.stdout }`);
}

// Where a source folder goes in the SDK types.
const toTypes = file =>
{
    for(const [ root, name ] of [ [ voltRoot, 'volt' ], [ rendererRoot, 'renderer' ] ])
    {
        const path = relative(root, file);

        if(!path.startsWith('..')) return join(typesDir, name, path);
    }

    throw new Error(`${ file } is outside Volt and the Renderer`);
};
const emittedOf = source => join(emitted, relative(commonRoot, source)).replace(/\.tsx?$/, '.d.ts');

// The aliases of the Volt tsconfig, as source folders.
const aliasTarget = specifier =>
{
    if(specifier === '@volt/renderer') return join(rendererRoot, 'index.ts');
    if(specifier.startsWith('@volt/'))
    {
        const [ name, ...path ] = specifier.slice(6).split('/');

        return path.length ? join(rendererRoot, 'packages', name, ...path) : join(rendererRoot, 'packages', name, 'src/index.ts');
    }
    if(specifier.startsWith('@layout/')) return join(voltRoot, 'src/layout', specifier.slice(8));
    if(specifier.startsWith('@/')) return join(voltRoot, 'src', specifier.slice(2));

    return null;
};

// A declaration file for a source path without extension: file.d.ts or folder/index.d.ts.
const findDeclaration = sourceWithoutExtension =>
{
    const base = join(emitted, relative(commonRoot, sourceWithoutExtension));

    for(const candidate of [ `${ base }.d.ts`, join(base, 'index.d.ts') ]) if(existsSync(candidate)) return candidate;

    return null;
};

const IMPORT = /(from\s+|import\(\s*|import\s+)(['"])([^'"]+)\2/g;
const seen = new Set();
const queue = Object.values(entries).map(emittedOf);
const unresolved = new Set();

rmSync(typesDir, { recursive: true, force: true });

while(queue.length)
{
    const file = queue.pop();

    if(seen.has(file)) continue;
    seen.add(file);

    const source = join(commonRoot, relative(emitted, file));
    const target = toTypes(source);
    const text = readFileSync(file, 'utf8').replace(IMPORT, (match, keyword, quote, specifier) =>
    {
        const alias = aliasTarget(specifier);
        const declaration = alias
            ? findDeclaration(alias.replace(/\.tsx?$/, ''))
            : specifier.startsWith('.') ? findDeclaration(resolve(dirname(source), specifier).replace(/\.(d\.ts|tsx?|jsx?)$/, '')) : null;

        if(!declaration)
        {
            if(alias || specifier.startsWith('.')) unresolved.add(`${ specifier } in ${ relative(commonRoot, source) }`);

            return match;
        }

        queue.push(declaration);

        let path = relative(dirname(target), toTypes(join(commonRoot, relative(emitted, declaration)))).replace(/\.d\.ts$/, '').split(sep).join('/');

        if(!path.startsWith('.')) path = `./${ path }`;

        return `${ keyword }${ quote }${ path }${ quote }`;
    });

    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
}

rmSync(work, { recursive: true, force: true });

// Imports of files that have no declaration (pictures, styles) stay as they are. A theme with skipLibCheck reads them as any.
if(unresolved.size) console.warn(`${ unresolved.size } imports have no declaration, for example: ${ [ ...unresolved ].slice(0, 3).join('; ') }`);

console.log(`Wrote ${ seen.size } type files to ${ relative(voltRoot, typesDir) }`);
