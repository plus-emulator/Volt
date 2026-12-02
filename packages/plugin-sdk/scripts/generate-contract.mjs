// Writes the contract lists of the SDK from the Volt source, so they cannot drift from it:
// the value names and image names (CSS variables on :root that Volt reads and does not set at run time),
// the public part names (data-volt-part),
// and the ids of the parts a theme can replace with the named places they hold.
// A theme states the contract version it is made for. Inside one version, names are only added.
// Usage: node packages/plugin-sdk/scripts/generate-contract.mjs [--check]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import ts from 'typescript';

export const CONTRACT_VERSION = '1.0';

const sdkRoot = resolve(import.meta.dirname, '..');
const voltRoot = resolve(sdkRoot, '../..');
const srcRoot = join(voltRoot, 'src');
export const contractDir = join(sdkRoot, 'contract');

const walk = dir => readdirSync(dir).flatMap(name => statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [ join(dir, name) ]);
const IMAGE_VALUE = /url\(\s*["']?[^"')]*\.(png|gif|jpe?g|webp|svg)["']?\s*\)|data:image\//i;

const readRootVariables = (files, isRead, setAtRunTime) =>
{
    const values = new Set();
    const images = new Set();

    for(const file of files)
    {
        postcss.parse(readFileSync(file, 'utf8'), { from: file }).walkRules(rule =>
        {
            if(!rule.selectors.includes(':root')) return;

            rule.each(node =>
            {
                if(node.type !== 'decl' || !node.prop.startsWith('--') || node.prop.startsWith('--tw-') || setAtRunTime.has(node.prop) || !isRead(node.prop)) return;

                (IMAGE_VALUE.test(node.value) ? images : values).add(node.prop);
            });
        });
    }

    return { values: [ ...values ].sort(), images: [ ...images ].sort() };
};

// Volt writes these on the page root itself, so a theme value would not last.
const readRunTimeVariables = files => new Set(files.flatMap(file => [ ...readFileSync(file, 'utf8').matchAll(/setProperty\(\s*['"](--[\w-]+)['"]/g) ].map(match => match[1])));

// A variable that no CSS or code reads changes nothing, so it is no theme value.
const readUsedVariables = files => new Set(files.flatMap(file => [ ...readFileSync(file, 'utf8').matchAll(/var\(\s*(--[\w-]+)/g) ].map(match => match[1])));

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
    const used = readUsedVariables([ ...code, ...files.filter(file => file.endsWith('.css')) ]);
    const { values, images } = readRootVariables(files.filter(file => file.endsWith('.css')), name => used.has(name), readRunTimeVariables(code));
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
