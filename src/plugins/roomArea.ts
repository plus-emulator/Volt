import { GetRoomEngine, RoomAreaSelectionManager } from '@volt/renderer';
import type { RoomArea } from '../../packages/plugin-sdk';

const isTyping = (target: EventTarget | null) =>
    target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/**
 * Shift and a drag on the floor select an area of tiles, with the area tool of Wired. The tool is on only while Shift is down
 * or a drag runs: while it is on, furni are see-through and a click on the floor does not walk.
 */
export const watchRoomArea = (onArea: (area: RoomArea) => void): (() => void) => {
    const manager = GetRoomEngine().areaSelectionManager;
    let isOwner = false;

    const stop = () => {
        if (isOwner && manager.areaSelectionState !== RoomAreaSelectionManager.NOT_ACTIVE) manager.deactivate();

        isOwner = false;
    };

    const finish = (x: number, y: number, width: number, length: number) => {
        if (width <= 0 || length <= 0) return;

        stop();
        onArea({ x, y, width, length });
    };

    const onKey = (event: KeyboardEvent) => {
        if (event.key !== 'Shift') return;

        if (event.type === 'keyup') {
            if (manager.areaSelectionState !== RoomAreaSelectionManager.SELECTING) stop();
            return;
        }

        if (!isTyping(event.target) && manager.areaSelectionState === RoomAreaSelectionManager.NOT_ACTIVE)
            isOwner = manager.activate(finish, RoomAreaSelectionManager.HIGHLIGHT_BRIGHTEN);
    };

    const onBlur = () => {
        if (manager.areaSelectionState !== RoomAreaSelectionManager.SELECTING) stop();
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', onBlur);

    return () => {
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
        window.removeEventListener('blur', onBlur);
        stop();
    };
};
