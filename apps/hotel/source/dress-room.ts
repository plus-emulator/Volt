import type { WiredRoom } from '@volt/world';
import type { RoomCanvas } from './room-canvas.ts';

interface Source {
  readonly subscribe: (listener: () => void) => () => void;
}

const onFirstChange = (source: Source, open: () => Promise<void>): void => {
  const stopWaiting = source.subscribe(() => {
    stopWaiting();
    void open();
  });
};

export const dressRoom = (roomCanvas: RoomCanvas, { cinematic, disguises }: WiredRoom): void => {
  onFirstChange(disguises, async () => {
    const { disguiseHolders } = await import('./wired-view.ts');
    disguiseHolders(roomCanvas, disguises);
  });
  onFirstChange(cinematic, async () => {
    const { directRoom } = await import('./wired-view.ts');
    directRoom(roomCanvas, cinematic);
  });
};
