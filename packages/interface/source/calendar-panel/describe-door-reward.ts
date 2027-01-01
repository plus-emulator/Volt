import type { DoorReward } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';
import type { RewardDescription } from '../load-reward-describer.ts';

export const describeDoorReward = async (
  doorReward: DoorReward | undefined,
  controls: Pick<HotelControls, 'contents' | 'locateImage' | 'progress'>,
): Promise<RewardDescription | undefined> => {
  if (!doorReward) return undefined;
  const { className, imagePath } = doorReward;
  const imageUrl = imagePath && controls.locateImage(imagePath);
  const furniture = (await controls.contents.loadFurnitureFinder())(className);
  if (!furniture) return { title: className, iconUrl: imageUrl };
  const reward = { ...furniture, amount: 1 };
  const { iconUrl, title } = (await controls.progress.loadRewardDescriber([reward]))(reward);
  return { title, iconUrl: imageUrl || iconUrl };
};
