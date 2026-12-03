// Reads the messages.json that the build of a server part writes, and makes the TypeScript of src/messages.gen.ts from it.
// The format is described in the PlusEMU docs (docs/plugins/authors/client-messages.md).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export const MESSAGES_FORMAT = 1;
export const GENERATED_FILE = 'src/messages.gen.ts';

const SIMPLE_TYPES = { bool: 'boolean', int: 'number', long: 'number', double: 'number', string: 'string', DateTime: 'string', PlayerId: 'number', RoomId: 'number', FurniId: 'number', AvatarId: 'number' };
const TYPE_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** `kudos_state` of `starter.kudos_state` becomes `kudosState`. */
export const messageKey = (pluginId, name) => name.slice(pluginId.length + 1).split(/[._-]+/).filter(Boolean)
    .map((word, index) => index ? word[0].toUpperCase() + word.slice(1) : word[0].toLowerCase() + word.slice(1)).join('');

/** Reads and checks messages.json. Throws a text that names the file and the problem. */
export const readMessages = (file, pluginId) =>
{
    const where = relative(process.cwd(), file) || file;

    if(!existsSync(file)) throw new Error(`${ where } does not exist. Build the server part first: it writes messages.json.`);

    const contract = JSON.parse(readFileSync(file, 'utf8'));

    if(contract.format !== MESSAGES_FORMAT) throw new Error(`${ where } has format ${ contract.format }, and this SDK reads format ${ MESSAGES_FORMAT }. Update volt-plugin-sdk.`);
    if(contract.plugin !== pluginId) throw new Error(`${ where } is for the plugin "${ contract.plugin }", and plugin.json has the id "${ pluginId }". Both parts use the same id.`);
    if(!Number.isInteger(contract.messages) || contract.messages < 1) throw new Error(`${ where } has no messages number. Add "messages": 1 to the plugin.json of the server part.`);

    for(const list of [ 'toClient', 'fromClient', 'requests' ]) if(!Array.isArray(contract[list])) throw new Error(`${ where } has no list "${ list }"`);

    return contract;
};

/** The TypeScript of src/messages.gen.ts. Two runs on the same contract give the same text. */
export const generateMessages = (contract, sourceLabel) =>
{
    const types = contract.types ?? {};
    const problems = [];

    const typeText = text =>
    {
        const base = /^[^?[\]]+/.exec(text)?.[0] ?? '';
        let result = SIMPLE_TYPES[base] ?? (Object.hasOwn(types, base) && TYPE_NAME.test(base) ? base : null);

        if(!result)
        {
            problems.push(`the type "${ text }" is not known`);
            return 'unknown';
        }

        for(const suffix of text.slice(base.length).match(/\?|\[\]/g) ?? [])
            result = suffix === '?' ? `${ result } | null` : `readonly ${ result.includes(' ') ? `(${ result })` : result }[]`;

        return result;
    };

    const declarations = Object.keys(types).sort().map(name =>
    {
        const type = types[name];

        if(type.kind === 'enum') return `export type ${ name } = ${ type.members.map(member => `'${ member }'`).join(' | ') || 'never' };`;
        if(type.kind !== 'record') problems.push(`the type ${ name } has the unknown kind "${ type.kind }"`);

        const fields = (type.fields ?? []).map(field => `    readonly ${ field.name }${ field.optional ? '?' : '' }: ${ typeText(field.type) };`);

        return fields.length ? `export interface ${ name } {\n${ fields.join('\n') }\n}` : `export interface ${ name } {}`;
    });

    const keys = new Map();
    const entry = (message, call) =>
    {
        if(!message.name?.startsWith(`${ contract.plugin }.`)) problems.push(`the message "${ message.name }" does not start with "${ contract.plugin }."`);

        const key = messageKey(contract.plugin, message.name ?? '');

        if(keys.has(key)) problems.push(`"${ message.name }" and "${ keys.get(key) }" both become messages.${ key }; rename one`);

        keys.set(key, message.name);

        return `    ${ key }: ${ call }('${ message.name }')`;
    };

    const entries = [
        ...contract.toClient.map(message => entry(message, `toClient<${ typeText(message.type) }>`)),
        ...contract.fromClient.map(message => entry(message, `fromClient<${ typeText(message.type) }>`)),
        ...contract.requests.map(message => entry(message, `request<${ typeText(message.type) }, ${ typeText(message.answer) }>`))
    ];
    const calls = [ 'defineMessages', ...[ [ 'fromClient', contract.fromClient ], [ 'request', contract.requests ], [ 'toClient', contract.toClient ] ].filter(([ , list ]) => list.length).map(([ name ]) => name) ];

    if(problems.length) throw new Error(`${ sourceLabel }: ${ problems.join('; ') }`);

    return [
        `// Generated from ${ sourceLabel } by volt-plugin-sdk. Do not edit: build the server part, then this part.`,
        `import { ${ calls.join(', ') } } from 'volt-plugin-sdk';`,
        '',
        ...declarations.flatMap(text => [ text, '' ]),
        'export const messages = defineMessages({',
        entries.join(',\n'),
        '});',
        ''
    ].join('\n');
};

/**
 * Writes src/messages.gen.ts when it differs from the contract. Gives the contract, and whether the file changed.
 * With `write` false it throws when the file is out of date.
 */
export const syncMessages = (root, serverPartFile, pluginId, write = true) =>
{
    const contract = readMessages(serverPartFile, pluginId);
    const text = generateMessages(contract, relative(root, serverPartFile).replaceAll('\\', '/'));
    const target = join(root, GENERATED_FILE);
    const isCurrent = existsSync(target) && readFileSync(target, 'utf8') === text;

    if(!isCurrent && !write) throw new Error(`${ GENERATED_FILE } is out of date with ${ relative(root, serverPartFile) }. Run npm run build.`);
    if(!isCurrent) writeFileSync(target, text);

    return { contract, changed: !isCurrent };
};
