import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { readPluginFolders } from './plugin-folder.ts';
import { writeMessages } from './write-messages.ts';

const isCheckOnly = process.argv.includes('--check');

for (const { contract, path: folder } of readPluginFolders()) {
  if (!contract) continue;
  const path = `${folder}/source/generated/messages.ts`;
  const formattedContent = execFileSync('node_modules/.bin/biome', ['format', `--stdin-file-path=${path}`], {
    encoding: 'utf8',
    input: writeMessages(contract),
  });
  if (!isCheckOnly) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, formattedContent);
  } else if (!existsSync(path) || readFileSync(path, 'utf8') !== formattedContent) {
    console.error(`${path} does not match messages.json. Run pnpm generate:messages.`);
    process.exitCode = 1;
  }
}
