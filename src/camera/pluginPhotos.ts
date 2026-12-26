import type { PhotoDrawing, PluginManifest } from '../../packages/plugin-sdk';
import { fetchJson, folderFileUrl, isValidId, versionedUrl, withTimeLimit } from '../plugins/loading';
import { frozenCopy, SHARED_MODULES_GLOBAL } from '../plugins/sharedGlobal';

/** What a plugin draws in the photo, with the answer of its server part. */
export interface CameraPlugin
{
    id: string;
    data: object;
}

const LOAD_LIMIT_MS = 3000;
const DRAW_LIMIT_MS = 2000;

let shared: Promise<void> = null;

/** A photo file gets the Renderer and its drawing library. The interface parts and the shared code of Volt need the client. */
const shareDrawingModules = () => shared ??= Promise.all([ import('volt-open-access:@volt/renderer'), import('volt-open-access:pixi.js') ]).then(([ renderer, pixi ]) =>
{
    Object.defineProperty(globalThis, SHARED_MODULES_GLOBAL, { value: Object.freeze({ '@volt/renderer': frozenCopy(renderer), 'pixi.js': frozenCopy(pixi) }) });
});

async function loadDrawing(id: string): Promise<PhotoDrawing>
{
    const baseUrl = new URL(`plugins/${ id }/`, document.baseURI).href;
    const manifest: PluginManifest = await fetchJson(new URL('plugin.json', baseUrl).href, AbortSignal.timeout(LOAD_LIMIT_MS));

    if(manifest.photo === undefined) return null;

    await shareDrawingModules();

    const module = await import(/* @vite-ignore */ versionedUrl(folderFileUrl(manifest.photo, baseUrl, 'the photo file'), manifest.version));

    if(typeof module.default !== 'function') throw new Error('the photo file has no default export with a function');

    return module.default;
}

declare global
{
    interface Window
    {
        /** Tells the camera service that the room is complete, so a failed request of a plugin does not fail the photo. */
        cameraDrawing?: () => Promise<void>;
    }
}

/**
 * Lets the plugins draw in the room of the photo. The scene has only the plugins that the hotel enabled. It gives the function that takes their drawings away again.
 * A plugin that fails is left out, and the photo goes on.
 */
export async function drawPlugins(roomId: number, plugins: CameraPlugin[]): Promise<() => void>
{
    const removers: (() => void)[] = [];
    let over = false;
    const attempt = async (id: string, step: () => unknown) =>
    {
        try
        {
            return await step();
        }
        catch(error)
        {
            console.error(`[plugins] ${ id } could not draw in the photo: ${ error?.message ?? error }`);
        }
    };
    if(plugins.length) await window.cameraDrawing?.();

    const drawings = await Promise.all(plugins
        .filter(({ id }) => isValidId(id))
        .map(async ({ id, data }) => ({ id, data, draw: await attempt(id, () => withTimeLimit(loadDrawing(id), LOAD_LIMIT_MS, 'its photo file did not load in time')) as PhotoDrawing })));

    // The drawings start in one order and share one time limit, so slow plugins do not add up.
    await Promise.all(drawings.filter(({ draw }) => draw).map(({ id, data, draw }, index) => attempt(id, () =>
    {
        const drawn = Promise.resolve(draw({ roomId, data })).then(remove =>
        {
            if(typeof remove !== 'function') return;

            const takeAway = () => void attempt(id, remove);

            // A drawing that is ready after the photo must not stay for the next one.
            if(over) takeAway();
            else removers[index] = takeAway;
        });

        return withTimeLimit(drawn, DRAW_LIMIT_MS, 'it took too long');
    })));

    return () =>
    {
        over = true;
        removers.reverse().forEach(remove => remove());
    };
}
