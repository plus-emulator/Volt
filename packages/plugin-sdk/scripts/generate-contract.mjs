// Writes the contract lists of the SDK from the Volt source, so they cannot drift from it:
// the value names and image names (CSS variables on :root that a style of Volt reads, and that Volt does not set at run time or switch itself),
// the public part names (data-volt-part),
// and the ids of the parts a theme can replace with the named places they hold.
// A theme states the contract version it is made for. Inside one version, names are only added.
// Usage: node packages/plugin-sdk/scripts/generate-contract.mjs [--check]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import ts from 'typescript';

export const CONTRACT_VERSION = '1.1';

const sdkRoot = resolve(import.meta.dirname, '..');
const voltRoot = resolve(sdkRoot, '../..');
const srcRoot = join(voltRoot, 'src');
export const contractDir = join(sdkRoot, 'contract');

const walk = dir => readdirSync(dir).flatMap(name => statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [ join(dir, name) ]);
const IMAGE_VALUE = /url\(\s*["']?[^"')]*\.(png|gif|jpe?g|webp|svg)["']?\s*\)|data:image\//i;

const VAR_REFERENCE = /var\(\s*(--[\w-]+)/g;
const references = text => [ ...text.matchAll(VAR_REFERENCE) ].map(match => match[1]);

// Internal switches of Volt. A theme value on the page root would break them.
// --volt-native-text-halo points at an SVG filter that Volt draws itself.
const INTERNAL_VARIABLES = new Set([ '--volt-native-text-halo' ]);

/** A rule for the page root element itself, such as `:root` or `html[data-volt-device='phone']`. */
const isRootRule = rule => rule.selectors.every(selector => /^(:root|html)(\[[^\]]*\])*$/.test(selector));

const readRootVariables = (cssFiles, codeFiles, setAtRunTime) =>
{
    const roots = postcss.root();
    const usedByCode = codeFiles.flatMap(file => references(readFileSync(file, 'utf8')));
    const dependencies = new Map();
    const used = new Set();
    const switched = new Set();
    const rootValues = new Map();

    for(const file of cssFiles) roots.append(postcss.parse(readFileSync(file, 'utf8'), { from: file }));

    // A variable counts only when a real style reads it, directly or through other variables.
    const markUsed = name =>
    {
        if(used.has(name)) return;

        used.add(name);
        (dependencies.get(name) ?? []).forEach(markUsed);
    };

    roots.walkDecls(decl =>
    {
        if(!decl.prop.startsWith('--')) return;

        dependencies.set(decl.prop, [ ...(dependencies.get(decl.prop) ?? []), ...references(decl.value) ]);

        if(decl.parent.type !== 'rule' || !isRootRule(decl.parent)) return;

        // Volt sets a switch again on the page root per device or in a media query. A theme value there would win over it.
        if(decl.parent.selector === ':root' && decl.parent.parent.type === 'root') rootValues.set(decl.prop, decl.value);
        else switched.add(decl.prop);
    });
    roots.walkDecls(decl => decl.prop.startsWith('--') || references(decl.value).forEach(markUsed));
    usedByCode.forEach(markUsed);

    const values = new Set();
    const images = new Set();

    for(const [ name, value ] of rootValues)
    {
        if(name.startsWith('--tw-') || setAtRunTime.has(name) || INTERNAL_VARIABLES.has(name) || switched.has(name) || !used.has(name)) continue;

        (IMAGE_VALUE.test(value) ? images : values).add(name);
    }

    return { values: [ ...values ].sort(), images: [ ...images ].sort() };
};

// Volt writes these on the page root itself, so a theme value would not last.
const readRunTimeVariables = files => new Set(files.flatMap(file => [ ...readFileSync(file, 'utf8').matchAll(/setProperty\(\s*['"](--[\w-]+)['"]/g) ].map(match => match[1])));

const readPartNames = files => [ ...new Set(files.flatMap(file => [ ...readFileSync(file, 'utf8').matchAll(/data-volt-part="([a-z][a-z0-9-]*)"/g) ].map(match => match[1]))) ].sort();

/** The string keys or items of the literal assigned to `name` in `file`. */
const readLiteralNames = (file, name) =>
{
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    let names = null;

    const visit = node =>
    {
        if(ts.isVariableDeclaration(node) && node.name.getText() === name)
        {
            let value = node.initializer;

            while(value && (ts.isAsExpression(value) || ts.isSatisfiesExpression(value) || ts.isParenthesizedExpression(value))) value = value.expression;

            if(ts.isObjectLiteralExpression(value)) names = value.properties.map(property => property.name.text);
            else if(ts.isArrayLiteralExpression(value)) names = value.elements.map(element => element.text);
        }

        ts.forEachChild(node, visit);
    };

    visit(source);

    if(!names) throw new Error(`${ relative(voltRoot, file) } has no literal ${ name }`);

    return [ ...names ].sort();
};

/** The contract files and their content. */
export const buildContract = () =>
{
    const files = walk(srcRoot);
    const code = files.filter(file => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file));
    const { values, images } = readRootVariables(files.filter(file => file.endsWith('.css')), code, readRunTimeVariables(code));
    const json = data => `${ JSON.stringify({ version: CONTRACT_VERSION, ...data }, null, 4) }\n`;

    return {
        'values.json': json({ about: 'CSS variables on the page root that a theme can set in "tokens".', names: values }),
        'images.json': json({ about: 'CSS variables on the page root that hold an image.', names: images }),
        'part-names.json': json({ about: 'Values of data-volt-part on the building blocks of Volt. Theme CSS should select these, not Volt classes.', names: readPartNames(code) }),
        'parts.json': json({
            about: 'Ids of the parts a theme can replace, and the names of the places that parts hold for other parts.',
            parts: readLiteralNames(join(srcRoot, 'shell/interfaceParts.tsx'), 'VOLT_PARTS'),
            places: readLiteralNames(join(srcRoot, 'shell/namedPlaces.tsx'), 'PLACE_NAMES')
        })
    };
};

/** The names of the contract files that differ from the source. */
export const staleContractFiles = () => Object.entries(buildContract())
    .filter(([ file, content ]) => !existsSync(join(contractDir, file)) || readFileSync(join(contractDir, file), 'utf8') !== content)
    .map(([ file ]) => file);

if(process.argv[1] === fileURLToPath(import.meta.url))
{
    if(process.argv.includes('--check'))
    {
        const stale = staleContractFiles();

        if(stale.length)
        {
            console.error(`The contract lists ${ stale.join(', ') } differ from the Volt source. Run node packages/plugin-sdk/scripts/generate-contract.mjs`);
            process.exit(1);
        }
    }
    else
    {
        mkdirSync(contractDir, { recursive: true });

        for(const [ file, content ] of Object.entries(buildContract())) writeFileSync(join(contractDir, file), content);

        console.log(`Wrote the contract lists ${ CONTRACT_VERSION } to ${ relative(voltRoot, contractDir) }`);
    }
}
