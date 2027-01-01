import type { Player, Room, WiredRoom } from '@volt/world';
import { openRareMarksWhenNeeded } from './open-rare-marks.ts';
import type { RoomArt } from './room-art.ts';
import type { RoomCanvas } from './room-canvas.ts';

interface Source {
  readonly subscribe: (listener: () => void) => () => void;
}

interface DressSources {
  readonly art: RoomArt;
  readonly player: Player;
  readonly room: Room;
  readonly wiredRoom: WiredRoom;
}

const onFirstChange = (source: Source, open: () => Promise<void>): void => {
  const stopWaiting = source.subscribe(() => {
    stopWaiting();
    void open();
  });
};

export const dressRoom = (roomCanvas: RoomCanvas, { art, player, room, wiredRoom }: DressSources): void => {
  const { cinematic, disguises } = wiredRoom;
  openRareMarksWhenNeeded({ scene: roomCanvas.scene, room, player, loadRareMarks: art.loadRareMarks });
  onFirstChange(roomCanvas.scene.highlights, async () => {
    const { highlightHolders } = await import('./wired-view.ts');
    highlightHolders(roomCanvas);
  });
  onFirstChange(disguises, async () => {
    const { disguiseHolders } = await import('./wired-view.ts');
    disguiseHolders(roomCanvas, disguises);
  });
  onFirstChange(cinematic, async () => {
    const { directRoom } = await import('./wired-view.ts');
    directRoom(roomCanvas, cinematic);
  });
};
