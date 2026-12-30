import type { DoorReward } from '@volt/world';
import type { RewardDescription } from '../load-reward-describer.ts';
import type { ProgressControls } from '../progress-controls.ts';

export const describeDoorReward = async (
  doorReward: DoorReward | undefined,
  controls: ProgressControls,
): Promise<RewardDescription | undefined> => {
  if (!doorReward) return undefined;
  const { className, imagePath } = doorReward;
  const imageUrl = imagePath && controls.locateImage(imagePath);
  const furniture = (await controls.loadFurnitureFinder())(className);
  if (!furniture) return { title: className, iconUrl: imageUrl };
  const reward = { ...furniture, amount: 1 };
  const { iconUrl, title } = (await controls.loadRewardDescriber([reward]))(reward);
  return { title, iconUrl: imageUrl || iconUrl };
};
