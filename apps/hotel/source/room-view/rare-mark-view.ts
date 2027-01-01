import type { AvatarMarks, RoomScene } from '@volt/scene';
import { ExperienceDresser, RareMarkDresser } from '@volt/scene/marks';
import type { Player, Room, RoomChange } from '@volt/world';
import { paintExperience } from './paint-experience.ts';

interface RareMarkSources {
  readonly scene: RoomScene;
  readonly room: Room;
  readonly player: Player;
  readonly marks: AvatarMarks;
  readonly firstChange: RoomChange | undefined;
}

export const showRareMarks = ({ firstChange, scene, ...sources }: RareMarkSources): void => {
  const dresser = new RareMarkDresser(sources);
  const experience = new ExperienceDresser();
  const bubble = sources.marks.get('experience');
  const follow = (change: RoomChange): void => {
    if (change.kind === 'number') dresser.showNumber(change.roomIndex, change.number);
    if (change.kind === 'experience' && bubble) {
      experience.show(change.roomIndex, paintExperience(bubble, change.amount));
    }
    if (change.kind !== 'cleared') return;
    dresser.clear();
    experience.clear();
  };
  if (firstChange) follow(firstChange);
  sources.room.subscribe(follow);
  scene.addDresser(dresser, sources.player);
  scene.addDresser(experience, sources.player);
};
