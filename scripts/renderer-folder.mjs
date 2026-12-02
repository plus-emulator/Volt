// The folder of Volt-Renderer next to Volt. Checkouts made before a repository rename keep their old folder name,
// and Linux is case sensitive, so every earlier name stays in the list. The last one is the legacy folder.
import { existsSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';

export const RENDERER_FOLDERS = [ 'Volt-Renderer', 'volt-renderer', 'Octane-Renderer', 'octane-renderer', 'renderer' ];

/** The folder of the Renderer next to the Volt folder `voltRoot`, with links resolved. Null when there is none. */
export const findRendererRoot = voltRoot =>
{
    const folder = RENDERER_FOLDERS.map(name => resolve(voltRoot, '..', name)).find(existsSync);

    return folder ? realpathSync(folder) : null;
};
