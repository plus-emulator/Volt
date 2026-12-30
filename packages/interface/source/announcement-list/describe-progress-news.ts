import type { Announcement, ProgressNews } from '@volt/world';
import type { ProgressControls } from '../progress-controls.ts';
import type { NoticeDescription } from './notice-box.tsx';

type NewsAnnouncement = Extract<Announcement, { readonly kind: 'progress' }>;

const NEWS_MESSAGES: Readonly<Record<ProgressNews, (title: string) => string>> = {
  questEnded: (title) => `The quest “${title}” is over.`,
  taskFinished: (title) => `Daily task “${title}” is done. Claim your reward in Progress.`,
  bonusTaskAdded: (title) => `You did every daily task. Now try the bonus task “${title}”.`,
  trackRewardReady: (title) => `You can claim a reward of the “${title}”.`,
  talentLevelReached: (title) => `You finished the talent level “${title}”.`,
  claimRefused: () => 'The hotel could not give you this reward.',
  premiumRefused: () => 'The hotel could not sell you premium.',
};

export const describeProgressNews = async (
  { news, subject }: NewsAnnouncement,
  controls: ProgressControls,
): Promise<NoticeDescription> => {
  const describe = await (subject.startsWith('quests.') ? controls.loadQuestDescriber() : controls.loadDescriber());
  return { message: NEWS_MESSAGES[news](describe(subject).title) };
};
