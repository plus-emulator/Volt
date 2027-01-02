import { DarknessDresser, DisguiseDresser, HighlightDresser, locateHolder } from '@volt/scene/wired';
import type { Cinematic, Disguises } from '@volt/world';
import { CinematicDirector } from './cinematic-director.ts';
import type { RoomCanvas } from './room-canvas.ts';

export const directRoom = (roomCanvas: RoomCanvas, cinematic: Cinematic): void => {
  const { scene } = roomCanvas;
  roomCanvas.followDirector(new CinematicDirector(cinematic, scene));
  scene.addDresser(new DarknessDresser(cinematic, (holder) => locateHolder(scene, holder)), cinematic);
};

export const disguiseHolders = ({ scene }: Pick<RoomCanvas, 'scene'>, disguises: Disguises): void =>
  scene.addDresser(new DisguiseDresser(disguises), disguises);

export const highlightHolders = ({ scene }: RoomCanvas): void =>
  scene.addDresser(new HighlightDresser(scene.highlights), scene.highlights);
