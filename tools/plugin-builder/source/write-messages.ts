import type { ContractType, Field, MessageContract } from './message-contract.ts';

const NUMBER = { type: 'number', guard: 'isNumber' };
const TEXT = { type: 'string', guard: 'isText' };

const SCALARS = new Map([
  ['bool', { type: 'boolean', guard: 'isTrueOrFalse' }],
  ['int', NUMBER],
  ['long', NUMBER],
  ['double', NUMBER],
  ['PlayerId', NUMBER],
  ['RoomId', NUMBER],
  ['FurniId', NUMBER],
  ['AvatarId', NUMBER],
  ['string', TEXT],
  ['DateTime', TEXT],
]);

const LIST_SUFFIX = '[]';
const NULLABLE_SUFFIX = '?';

const writeType = (type: string): string => {
  if (type.endsWith(LIST_SUFFIX)) return `readonly (${writeType(type.slice(0, -LIST_SUFFIX.length))})[]`;
  if (type.endsWith(NULLABLE_SUFFIX)) return `${writeType(type.slice(0, -NULLABLE_SUFFIX.length))} | null`;
  return SCALARS.get(type)?.type ?? type;
};

const writeGuard = (type: string): string => {
  if (type.endsWith(LIST_SUFFIX)) return `isListOf(${writeGuard(type.slice(0, -LIST_SUFFIX.length))})`;
  if (type.endsWith(NULLABLE_SUFFIX)) return `isNothingOr(${writeGuard(type.slice(0, -NULLABLE_SUFFIX.length))})`;
  return SCALARS.get(type)?.guard ?? `is${type}`;
};

const writeField = ({ name, optional, type }: Field): string =>
  `readonly ${name}${optional ? '?' : ''}: ${writeType(type)};`;

const writeTypeDeclaration = (name: string, contractType: ContractType): string =>
  contractType.kind === 'enum'
    ? `export type ${name} = ${contractType.members.map((member) => `'${member}'`).join(' | ')};`
    : `export interface ${name} { ${contractType.fields.map(writeField).join('\n')} }`;

const writeGuardDeclaration = (name: string, contractType: ContractType): string =>
  contractType.kind === 'enum'
    ? `const is${name} = isOneOf(${contractType.members.map((member) => `'${member}'`).join(', ')});`
    : `const is${name} = isRecordOf<${name}>({ ${contractType.fields
        .map(({ name: field, optional, type }) => {
          const guard = writeGuard(type);
          return `${field}: ${optional ? `isMissingOr(${guard})` : guard}`;
        })
        .join(', ')} });`;

const pascalize = (messageName: string): string =>
  messageName
    .slice(messageName.indexOf('.') + 1)
    .split(/[._-]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');

const lowerFirst = (name: string): string => name.charAt(0).toLowerCase() + name.slice(1);

const hasFields = (contractType: ContractType | undefined): boolean =>
  contractType?.kind === 'record' && contractType.fields.length > 0;

const collectReceivedTypes = ({ requests, toClient, types }: MessageContract): readonly [string, ContractType][] => {
  const receivedTypes = new Map<string, ContractType>();
  const collect = (typeName: string): void => {
    const name = typeName.replace(/[[\]?]+$/, '');
    const contractType = types[name];
    if (!contractType || receivedTypes.has(name)) return;
    if (contractType.kind === 'record') for (const { type } of contractType.fields) collect(type);
    receivedTypes.set(name, contractType);
  };
  for (const { type } of toClient) collect(type);
  for (const { answer } of requests) collect(answer);
  return [...receivedTypes];
};

const writeSenders = ({ fromClient, requests, types }: MessageContract): readonly string[] => {
  const writeInputs = (type: string): readonly [string, string] =>
    hasFields(types[type]) ? [`content: ${type}`, 'content'] : ['', 'content: {}'];
  return [
    ...fromClient.map(({ name, type }) => {
      const [input, content] = writeInputs(type);
      return `export const tell${pascalize(name)} = (${input}): ClientMessage => ({ name: '${name}', ${content} });`;
    }),
    ...requests.map(({ answer, name, type }) => {
      const [input, content] = writeInputs(type);
      return `export const ask${pascalize(name)} = (${input}): ServerQuestion<${answer}> => ({ name: '${name}', ${content}, isAnswer: is${answer} });`;
    }),
  ];
};

const IMPORTED_NAMES = [
  'type ClientMessage',
  'type ServerMessage',
  'type ServerQuestion',
  'isListOf',
  'isMissingOr',
  'isNothingOr',
  'isNumber',
  'isOneOf',
  'isRecordOf',
  'isText',
  'isTrueOrFalse',
];

const writeImports = (code: string): string => {
  const usedNames = IMPORTED_NAMES.filter((name) => new RegExp(`\\b${name.replace('type ', '')}\\b`).test(code));
  return `import { ${usedNames.join(', ')} } from '@volt/plugin-api';`;
};

export const writeMessages = (contract: MessageContract): string => {
  const code = [
    ...Object.entries(contract.types)
      .filter(([, contractType]) => contractType.kind === 'enum' || hasFields(contractType))
      .map(([name, contractType]) => writeTypeDeclaration(name, contractType)),
    ...collectReceivedTypes(contract).map(([name, contractType]) => writeGuardDeclaration(name, contractType)),
    ...contract.toClient.map(
      ({ name, type }) =>
        `export const ${lowerFirst(pascalize(name))}Message: ServerMessage<${type}> = { name: '${name}', isContent: is${type} };`,
    ),
    ...writeSenders(contract),
  ].join('\n\n');
  return `${writeImports(code)}\n\n${code}`;
};
