// Makes every theme folder of a build stand alone, so a hotel can install one theme without another.
// - An @import of a local CSS file is replaced by the content of that file, also when the file is in another theme folder.
// - A url() in that content is written again so it still finds its file. A file outside the theme folder is copied
//   into imported/ of the theme folder.
// Then it checks that no theme refers to a file outside its own folder, and fails when one does.
// Usage: node scripts/theme-folders.mjs [themes folder]   (default dist/themes)
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const REMOTE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;

const isInside = (folder, file) =>
{
    const path = relative(folder, file);

    return path !== '' && !path.startsWith('..') && !path.startsWith(sep) && !/^[a-z]:/i.test(path);
};

const filesOf = dir => readdirSync(dir).flatMap(name =>
{
    const path = join(dir, name);

    return statSync(path).isDirectory() ? filesOf(path) : [ path ];
});

const themeFolders = root => readdirSync(root)
    .map(name => join(root, name))
    .filter(dir => statSync(dir).isDirectory() && existsSync(join(dir, 'theme.json')));

/** Splits a reference into the file part and the query or hash after it. */
const splitReference = reference =>
{
    const cut = reference.search(/[?#]/);

    return cut < 0 ? [ reference, '' ] : [ reference.slice(0, cut), reference.slice(cut) ];
};

const readString = (text, start) =>
{
    const quote = text[start];
    let index = start + 1;

    while(index < text.length && text[index] !== quote) index += text[index] === '\\' ? 2 : 1;

    return { value: text.slice(start + 1, index), end: index + 1 };
};

/** The @import rules and url() values of a style sheet, outside comments and strings. */
const cssReferences = text =>
{
    const found = [];
    let index = 0;

    while(index < text.length)
    {
        const char = text[index];

        if(char === '/' && text[index + 1] === '*')
        {
            const end = text.indexOf('*/', index + 2);

            index = end < 0 ? text.length : end + 2;
            continue;
        }

        if(char === '"' || char === '\'')
        {
            index = readString(text, index).end;
            continue;
        }

        if(/^url\(/i.test(text.slice(index, index + 4)) && !/[\w-]/.test(text[index - 1] ?? ''))
        {
            let inner = index + 4;

            while(/\s/.test(text[inner])) inner++;

            let value;
            let end;

            if(text[inner] === '"' || text[inner] === '\'')
            {
                const string = readString(text, inner);

                value = string.value;
                end = text.indexOf(')', string.end) + 1;
            }
            else
            {
                end = text.indexOf(')', inner) + 1;
                value = text.slice(inner, end - 1).trim();
            }

            found.push({ kind: 'url', start: index, end, value });
            index = end;
            continue;
        }

        if(/^@import\b/i.test(text.slice(index, index + 8)))
        {
            let end = index + 7;

            while(end < text.length && text[end] !== ';') end = text[end] === '"' || text[end] === '\'' ? readString(text, end).end : end + 1;

            const rule = text.slice(index + 7, end).trim();
            const match = /^(?:url\(\s*(['"]?)(.*?)\1\s*\)|(['"])(.*?)\3)\s*(.*)$/is.exec(rule);

            found.push({ kind: 'import', start: index, end: end + 1, value: match ? match[2] || match[4] : '', condition: match?.[5] ?? '' });
            index = end + 1;
            continue;
        }

        index++;
    }

    return found;
};

/**
 * The style sheet `file` with its local imports in place, written for a file in `targetDir` of the theme folder `theme`.
 * Files that `root` holds outside the theme folder are copied into imported/.
 */
const inlineSheet = (file, targetDir, theme, root, stack = []) =>
{
    if(stack.includes(file)) throw new Error(`${ relative(root, file) } imports itself`);

    const raw = readFileSync(file, 'utf8');
    const text = stack.length ? raw.replace(/^\uFEFF/, '').replace(/^@charset\s+(['"]).*?\1\s*;/i, '') : raw;
    let out = '';
    let last = 0;

    for(const reference of cssReferences(text))
    {
        if(REMOTE.test(reference.value) || reference.value.startsWith('/') || !reference.value) continue;

        const [ path, suffix ] = splitReference(reference.value);
        const source = resolve(dirname(file), decodeURI(path));

        out += text.slice(last, reference.start);
        last = reference.end;

        if(reference.kind === 'import')
        {
            if(reference.condition) throw new Error(`${ relative(root, file) }: "@import ${ reference.value } ${ reference.condition }" has a condition, which this build step cannot place inline`);

            out += `/* ${ relative(root, source).split(sep).join('/') } */\n${ inlineSheet(source, targetDir, theme, root, [ ...stack, file ]) }\n`;
            continue;
        }

        let target = source;

        if(!isInside(theme, source))
        {
            if(!isInside(root, source)) throw new Error(`${ relative(root, file) }: ${ reference.value } is outside the themes folder`);

            target = join(theme, 'imported', relative(root, source));
            mkdirSync(dirname(target), { recursive: true });
            copyFileSync(source, target);
        }

        out += `url('${ encodeURI(relative(targetDir, target).split(sep).join('/')) }${ suffix }')`;
    }

    return out + text.slice(last);
};

/** Places the local imports of every style sheet of every theme inline. */
export const flattenThemes = root =>
{
    for(const theme of themeFolders(root))
    {
        for(const file of filesOf(theme).filter(path => extname(path) === '.css'))
        {
            const text = readFileSync(file, 'utf8');

            if(!cssReferences(text).some(reference => reference.kind === 'import' && !REMOTE.test(reference.value))) continue;

            writeFileSync(file, inlineSheet(file, dirname(file), theme, root));
        }
    }
};

const JS_IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}\/[^'"]*)\1/g;

/** Each reference of a theme to a file outside its own folder, as a line of text. */
export const outsideReferences = root =>
{
    const problems = [];

    for(const theme of themeFolders(root))
    {
        const check = (from, reference) =>
        {
            if(typeof reference !== 'string' || !reference || REMOTE.test(reference)) return;

            const where = relative(root, from).split(sep).join('/');

            if(reference.startsWith('/')) problems.push(`${ where }: ${ reference } is a path from the web root, not from the theme folder`);
            else if(!isInside(theme, resolve(dirname(from), decodeURI(splitReference(reference)[0])))) problems.push(`${ where }: ${ reference } is outside the theme folder`);
        };
        const manifestFile = join(theme, 'theme.json');
        const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));

        for(const style of Array.isArray(manifest.styles) ? manifest.styles : []) check(manifestFile, style);

        check(manifestFile, manifest.entry);

        for(const image of Object.values(manifest.images ?? {})) check(manifestFile, typeof image === 'object' && image ? image.file : image);

        for(const file of filesOf(theme))
        {
            if(extname(file) === '.css') for(const reference of cssReferences(readFileSync(file, 'utf8'))) check(file, reference.value);

            if([ '.js', '.mjs' ].includes(extname(file))) for(const match of readFileSync(file, 'utf8').matchAll(JS_IMPORT)) check(file, match[2]);
        }
    }

    return problems;
};

if(process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))
{
    const root = resolve(process.argv[2] ?? 'dist/themes');

    if(!existsSync(root))
    {
        console.log(`theme folders: ${ root } does not exist, so there is nothing to do`);
        process.exit(0);
    }

    flattenThemes(root);

    const problems = outsideReferences(root);

    if(problems.length)
    {
        console.error(`theme folders: ${ problems.length } reference(s) leave their theme folder. A hotel that installs only this theme would miss the file:\n  ${ problems.join('\n  ') }`);
        process.exit(1);
    }

    console.log(`theme folders: ${ themeFolders(root).length } theme(s) in ${ relative(process.cwd(), root) || '.' } stand alone`);
}
