import { ExtendedSprite, type GetRenderer, type IRoomRenderingCanvas, RoomPlaneDisplay } from '@volt/renderer';
import { Container, Graphics, RendererType, Sprite, type Texture, type TextureSource } from 'pixi.js';

type Canvas = IRoomRenderingCanvas;

// Check Pixi's pending work without walking the sprite list on each tick.
// Unknown renderer versions and nested render groups stay on continuous rendering.
function pending(stage: Container) {
    const group = stage.renderGroup;
    const callbacks = (group as unknown as { _onRenderContainers?: unknown[] })?._onRenderContainers;
    if (
        !group ||
        typeof stage._didContainerChangeTick !== 'number' ||
        group.structureDidChange !== false ||
        callbacks?.length !== 0 ||
        group.renderGroupChildren?.length !== 0 ||
        group.childrenRenderablesToUpdate?.index !== 0 ||
        !group.childrenToUpdate
    )
        return true;
    for (const depth in group.childrenToUpdate) {
        if (group.childrenToUpdate[depth].index !== 0) return true;
    }
    return false;
}

// Run once on entry to idle. A texture upload can change pixels without
// changing any sprite transform, including on shared furniture atlases.
function watchRoom(canvas: Canvas, invalidate: () => void) {
    const textures = new Set<Texture>();
    const sources = new Set<TextureSource>();
    function collect(node: Container): boolean {
        if (node.filters?.length || node.onRender || node.destroyed) return false;
        if (node instanceof RoomPlaneDisplay) {
            const data = node.data;
            if (!data) return false;
            if (data.tileTexture) textures.add(data.tileTexture);
            for (const patch of data.patches) if (patch.texture) textures.add(patch.texture);
        } else if (node instanceof Sprite && (node.constructor === Sprite || node.constructor === ExtendedSprite)) {
            textures.add(node.texture);
        } else if (node.constructor === Container) {
            if (node !== canvas.master && node !== canvas.display && node.children.length) return false;
        } else if (node.parent !== canvas.master || !(node instanceof Graphics)) return false;
        return node.children.every(collect);
    }
    if (!collect(canvas.master)) return null;
    for (const texture of textures) {
        if (!texture || texture.destroyed || !texture.source || texture.source.destroyed || !['image', 'buffer'].includes(texture.source.uploadMethodId))
            return null;
        sources.add(texture.source);
    }
    const events = ['update', 'change', 'resize', 'styleChange', 'unload', 'destroy', 'updateMipmaps'] as const;
    for (const texture of textures) texture.on('update', invalidate).on('destroy', invalidate);
    for (const source of sources) for (const event of events) source.on(event, invalidate);
    return () => {
        for (const texture of textures) texture.off('update', invalidate).off('destroy', invalidate);
        for (const source of sources) for (const event of events) source.off(event, invalidate);
    };
}

export function createStageRedraw(renderer: ReturnType<typeof GetRenderer>, stage: Container, current: () => Canvas | null) {
    const draw = () => renderer.render(stage);
    if (renderer.type !== RendererType.WEBGL) return draw;

    let last: Canvas | null = null;
    let offsetX = 0,
        offsetY = 0,
        scale = 0,
        geometryVersion = -1,
        flipped = false;
    let rootVersion = -1;
    let dirty = true;
    let quiet = 0;
    let unwatch: (() => void) | null = null;
    const invalidate = () => {
        dirty = true;
    };
    const view = renderer.canvas;
    const listeners = {
        postrender({ container }: { container: Container }) {
            if (container !== stage) invalidate();
        },
        destroy() {
            unwatch?.();
            renderer.off('resize', invalidate);
            view.removeEventListener('webglcontextlost', invalidate);
            view.removeEventListener('webglcontextrestored', invalidate);
            document.removeEventListener('visibilitychange', invalidate);
            window.removeEventListener('pageshow', invalidate);
        }
    };
    renderer.runners.postrender.add(listeners);
    renderer.runners.destroy.add(listeners);
    renderer.on('resize', invalidate);
    view.addEventListener('webglcontextlost', invalidate);
    view.addEventListener('webglcontextrestored', invalidate);
    document.addEventListener('visibilitychange', invalidate);
    window.addEventListener('pageshow', invalidate);

    return () => {
        const canvas = current();
        if (
            dirty ||
            !canvas ||
            canvas !== last ||
            canvas.canvasUpdated ||
            canvas.screenOffsetX !== offsetX ||
            canvas.screenOffsetY !== offsetY ||
            canvas.scale !== scale ||
            canvas.isFlipped !== flipped ||
            canvas.geometry?.updateId !== geometryVersion ||
            stage.children.length !== 1 ||
            stage.children[0] !== canvas.master ||
            stage.filters?.length ||
            stage._didContainerChangeTick !== rootVersion ||
            pending(stage)
        ) {
            quiet = 0;
            unwatch?.();
            unwatch = null;
        } else if (++quiet === 3) {
            unwatch = watchRoom(canvas, invalidate);
        }
        if (unwatch && !dirty) return;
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
        draw();
    };
}
