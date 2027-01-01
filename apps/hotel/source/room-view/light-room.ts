import type { RoomLighting } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { RoomLamps } from '@volt/scene/lamps';

export const lightRoom = (scene: RoomScene): RoomLighting => {
  let lamps: RoomLamps | undefined;
  const loadLamps = async (): Promise<RoomLamps> => {
    const { RoomLamps } = await import('@volt/scene/lamps');
    if (lamps) return lamps;
    lamps = new RoomLamps();
    scene.addLamps(lamps);
    return lamps;
  };
  return {
    showLamps: (settings) => {
      if (settings.lampTypes.size + settings.reversedLampTypes.size === 0) return () => undefined;
      let isWanted = true;
      let turnOff: (() => void) | undefined;
      const turnOn = async (): Promise<void> => {
        const { showLamps } = await loadLamps();
        if (isWanted) turnOff = showLamps(settings);
      };
      void turnOn();
      return () => {
        isWanted = false;
        turnOff?.();
      };
    },
  };
};
