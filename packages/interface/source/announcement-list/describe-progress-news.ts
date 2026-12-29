import type { Announcement, ProgressNews } from '@volt/world';
import type { Notice } from '../fading-notice/fading-notice.tsx';
import type { ProgressControls } from '../progress-controls.ts';

type NewsAnnouncement = Extract<Announcement, { readonly kind: 'progress' }>;

const NEWS_MESSAGES: Readonly<Record<ProgressNews, (title: string) => string>> = {
  questFinished: (title) => `You finished the quest “${title}”.`,
  questEnded: (title) => `The quest “${title}” is over.`,
  taskFinished: (title) => `Daily task “${title}” is done. Claim your reward in Progress.`,
  bonusTaskAdded: (title) => `You did every daily task. Now try the bonus task “${title}”.`,
  trackRewardReady: (title) => `You can claim a reward of the “${title}”.`,
  talentLevelReached: (title) => `You finished the talent level “${title}”.`,
  doorOpened: (title) => `You received ${title}!`,
  doorRefused: () => 'This door does not open.',
  claimRefused: () => 'The hotel could not give you this reward.',
  premiumRefused: () => 'The hotel could not sell you premium.',
};

const describeDoor = async (className: string, controls: ProgressControls): Promise<Notice> => {
  const furniture = (await controls.loadFurnitureFinder())(className);
  if (!furniture) return { message: NEWS_MESSAGES.doorOpened(className) };
  const { iconUrl, title } = (await controls.loadRewardDescriber())({ ...furniture, amount: 1 });
  return { message: NEWS_MESSAGES.doorOpened(title), imageUrl: iconUrl };
};

export const describeProgressNews = async (
  { news, subject }: NewsAnnouncement,
  controls: ProgressControls,
): Promise<Notice> => {
  if (news === 'doorOpened') return describeDoor(subject, controls);
  const describe = await (subject.startsWith('quests.') ? controls.loadQuestDescriber() : controls.loadDescriber());
  return { message: NEWS_MESSAGES[news](describe(subject).title) };
};
