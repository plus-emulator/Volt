// Checks the pages in docs/plugins, so a page cannot go out of date without a failing check:
// - every code block is a sample file, or a region of one, and the same as that file;
// - the sample plugins and themes type-check and build with the settings of the templates;
// - the contract page lists the contract of the SDK, and the pages name every public part and every part of the plugin API;
// - links between the pages work, and the pages use a plain hyphen.
// Usage: node scripts/check-plugin-docs.mjs [--write]   (--write writes the contract page again)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { syncMessages } from '../packages/plugin-sdk/messages.mjs';
import { definePluginConfig, defineThemeConfig } from '../packages/plugin-sdk/vite.mjs';

const voltRoot = resolve(import.meta.dirname, '..');
const docs = join(voltRoot, 'docs/plugins');
const samples = join(docs, 'samples');
const sdk = join(voltRoot, 'packages/plugin-sdk');
const problems = [];
const pages = readdirSync(docs).filter(name => name.endsWith('.md'));
const read = file => readFileSync(file, 'utf8');
const readJson = file => JSON.parse(read(file));

/** The lines between `#region name` and `#endregion name`, without their common indent. */
const region = (text, name, file) =>
{
    const lines = text.split('\n');
    const start = lines.findIndex(line => line.trim().endsWith(`#region ${ name }`));
    const end = lines.findIndex(line => line.trim().endsWith(`#endregion ${ name }`));

    if(start < 0 || end < start) throw new Error(`${ file } has no region ${ name }`);

    const body = lines.slice(start + 1, end);
    const indent = Math.min(...body.filter(line => line.trim()).map(line => line.match(/^ */)[0].length));

    return body.map(line => line.slice(indent)).join('\n');
};

const CODE_LANGUAGES = new Set([ 'tsx', 'ts', 'js', 'mjs', 'css', 'json' ]);
const FREE_LANGUAGES = new Set([ 'sh', 'text' ]);

const checkCodeBlocks = (page, text) =>
{
    const lines = text.split('\n');

    for(let index = 0; index < lines.length; index++)
    {
        const fence = /^```(\S*)$/.exec(lines[index]);

        if(!fence || !fence[1]) continue;

        const end = lines.indexOf('```', index + 1);
        const code = lines.slice(index + 1, end).join('\n');
        const marker = /^<!-- sample: (\S+?)(?:#([\w-]+))? -->$/.exec(lines[index - 1] ?? '');
        const where = `${ page }:${ index + 1 }`;

        index = end;

        if(FREE_LANGUAGES.has(fence[1]) && !marker) continue;
        if(!CODE_LANGUAGES.has(fence[1]) && !FREE_LANGUAGES.has(fence[1])) { problems.push(`${ where }: the code block has the unknown language "${ fence[1] }"`); continue; }
        if(!marker) { problems.push(`${ where }: a ${ fence[1] } block needs a line <!-- sample: <file>[#region] --> before it`); continue; }

        const file = join(voltRoot, marker[1]);

        if(!existsSync(file)) { problems.push(`${ where }: the sample ${ marker[1] } does not exist`); continue; }

        try
        {
            const expected = marker[2] ? region(read(file), marker[2], marker[1]) : read(file).replace(/\n$/, '');

            if(expected !== code) problems.push(`${ where }: the block differs from ${ marker[1] }${ marker[2] ? `#${ marker[2] }` : '' }`);
        }
        catch(error)
        {
            problems.push(`${ where }: ${ error.message }`);
        }
    }
};

const checkText = (page, text) =>
{
    if(/[–—]/.test(text)) problems.push(`${ page }: use a plain hyphen, not a long dash`);
    if(/hotel (has|serves) one theme|players (do not|cannot) choose/i.test(text)) problems.push(`${ page }: each player picks a theme; the page says otherwise`);

    for(const [ , target ] of text.matchAll(/\]\(([^)#]+\.md)(#[^)]*)?\)/g))
        if(!target.startsWith('http') && !existsSync(join(docs, target))) problems.push(`${ page }: the link ${ target } has no page`);
};

/** The contract lists as a Markdown section. The page holds it between two markers. */
const contractSection = () =>
{
    const values = readJson(join(sdk, 'contract/values.json'));
    const { images, drawnWhenGiven } = readJson(join(sdk, 'contract/images.json'));
    const partNames = readJson(join(sdk, 'contract/part-names.json')).names;
    const windows = readJson(join(sdk, 'contract/windows.json')).names;
    const { parts, places } = readJson(join(sdk, 'contract/parts.json'));
    const cell = text => String(text).replaceAll('|', '\\|');

    return [
        `Contract version: **${ values.version }**. Written by \`node scripts/check-plugin-docs.mjs --write\` from the contract files of the SDK.`,
        '',
        `### Values (${ values.names.length })`,
        '',
        'Grouped by area. A theme can also set the values that plugins declare, such as `--battlepass-gold`.',
        ...values.groups.flatMap(group => [
            '',
            `#### ${ group.title }`,
            '',
            group.about,
            '',
            '| Name | Standard value | Where it shows |',
            '|---|---|---|',
            ...group.names.map(name => `| \`${ name }\` | \`${ cell(values.standard[name]) }\` | ${ cell(values.descriptions[name]) } |`)
        ]),
        '',
        `### Images (${ Object.keys(images).length })`,
        '',
        'A sliced image takes border sizes: top, right, bottom, left. An image with "more places" is also drawn in more places when a theme gives it.',
        '',
        '| Name | Border sizes | Note |',
        '|---|---|---|',
        ...Object.entries(images).map(([ name, image ]) => `| \`${ name }\` | ${ image.slice ? image.slice.join(' ') : '-' } | ${ drawnWhenGiven.includes(name) ? 'more places' : '' } |`),
        '',
        `### Part names (${ partNames.length })`,
        '',
        'Values of `data-volt-part`. Select these in theme CSS.',
        '',
        partNames.map(name => `\`${ name }\``).join(', '),
        '',
        `### Window names (${ windows.length })`,
        '',
        'Values of `data-volt-window`. Select one window with `[data-volt-window="navigator"]`. A plugin window has its window id, such as `battlepass.main`. A name with `*` has a changing end: select it with `[data-volt-window^="poll-offer-"]`.',
        '',
        windows.map(name => `\`${ name }\``).join(', '),
        '',
        `### Parts a theme can replace (${ parts.length })`,
        '',
        parts.map(name => `\`${ name }\``).join(', '),
        '',
        `### Named places (${ places.length })`,
        '',
        places.map(name => `\`${ name }\``).join(', ')
    ].join('\n');
};

const checkContractPage = isWrite =>
{
    const file = join(docs, 'contract.md');
    const text = read(file);
    const start = '<!-- contract:start -->';
    const end = '<!-- contract:end -->';
    const updated = `${ text.slice(0, text.indexOf(start) + start.length) }\n${ contractSection() }\n${ text.slice(text.indexOf(end)) }`;

    if(!text.includes(start) || !text.includes(end)) problems.push('contract.md: the markers of the contract section are missing');
    else if(isWrite) writeFileSync(file, updated);
    else if(updated !== text) problems.push('contract.md differs from the contract of the SDK. Run node scripts/check-plugin-docs.mjs --write');
};

const checkNames = () =>
{
    const exports = read(join(sdk, 'index.js'));
    const partList = [ ...exports.matchAll(/^export const (\w+) = \/\* @__PURE__ \*\/ pick\(/gm) ].map(match => match[1]);
    const partsPage = read(join(docs, 'interface-parts.md'));
    const types = read(join(sdk, 'index.d.ts'));
    const api = /export interface VoltPluginApi \{([\s\S]*?)\n\}/.exec(types)[1];
    const members = [ ...api.matchAll(/^\s+(?:readonly )?(\w+)[(:<]/gm) ].map(match => match[1]);
    const allPages = pages.map(page => read(join(docs, page))).join('\n');

    if(partList.length < 20) problems.push('the public parts of packages/plugin-sdk/index.js could not be read');

    for(const name of partList) if(!partsPage.includes(`\`${ name }\``)) problems.push(`interface-parts.md does not name the public part ${ name }`);
    for(const member of members) if(!allPages.includes(`volt.${ member }`)) problems.push(`no page names volt.${ member }`);
};

const buildSamples = async () =>
{
    try
    {
        execFileSync(join(voltRoot, 'node_modules/.bin/tsgo'), [ '-p', join(samples, 'tsconfig.json') ], { stdio: 'inherit' });
    }
    catch
    {
        problems.push('the samples do not type-check');
    }

    const out = mkdtempSync(join(tmpdir(), 'volt-docs-'));

    for(const name of readdirSync(samples))
    {
        const root = join(samples, name);

        try
        {
            // A sample client part with a server part keeps the messages.json of its server part in server-part/.
            const serverPart = existsSync(join(root, 'server-part/messages.json')) ? join(root, 'server-part/messages.json') : undefined;

            if(serverPart) syncMessages(root, serverPart, readJson(join(root, 'plugin.json')).id, false);

            if(existsSync(join(root, 'plugin.json'))) await build(definePluginConfig({ root, outDir: join(out, name), serverPart }));
            else if(existsSync(join(root, 'theme.json'))) await build(defineThemeConfig({ root, outDir: join(out, name) }));
            else if(name === 'config') readdirSync(root).forEach(file => readJson(join(root, file)));
        }
        catch(error)
        {
            problems.push(`the sample ${ name } does not build: ${ error.message }`);
        }
    }

    rmSync(out, { recursive: true, force: true });
};

execFileSync(process.execPath, [ join(sdk, 'scripts/generate-standins.mjs') ], { stdio: 'ignore' });

for(const page of pages)
{
    const text = read(join(docs, page));

    checkCodeBlocks(page, text);
    checkText(page, text);
}

checkContractPage(process.argv.includes('--write'));
checkNames();
await buildSamples();

if(problems.length)
{
    console.error(`The plugin pages have problems:\n- ${ problems.join('\n- ') }`);
    process.exit(1);
}

console.log(`The plugin pages are up to date: ${ pages.length } pages, every sample builds.`);
