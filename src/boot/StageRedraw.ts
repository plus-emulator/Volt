import { ExtendedSprite, GetAvatarRenderManager, type GetRenderer, type IRoomRenderingCanvas, RoomPlaneDisplay } from '@volt/renderer';
import { Container, Graphics, RendererType, type RenderGroup, Sprite, Texture, TextureSource, type Ticker } from 'pixi.js';
import { GetRoomCanvas } from '../api/room/GetRoomCanvas';
import { WIDE_GAMUT_SCREEN } from '../api/utils/AirScreenColours';

type Renderer = ReturnType<typeof GetRenderer>;

const SETTLE_TICKS = 3;
// Pixi frees textures and draw data that no render used for 60 seconds.
const KEEP_ALIVE_MS = 15000;
const SOURCE_EVENTS = ['update', 'change', 'resize', 'styleChange', 'unload', 'destroy', 'updateMipmaps'] as const;

// Reads Pixi's own update queues, so no sprite is walked on a tick.
// Missing fields (another Pixi version) count as pending, which keeps continuous rendering.
function pending(group: RenderGroup | undefined): boolean {
    const callbacks = (group as unknown as { _onRenderContainers?: unknown[] } | undefined)?._onRenderContainers;
    if (
        !group ||
        group.structureDidChange !== false ||
        callbacks?.length !== 0 ||
        group.childrenRenderablesToUpdate?.index !== 0 ||
        !group.childrenToUpdate ||
        !group.renderGroupChildren
    )
        return true;
    for (const depth in group.childrenToUpdate) {
        if (group.childrenToUpdate[depth].index !== 0) return true;
    }
    return group.renderGroupChildren.some(pending);
}

// Writes into a render texture go through renderer.render or the avatar atlas, and both invalidate.
// Image and buffer sources announce new pixels with events. Any other source is unsupported.
function isWatchable(source: TextureSource) {
    return source.constructor === TextureSource || source.uploadMethodId === 'image' || source.uploadMethodId === 'buffer';
}

function isPlainGraphics(node: Graphics) {
    return node.context.instructions.every((instruction) => instruction.action !== 'texture' && instruction.data.style.texture === Texture.WHITE);
}

function isInside(node: Container, root: Container) {
    for (let current: Container | null = node; current; current = current.parent) if (current === root) return true;
    return false;
}

type RoomWatch = { changed(): boolean; stop(): void };

// Returns null for a room that has something the redraw cannot track, which keeps continuous rendering.
// Pixi tracks every sprite property the room canvas sets. It does not see plane shader data, so planes
// are compared by data version, and texture pixels are watched through texture events.
function watchRoom(canvas: IRoomRenderingCanvas, invalidate: () => void): RoomWatch | null {
    const textures = new Set<Texture>();
    const planes: { display: RoomPlaneDisplay; data: RoomPlaneDisplay['data']; version: number }[] = [];
    function collect(node: Container): boolean {
        if (node.destroyed || node.filters?.length || node.onRender) return false;
        if (node.mask && !(node.mask instanceof Container && isInside(node.mask, canvas.master))) return false;
        if (node.constructor === RoomPlaneDisplay) {
            const display = node as RoomPlaneDisplay;
            const data = display.data;
            if (!data) return false;
            planes.push({ display, data, version: data.version });
            if (data.tileTexture) textures.add(data.tileTexture);
            for (const patch of data.patches) if (patch.texture) textures.add(patch.texture);
        } else if (node.constructor === Sprite || node.constructor === ExtendedSprite) {
            textures.add((node as Sprite).texture);
        } else if (node.constructor === Graphics) {
            if (!isPlainGraphics(node as Graphics)) return false;
        } else if (node.constructor !== Container) return false;
        return node.children.every(collect);
    }
    if (!collect(canvas.master)) return null;
    textures.delete(Texture.EMPTY);
    textures.delete(Texture.WHITE);
    const sources = new Set<TextureSource>();
    for (const texture of textures) {
        if (!texture || texture.destroyed || !texture.source || texture.source.destroyed || !isWatchable(texture.source)) return null;
        sources.add(texture.source);
    }
    for (const texture of textures) texture.on('update', invalidate).on('destroy', invalidate);
    for (const source of sources) for (const event of SOURCE_EVENTS) source.on(event, invalidate);
    return {
        changed: () => planes.some((plane) => plane.display.data !== plane.data || plane.data.version !== plane.version),
        stop() {
            for (const texture of textures) texture.off('update', invalidate).off('destroy', invalidate);
            for (const source of sources) for (const event of SOURCE_EVENTS) source.off(event, invalidate);
        }
    };
}

// Skips WebGL stage draws while the room on screen is settled. Anything it cannot track keeps the old
// draw on every tick. The ticker callback and every listener are removed when the renderer is destroyed.
export function startStageRedraw(ticker: Ticker, renderer: Renderer, stage: Container) {
    if (renderer.type !== RendererType.WEBGL) {
        ticker.add(() => renderer.render(stage));
        return;
    }

    let last: IRoomRenderingCanvas | null = null;
    let offsetX = 0;
    let offsetY = 0;
    let scale = 0;
    let flipped = false;
    let geometryVersion: number | undefined;
    let rootVersion = -1;
    let lastDraw = 0;
    let dirty = true;
    let quiet = 0;
    let watch: RoomWatch | null = null;

    const invalidate = () => {
        dirty = true;
    };
    const stopWatching = () => {
        watch?.stop();
        watch = null;
    };
    const changed = (canvas: IRoomRenderingCanvas | null) =>
        !canvas ||
        canvas !== last ||
        canvas.screenOffsetX !== offsetX ||
        canvas.screenOffsetY !== offsetY ||
        canvas.scale !== scale ||
        canvas.isFlipped !== flipped ||
        canvas.geometry?.updateId !== geometryVersion ||
        stage.children.length !== 1 ||
        stage.children[0] !== canvas.master ||
        !!stage.filters?.length ||
        stage._didContainerChangeTick !== rootVersion ||
        pending(stage.renderGroup);

    const tick = () => {
        const canvas = GetRoomCanvas();
        if (dirty || GetAvatarRenderManager().lastCompositionFlushJobs > 0 || changed(canvas) || watch?.changed()) {
            quiet = 0;
            stopWatching();
        } else if (watch) {
            if (performance.now() - lastDraw < KEEP_ALIVE_MS) return;
        } else if (++quiet === SETTLE_TICKS && canvas) {
            // Watch first, then draw once more: an upload just before the watch still reaches the screen.
            watch = watchRoom(canvas, invalidate);
        }
        dirty = false;
        last = canvas;
        if (canvas) {
            offsetX = canvas.screenOffsetX;
            offsetY = canvas.screenOffsetY;
            scale = canvas.scale;
            flipped = canvas.isFlipped;
            geometryVersion = canvas.geometry?.updateId;
        }
        rootVersion = stage._didContainerChangeTick;
        lastDraw = performance.now();
        renderer.render(stage);
    };

    const view = renderer.canvas;
    const screen = window.matchMedia?.(WIDE_GAMUT_SCREEN);
    const listeners = {
        // Any other render can process the stage's update queues or change a watched render texture.
        // Read before renderStart, where Pixi swaps a screen target for its back buffer.
        prerender({ container, target }: { container: Container; target: unknown }) {
            if (container !== stage || target !== renderer.view.renderTarget) invalidate();
        },
        destroy() {
            ticker.remove(tick);
            stopWatching();
            renderer.off('resize', invalidate);
            view.removeEventListener('webglcontextlost', invalidate);
            view.removeEventListener('webglcontextrestored', invalidate);
            document.removeEventListener('visibilitychange', invalidate);
            window.removeEventListener('pageshow', invalidate);
            screen?.removeEventListener('change', invalidate);
        }
    };
    renderer.runners.prerender.add(listeners);
    renderer.runners.destroy.add(listeners);
    renderer.on('resize', invalidate);
    view.addEventListener('webglcontextlost', invalidate);
    view.addEventListener('webglcontextrestored', invalidate);
    document.addEventListener('visibilitychange', invalidate);
    window.addEventListener('pageshow', invalidate);
    // Changing the drawing buffer colour space (AirScreenColours) clears the drawing buffer.
    screen?.addEventListener('change', invalidate);
    ticker.add(tick);
}
