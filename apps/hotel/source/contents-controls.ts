import type { ContentsControls } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';

export const createContentsControls = (commands: HotelSession['contents'], scene: RoomScene): ContentsControls => ({
  contents: commands.contents,
  writeNote: commands.writeNote,
  removeNote: commands.removeNote,
  switchMoodLight: commands.switchMoodLight,
  changeMoodLight: commands.changeMoodLight,
  previewMoodLight: (preset) => scene.previewLight(preset),
  redeemCredits: commands.redeemCredits,
  openGift: commands.openGift,
});
