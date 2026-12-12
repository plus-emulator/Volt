import { Container, RendererType, Sprite, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createStageRedraw } from './StageRedraw';

vi.mock('pixi.js', () => {
    class Container {
        children: Container[] = [];
        _didContainerChangeTick = 0;
        addChild(...items: Container[]) {
            this.children.push(...items);
            return items[0];
        }
    }
    class Sprite extends Container {
        constructor(public texture: unknown) {
            super();
        }
    }
    class Events {
        listeners = new Map<string, Set<() => void>>();
        on(event: string, fn: () => void) {
            if (!this.listeners.has(event)) this.listeners.set(event, new Set());
            this.listeners.get(event)!.add(fn);
            return this;
        }
        off(event: string, fn: () => void) {
            this.listeners.get(event)?.delete(fn);
            return this;
        }
        listenerCount(event: string) {
            return this.listeners.get(event)?.size ?? 0;
        }
        update() {
            this.listeners.get('update')?.forEach((fn) => fn());
        }
    }
    const source = Object.assign(new Events(), { uploadMethodId: 'image' });
    return { Container, Sprite, Graphics: class {}, RendererType: { WEBGL: 1 }, Texture: { WHITE: Object.assign(new Events(), { source }) } };
});

vi.mock('@volt/renderer', () => ({ ExtendedSprite: class {}, RoomPlaneDisplay: class {} }));

it('only skips a settled room and releases shared texture watches on invalidation or teardown', () => {
    const stage = new Container();
    const master = stage.addChild(new Container());
    const display = master.addChild(new Container());
    const texture = Texture.WHITE;
    display.addChild(new Sprite(texture), new Sprite(texture));
    const canvas = { master, display, canvasUpdated: false, scale: 1, screenOffsetX: 0, screenOffsetY: 0, isFlipped: false, geometry: { updateId: 1 } };
    const group = {
        structureDidChange: false,
        _onRenderContainers: [] as Container[],
        renderGroupChildren: [],
        childrenRenderablesToUpdate: { index: 0 },
        childrenToUpdate: { 1: { index: 0 } }
    };
    Object.defineProperty(stage, 'renderGroup', { value: group });
    const render = vi.fn();
    let destroy: () => void;
    const renderer = {
        type: RendererType.WEBGL,
        canvas: document.createElement('canvas'),
        render,
        on: vi.fn(),
        off: vi.fn(),
        runners: {
            postrender: { add: vi.fn() },
            destroy: {
                add: (handler: { destroy(): void }) => {
                    destroy = handler.destroy;
                }
            }
        }
    };
    const tick = createStageRedraw(
        renderer as unknown as Parameters<typeof createStageRedraw>[0],
        stage,
        () => canvas as ReturnType<Parameters<typeof createStageRedraw>[2]>
    );
    const before = texture.source.listenerCount('update');
    const settle = () => {
        for (let i = 0; i < 5; ++i) tick();
        render.mockClear();
        tick();
        expect(render).not.toHaveBeenCalled();
        expect(texture.source.listenerCount('update')).toBe(before + 1);
    };
    try {
        for (const change of [
            () => texture.source.update(),
            () => canvas.screenOffsetX++,
            () => canvas.scale++,
            () => canvas.geometry.updateId++,
            () => document.dispatchEvent(new Event('visibilitychange')),
            () => renderer.canvas.dispatchEvent(new Event('webglcontextrestored')),
            () => group.childrenToUpdate[1].index++
        ]) {
            settle();
            change();
            tick();
            expect(render).toHaveBeenCalledTimes(1);
            expect(texture.source.listenerCount('update')).toBe(before);
        }
        group.childrenToUpdate[1].index = 0;
        group._onRenderContainers.push(display);
        render.mockClear();
        for (let i = 0; i < 6; ++i) tick();
        expect(render).toHaveBeenCalledTimes(6);
        group._onRenderContainers.length = 0;
        settle();
    } finally {
        destroy!();
    }
    expect(texture.source.listenerCount('update')).toBe(before);
});
