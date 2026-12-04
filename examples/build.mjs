// Builds every example plugin and theme with the settings of the templates. It is the check of each release:
// it fails when one example does not type-check or build, or when the plugin `extras` misses an extension point.
// Plugins go to <out>/plugins/<id>/, themes to <out>/themes/<id>/. A theme without code (no src/) is copied: theme.json and public/.
// Usage: node examples/build.mjs [out-folder]   (default: examples/dist)
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { definePluginConfig, defineThemeConfig } from '../packages/plugin-sdk/vite.mjs';

const examples = import.meta.dirname;
const voltRoot = resolve(examples, '..');
const out = resolve(process.argv[2] ?? join(examples, 'dist'));
const failures = [];

const folders = (kind, manifest) => readdirSync(join(examples, kind)).filter(name => existsSync(join(examples, kind, name, manifest)));
const sourceOf = folder => readdirSync(folder, { recursive: true }).filter(file => /\.tsx?$/.test(file)).map(file => readFileSync(join(folder, file), 'utf8')).join('\n');

/** The members of the plugin API and the names of its menus, events, hooks and screen places, read from the SDK types. */
const extensionPoints = () =>
{
    const types = readFileSync(join(voltRoot, 'packages/plugin-sdk/index.d.ts'), 'utf8');
    const api = /export interface VoltPluginApi \{([\s\S]*?)\n\}/.exec(types)[1];
    const members = [ ...api.matchAll(/^\s+(?:readonly )?(\w+)[(:<]/gm) ].map(match => match[1]);
    const keys = name => [ ...new RegExp(`export interface ${ name } \\{([\\s\\S]*?)\\n\\}`).exec(types)[1].matchAll(/^\s+'?([\w.-]+)'?:/gm) ].map(match => match[1]);
    // `furni` is the deprecated name of `furni-infostand`, so the example uses the new name only.
    const menus = keys('MenuTargets').filter(name => name !== 'furni');

    return { members, names: [ ...menus, ...keys('ScreenPlaceProps'), ...keys('PluginEventValues'), ...keys('PluginHookValues') ] };
};

/** A copy of the messages.json that the build of the server part writes. */
const serverPartOf = id => join(examples, 'plugins', id, 'server-part/messages.json');

const checkExtensionPoints = () =>
{
    const { members, names } = extensionPoints();
    const extras = sourceOf(join(examples, 'plugins/extras/src'));
    const withServerPart = folders('plugins', 'plugin.json').filter(id => existsSync(serverPartOf(id)) || JSON.parse(readFileSync(join(examples, 'plugins', id, 'plugin.json'), 'utf8')).messages !== undefined);
    const missing = [
        ...members.filter(member => member !== 'messages' && !extras.includes(`volt.${ member }`)).map(member => `volt.${ member }`),
        ...names.filter(name => !extras.includes(`'${ name }'`))
    ];

    if(missing.length) failures.push(`extras does not use ${ missing.join(', ') }`);
    if(!withServerPart.some(id => sourceOf(join(examples, 'plugins', id, 'src')).includes('volt.messages.request'))) failures.push('no example plugin with a server part uses volt.messages');
};

execFileSync(process.execPath, [ join(voltRoot, 'packages/plugin-sdk/scripts/build.mjs') ], { stdio: 'inherit' });
checkExtensionPoints();

for(const id of folders('plugins', 'plugin.json'))
{
    try
    {
        const serverPart = existsSync(serverPartOf(id)) ? serverPartOf(id) : undefined;

        await build(definePluginConfig({ root: join(examples, 'plugins', id), outDir: join(out, 'plugins', id), serverPart }));
        console.log(`Built the plugin ${ id }`);
    }
    catch(error)
    {
        failures.push(`the plugin ${ id }: ${ error.message }`);
    }
}

for(const id of folders('themes', 'theme.json'))
{
    const root = join(examples, 'themes', id);
    const target = join(out, 'themes', id);

    try
    {
        if(existsSync(join(root, 'src'))) await build(defineThemeConfig({ root, outDir: target }));
        else
        {
            rmSync(target, { recursive: true, force: true });
            mkdirSync(target, { recursive: true });
            cpSync(join(root, 'theme.json'), join(target, 'theme.json'));

            if(existsSync(join(root, 'public'))) cpSync(join(root, 'public'), target, { recursive: true });
        }

        console.log(`Built the theme ${ id }`);
    }
    catch(error)
    {
        failures.push(`the theme ${ id }: ${ error.message }`);
    }
}

if(failures.length)
{
    console.error(`\nThe examples failed:\n- ${ failures.join('\n- ') }`);
    process.exit(1);
}

console.log(`\nAll examples built into ${ out }.`);
