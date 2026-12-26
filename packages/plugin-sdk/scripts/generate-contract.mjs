// Writes the contract lists of the SDK from the Volt source, so they cannot drift from it:
// the value names (CSS variables on :root that a style of Volt reads, and that Volt does not set at run time or switch itself),
// the image names (src/plugins/themeImages.ts, checked against the CSS that draws them),
// the public part names (data-volt-part),
// the ids of the parts a theme can replace with the named places they hold,
// and the TypeScript names of all lists for the SDK types.
// A theme states the contract version it is made for. Inside one version, names are only added.
// Usage: node packages/plugin-sdk/scripts/generate-contract.mjs [--check]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import ts from 'typescript';

export const CONTRACT_VERSION = '1.3';

const sdkRoot = resolve(import.meta.dirname, '..');
const voltRoot = resolve(sdkRoot, '../..');
const srcRoot = join(voltRoot, 'src');
export const contractDir = join(sdkRoot, 'contract');

const walk = dir => readdirSync(dir).flatMap(name => statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [ join(dir, name) ]);
const IMAGE_VALUE = /url\(\s*["']?[^"')]*\.(png|gif|jpe?g|webp|svg)["']?\s*\)|data:image\//i;
const IMAGE_VARIABLE = /^--volt-image-/;

const VAR_REFERENCE = /var\(\s*(--[\w-]+)/g;
const references = text => [ ...text.matchAll(VAR_REFERENCE) ].map(match => match[1]);
// The Tailwind short form in class names, such as text-(--name) or bg-(color:--name).
const TAILWIND_REFERENCE = /-\((?:[a-z-]+:)?(--[\w-]+)\)/g;
const codeReferences = text => [ ...references(text), ...[ ...text.matchAll(TAILWIND_REFERENCE) ].map(match => match[1]) ];

// Internal switches of Volt. A theme value on the page root would break them.
// --volt-native-text-halo points at an SVG filter that Volt draws itself.
// --volt-dock-width and --volt-touch-target size the touch layout in rules with !important.
const INTERNAL_VARIABLES = new Set([ '--volt-native-text-halo', '--volt-dock-width', '--volt-touch-target' ]);

/** A rule for the page root element itself, such as `:root` or `html[data-volt-device='phone']`. */
const isRootRule = rule => rule.selectors.every(selector => /^(:root|html)(\[[^\]]*\])*$/.test(selector));

const readRootVariables = (cssFiles, codeFiles, setAtRunTime) =>
{
    const roots = postcss.root();
    const usedByCode = codeFiles.flatMap(file => codeReferences(readFileSync(file, 'utf8')));
    const dependencies = new Map();
    const used = new Set();
    const switched = new Set();
    const important = new Set();
    const rootValues = new Map();
    const rootFiles = new Map();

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

        // A theme value on the page root loses to a Volt declaration with !important on any element.
        if(decl.important) important.add(decl.prop);

        if(decl.parent.type !== 'rule' || !isRootRule(decl.parent)) return;

        // Volt sets a switch again on the page root per device or in a media query. A theme value there would win over it.
        if(decl.parent.selector === ':root' && decl.parent.parent.type === 'root')
        {
            rootValues.set(decl.prop, decl.value);
            rootFiles.set(decl.prop, decl.source.input.file);
        }
        else switched.add(decl.prop);
    });
    roots.walkDecls(decl => decl.prop.startsWith('--') || references(decl.value).forEach(markUsed));
    usedByCode.forEach(markUsed);

    const values = new Set();

    // A variable that holds an image is a value only when it is a named image. Other pictures are changed with free CSS.
    for(const [ name, value ] of rootValues)
    {
        if(name.startsWith('--tw-') || IMAGE_VARIABLE.test(name) || IMAGE_VALUE.test(value)) continue;
        if(setAtRunTime.has(name) || INTERNAL_VARIABLES.has(name) || switched.has(name) || !used.has(name)) continue;

        values.add(name);
    }

    // A theme sets its values on the page root without !important. A Volt declaration with !important would win over it.
    const forced = [ ...values, ...[ ...rootValues.keys() ].filter(name => IMAGE_VARIABLE.test(name)) ].filter(name => important.has(name));

    if(forced.length) throw new Error(`These theme values are set with !important in the CSS of Volt, so a theme value would lose: ${ forced.join(', ') }`);

    return {
        values: [ ...values ].sort(),
        rootValues,
        rootFiles,
        used,
        referenced: new Set(roots.toString().match(/--volt-image-[\w-]+/g)),
        drawnWhenGiven: [ ...new Set([ ...roots.toString().matchAll(/data-volt-images~=['"]([^'"]+)['"]/g) ].map(match => match[1])) ].sort()
    };
};

/** A file of src/plugins that holds data only, so it runs here as it is. */
const readDataModule = async name =>
{
    const { outputText } = ts.transpileModule(readFileSync(join(srcRoot, 'plugins', name), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });

    return import(`data:text/javascript;base64,${ Buffer.from(outputText).toString('base64') }`);
};

const readThemeImages = async () => (await readDataModule('themeImages.ts')).THEME_IMAGES;

/** The text and the group of each value, from src/plugins/themeValueNotes.ts. Every value needs a text. */
const readValueNotes = async values =>
{
    const { THEME_VALUE_GROUPS, THEME_VALUE_NOTES } = await readDataModule('themeValueNotes.ts');
    const missing = values.filter(name => !THEME_VALUE_NOTES[name]);
    const unknown = Object.keys(THEME_VALUE_NOTES).filter(name => !values.includes(name));

    if(missing.length || unknown.length) throw new Error(`src/plugins/themeValueNotes.ts and the theme values disagree.${ missing.length ? ` No text for: ${ missing.join(', ') }.` : '' }${ unknown.length ? ` No such value: ${ unknown.join(', ') }.` : '' }`);

    const groupOf = name => THEME_VALUE_GROUPS.find(group => name.startsWith(group.prefix));
    const ungrouped = values.filter(name => !groupOf(name));

    if(ungrouped.length) throw new Error(`These theme values have no group in src/plugins/themeValueNotes.ts: ${ ungrouped.join(', ') }`);

    return {
        descriptions: Object.fromEntries(values.map(name => [ name, THEME_VALUE_NOTES[name] ])),
        groups: THEME_VALUE_GROUPS.map(({ title, about }) => ({ title, about, names: values.filter(name => groupOf(name).title === title) }))
    };
};

const px = slice => slice.map(size => `${ size }px`).join(' ');

/** The named images, checked against the CSS: each one has its standard image on the page root, and Volt draws it. */
const checkImages = (images, { rootValues, used, referenced }, code) =>
{
    const problems = [];
    const variables = new Set();
    const readByCode = name => code.some(text => text.includes(`getThemeImage('${ name }')`));

    for(const [ name, { variable, slice } ] of Object.entries(images))
    {
        variables.add(variable);

        if(!rootValues.has(variable)) problems.push(`${ variable } (${ name }) has no standard value on :root`);
        else if(!used.has(variable) && !readByCode(name)) problems.push(`${ variable } (${ name }) is not read by any style or code of Volt`);

        if(!slice) continue;

        variables.add(`${ variable }-slice`).add(`${ variable }-width`);

        if(rootValues.get(`${ variable }-slice`) !== slice.join(' ')) problems.push(`${ variable }-slice on :root must be "${ slice.join(' ') }"`);
        if(rootValues.get(`${ variable }-width`) !== px(slice)) problems.push(`${ variable }-width on :root must be "${ px(slice) }"`);
    }

    for(const variable of referenced) if(!variables.has(variable)) problems.push(`${ variable } is used in the CSS, but no image of src/plugins/themeImages.ts has it`);

    if(problems.length) throw new Error(`The image list and the CSS of Volt disagree:\n  ${ problems.join('\n  ') }`);
};

const union = names => names.map(name => `'${ name }'`).join(' | ') || 'never';

/** A JSON schema for theme.json, so an editor checks the names of values and images. */
const themeSchema = (values, images, descriptions, reserved) =>
{
    const themeValues = {
        type: 'object',
        description: 'Contract values by name, and values that plugins declare: --<plugin id>-<word>.',
        properties: Object.fromEntries(values.map(name => [ name, { type: 'string', description: descriptions[name] } ])),
        propertyNames: { pattern: '^--[a-z0-9]+(-[a-z0-9]+)+$' },
        additionalProperties: { type: 'string' }
    };

    const file = { type: 'string', minLength: 1 };
    const slice = { type: 'array', items: { type: 'integer', minimum: 0 }, minItems: 4, maxItems: 4, description: 'Border sizes in pixels: top, right, bottom, left.' };
    const image = ({ slice: standard }) => standard
        ? { oneOf: [ file, { type: 'object', properties: { file, slice }, required: [ 'file' ], additionalProperties: false } ], description: `Standard border sizes: ${ standard.join(' ') }.` }
        : { oneOf: [ file, { type: 'object', properties: { file }, required: [ 'file' ], additionalProperties: false } ] };

    return {
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        title: `theme.json of a Volt theme (contract ${ CONTRACT_VERSION })`,
        type: 'object',
        required: [ 'id', 'contract' ],
        properties: {
            $schema: { type: 'string' },
            id: { type: 'string', pattern: '^[a-z][a-z0-9]*(-[a-z0-9]+)*$', minLength: 3, maxLength: 24, not: { enum: reserved } },
            name: { type: 'string' },
            version: { type: 'string' },
            authors: { type: 'array', items: { type: 'string' } },
            contract: { type: 'string', pattern: '^\\d+\\.\\d+$' },
            values: themeValues,
            tokens: { ...themeValues, description: 'Deprecated: rename it to "values".', deprecated: true },
            images: { type: 'object', properties: Object.fromEntries(Object.keys(images).sort().map(name => [ name, image(images[name]) ])), additionalProperties: false },
            styles: { type: 'array', items: file },
            entry: file,
            darkMode: { type: 'boolean', description: 'True when the theme has a dark look. The settings then show the switch "Dark mode", and while it is on Volt sets data-volt-color-scheme="dark" on <html>.' },
            glassClarity: { type: 'boolean', description: 'True when the theme has glass that can be clearer or more frosted. The settings then show the slider "Glass clarity", and Volt sets --volt-glass-frost on <html>, from 0 (clear) to 1 (frosted).' }
        },
        additionalProperties: false
    };
};

/** A JSON schema for the plugin.json of a client part. */
const pluginSchema = (reserved) => ({
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'plugin.json of a Volt client plugin',
    type: 'object',
    required: [ 'id', 'api' ],
    properties: {
        $schema: { type: 'string' },
        id: { type: 'string', pattern: '^[a-z][a-z0-9]{2,23}$', not: { enum: reserved }, description: 'The plugin id, the same in the server part.' },
        name: { type: 'string' },
        version: { type: 'string', minLength: 1, maxLength: 32 },
        authors: { type: 'array', items: { type: 'string' } },
        api: { type: 'string', pattern: '^\\d+\\.\\d+$', description: 'The plugin API the plugin needs, such as "1.10".' },
        entry: { type: 'string', description: 'Written by the build.' },
        photo: { type: 'string', description: 'Written by the build for a plugin with src/photo.ts.' },
        styles: { type: 'array', items: { type: 'string', minLength: 1 } },
        texts: { type: 'object', additionalProperties: { type: 'string', minLength: 1 }, description: 'Text files by language, such as { "en": "texts/en.json" }.' },
        messages: { type: 'integer', minimum: 0, description: 'Only in a client part without a server part build. A two-part plugin takes it from messages.json.' },
        values: {
            type: 'object',
            description: 'The theme values of the plugin: --<plugin id>-<word>.',
            propertyNames: { pattern: '^--[a-z][a-z0-9]{2,23}-[a-z0-9-]+$' },
            additionalProperties: {
                type: 'object',
                required: [ 'default', 'description' ],
                properties: { default: { type: 'string', minLength: 1 }, description: { type: 'string', minLength: 1 } },
                additionalProperties: false
            }
        }
    },
    additionalProperties: false
});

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

const WINDOW_TAGS = new Set([ 'VoltCardView', 'DraggableWindow', 'VoltCard' ]);
// These draw the frame of other windows; the window that uses them gives the name.
const WINDOW_FRAMES = new Set([ 'src/common/card/VoltCardView.tsx', 'src/layout/VoltCard.tsx', 'src/plugins/publicParts.tsx' ]);

/**
 * The values of data-volt-window: `windowName`, else `uniqueKey` without `volt-` at the start. A name from a template ends in `*`,
 * because its end changes. Fails for a window that has neither and passes no props on, so every window has a name.
 */
const readWindowNames = files =>
{
    const names = new Set();
    const unnamed = [];

    for(const file of files.filter(file => file.endsWith('.tsx') && !WINDOW_FRAMES.has(relative(voltRoot, file))))
    {
        const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

        const visit = node =>
        {
            // A window part that takes its name from a prop is named where it is used, with a literal name.
            if(ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node))
            {
                const attributes = node.attributes.properties;
                const value = name =>
                {
                    const attribute = attributes.find(property => ts.isJsxAttribute(property) && property.name.getText() === name);
                    let initializer = attribute?.initializer;

                    if(initializer && ts.isJsxExpression(initializer)) initializer = initializer.expression;
                    if(!initializer) return attribute ? null : undefined;
                    if(ts.isStringLiteral(initializer) || ts.isNoSubstitutionTemplateLiteral(initializer)) return initializer.text;
                    if(ts.isTemplateExpression(initializer)) return `${ initializer.head.text }*`;

                    return null;
                };
                const windowName = value('windowName');
                const uniqueKey = value('uniqueKey');
                // null is a name from a prop, which the window that passes it on gives.
                const name = windowName === undefined ? uniqueKey?.replace(/^volt-/, '') ?? uniqueKey : windowName;

                if(name) names.add(name);
                else if(name === undefined && WINDOW_TAGS.has(node.tagName.getText()) && !attributes.some(ts.isJsxSpreadAttribute)) unnamed.push(`${ relative(voltRoot, file) }:${ source.getLineAndCharacterOfPosition(node.getStart()).line + 1 }`);
            }

            ts.forEachChild(node, visit);
        };

        visit(source);
    }

    if(unnamed.length) throw new Error(`These windows have no windowName or uniqueKey, so theme CSS cannot select them:\n  ${ unnamed.join('\n  ') }`);

    return [ ...names ].sort();
};

/** The contract files and their content. */
export const buildContract = async () =>
{
    const files = walk(srcRoot);
    const code = files.filter(file => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file));
    const root = readRootVariables(files.filter(file => file.endsWith('.css')), code, readRunTimeVariables(code));
    const images = await readThemeImages();
    const json = data => `${ JSON.stringify({ version: CONTRACT_VERSION, ...data }, null, 4) }\n`;
    const partNames = readPartNames(code);
    const parts = readLiteralNames(join(srcRoot, 'shell/interfaceParts.tsx'), 'VOLT_PARTS');
    const places = readLiteralNames(join(srcRoot, 'shell/namedPlaces.tsx'), 'PLACE_NAMES');
    const imageNames = Object.keys(images).sort();
    const notes = await readValueNotes(root.values);
    const reserved = readLiteralNames(join(srcRoot, 'plugins/loading.ts'), 'RESERVED_IDS');

    checkImages(images, root, code.filter(file => !file.endsWith('themeImages.ts')).map(file => readFileSync(file, 'utf8')));

    return {
        'values.json': json({
            about: 'CSS variables on the page root that a theme can set in "values", with the standard value, the place where each one shows, and groups by area.',
            names: root.values,
            standard: Object.fromEntries(root.values.map(name => [ name, root.rootValues.get(name) ])),
            descriptions: notes.descriptions,
            groups: notes.groups
        }),
        'images.json': json({
            about: 'Images that a theme replaces in "images". A sliced image takes border sizes (top, right, bottom, left); the others keep the size of the standard image. Each image is also the CSS variable on the page root. Volt draws the images in "drawnWhenGiven" in more places when a theme gives them. Pictures outside this list stay Volt pictures under a theme; change them with theme CSS. These include the horizontal scroll bar, the disabled scroll bar arrows and tracks, the AIR scroll bar when a theme gives no scroll bar images, the touch window frames and close button when a theme gives no window frame or close image, the touch help button, and the red title bar of danger dialogs when a theme gives no window frame.',
            images: Object.fromEntries(imageNames.map(name => [ name, images[name].slice ? { variable: images[name].variable, slice: images[name].slice } : { variable: images[name].variable } ])),
            drawnWhenGiven: root.drawnWhenGiven
        }),
        'part-names.json': json({ about: 'Values of data-volt-part on the building blocks of Volt. Theme CSS should select these, not Volt classes.', names: partNames }),
        'windows.json': json({
            about: 'Values of data-volt-window on the windows of Volt. A plugin window has its window id, such as "battlepass.main". A name that ends in * has a changing end; select it with [data-volt-window^="..."].',
            names: readWindowNames(code)
        }),
        'parts.json': json({
            about: 'Ids of the parts a theme can replace, and the names of the places that parts hold for other parts.',
            parts,
            places
        }),
        'theme.schema.json': `${ JSON.stringify(themeSchema(root.values, images, notes.descriptions, reserved), null, 4) }\n`,
        'plugin.schema.json': `${ JSON.stringify(pluginSchema(reserved), null, 4) }\n`,
        'ids.json': json({
            about: 'The id rules of plugins and themes. A theme id may join words with a hyphen. Server plugins use the same reserved ids.',
            plugin: '^[a-z][a-z0-9]{2,23}$',
            theme: '^(?=.{3,24}$)[a-z][a-z0-9]*(?:-[a-z0-9]+)*$',
            reserved
        }),
        'names.d.ts': [
            `// The names of the contract lists ${ CONTRACT_VERSION }. Written by scripts/generate-contract.mjs.`,
            `export type ContractVersion = '${ CONTRACT_VERSION }';`,
            `export type ThemeValueName = ${ union(root.values) };`,
            `export type ThemeImageName = ${ union(imageNames) };`,
            `export type SlicedThemeImageName = ${ union(imageNames.filter(name => images[name].slice)) };`,
            `export type PartName = ${ union(partNames) };`,
            ''
        ].join('\n')
    };
};

/** The standard image file of each named image that has one, by image name. */
export const standardImageFiles = async () =>
{
    const files = walk(srcRoot);
    const code = files.filter(file => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file));
    const { rootValues, rootFiles } = readRootVariables(files.filter(file => file.endsWith('.css')), code, readRunTimeVariables(code));
    const images = await readThemeImages();

    return Object.fromEntries(Object.entries(images).flatMap(([ name, { variable } ]) =>
    {
        const url = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(rootValues.get(variable) ?? '');

        return url ? [ [ name, resolve(dirname(rootFiles.get(variable)), url[1]) ] ] : [];
    }));
};

/** The names of the contract files that differ from the source. */
export const staleContractFiles = async () => Object.entries(await buildContract())
    .filter(([ file, content ]) => !existsSync(join(contractDir, file)) || readFileSync(join(contractDir, file), 'utf8') !== content)
    .map(([ file ]) => file);

if(process.argv[1] === fileURLToPath(import.meta.url))
{
    if(process.argv.includes('--check'))
    {
        const stale = await staleContractFiles();

        if(stale.length)
        {
            console.error(`The contract lists ${ stale.join(', ') } differ from the Volt source. Run node packages/plugin-sdk/scripts/generate-contract.mjs`);
            process.exit(1);
        }
    }
    else
    {
        mkdirSync(contractDir, { recursive: true });

        for(const [ file, content ] of Object.entries(await buildContract())) writeFileSync(join(contractDir, file), content);

        console.log(`Wrote the contract lists ${ CONTRACT_VERSION } to ${ relative(voltRoot, contractDir) }`);
    }
}
